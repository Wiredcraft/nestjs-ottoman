import { strict as assert } from 'node:assert';
import { after, before, describe, it, mock } from 'node:test';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Ottoman } from 'ottoman';
import { CouchbaseModule } from '../src';
import { getConnectionsToken } from '../src/utils';
import { CatsModule } from './fixtures/cats.module';
import { CatsService } from './fixtures/cats.service';
import configuration from './fixtures/configuration';
import { PetsModule } from './fixtures/pets.module';

function asyncRoot(key: keyof ReturnType<typeof configuration>) {
  return CouchbaseModule.forRootAsync({
    imports: [ConfigModule.forRoot({ load: [configuration] })],
    useFactory: async (config: ConfigService) => config.get(key),
    inject: [ConfigService],
  });
}

async function ensureTestCollection(moduleRef: TestingModule) {
  const connections = moduleRef.get<Map<string, Ottoman>>(
    getConnectionsToken(),
  );
  const connection = connections.values().next().value;
  if (!connection) {
    throw new Error('No Couchbase connection available for test collection');
  }

  try {
    await connection.collectionManager.createCollection({
      name: 'Cat',
      scopeName: '_default',
    });
  } catch (error) {
    if (
      typeof error !== 'object' ||
      error === null ||
      !('name' in error) ||
      error.name !== 'CollectionExistsError'
    ) {
      throw error;
    }
  }
}

for (const { name, root, feature, connection } of [
  {
    name: 'forRoot',
    root: CouchbaseModule.forRoot(configuration().couchbase),
    feature: CatsModule,
    connection: 'cat',
  },
  {
    name: 'forRootAsync',
    root: asyncRoot('couchbase'),
    feature: CatsModule,
    connection: 'cat',
  },
  {
    name: 'multiple connections',
    root: asyncRoot('multiple_connections'),
    feature: PetsModule,
    connection: 'pets',
  },
]) {
  describe(name, () => {
    let moduleRef: TestingModule;
    let service: CatsService;

    before(async () => {
      moduleRef = await Test.createTestingModule({
        imports: [root, feature],
      }).compile();
      await ensureTestCollection(moduleRef);
      await moduleRef.init();
      service = moduleRef.get(CatsService);
    });

    after(async () => {
      const spies = Array.from(service?.connections.values() ?? [], (conn) =>
        mock.method(conn, 'close'),
      );
      await moduleRef?.close();
      for (const spy of spies) assert.equal(spy.mock.callCount(), 1);
    });

    it('injects the model from the selected connection', () => {
      assert.equal(service.connections.size, connection === 'pets' ? 2 : 1);
      assert.equal(
        service.catsModel,
        service.connections.get(connection).getModel('Cat'),
      );
    });

    for (const operation of ['create', 'find']) {
      it(`should be able to ${operation}`, async () => {
        const data = { name: 'tom', age: 1, breed: 'Siamese' };
        const cat = await service.create(data);
        assert.ok(cat.id);
        try {
          const result =
            operation === 'find' ? await service.findById(cat.id) : cat;
          assert.equal(result.id, cat.id);
          assert.equal(result.name, data.name);
          assert.equal(result.age, data.age);
          assert.equal(result.breed, data.breed);
          assert.equal(result._type, 'Cat');
        } finally {
          await service.catsModel.removeById(cat.id);
        }
      });
    }
  });
}

it('shares one connection when the same dynamic root is imported twice', async () => {
  const factory = mock.fn(() => configuration().couchbase);
  const root = CouchbaseModule.forRootAsync({ useFactory: factory });
  const moduleRef = await Test.createTestingModule({
    imports: [root, root, CatsModule],
  }).compile();
  try {
    assert.equal(factory.mock.callCount(), 1);
    assert.equal(moduleRef.get(CatsService).connections.size, 1);
  } finally {
    await moduleRef.close();
  }
});
