import { strict as assert } from 'node:assert';
import { describe, it, mock } from 'node:test';
import { Test } from '@nestjs/testing';
import { Ottoman, Schema } from 'ottoman';

import { createCouchbaseProviders } from '../src/couchbase.providers';
import {
  CouchbaseConnectionConfig,
  OttomanModelDefinition,
} from '../src/interfaces';
import {
  getConnectionsToken,
  getModelToken,
  getModuleOptionsToken,
} from '../src/utils';

async function initializeModel(ensureCollections?: boolean) {
  const model = {};
  const ensureCollectionsMock = mock.fn(async () => undefined);
  const connection = {
    model: mock.fn(() => model),
    ensureCollections: ensureCollectionsMock,
  } as unknown as Ottoman;
  const connectionConfig = {
    connectionName: 'test',
    ensureCollections,
    ottomanConnectionOptions: {},
  } as CouchbaseConnectionConfig;
  const modelDefinition = {
    name: 'Cat',
    schema: {} as Schema,
    modelOptions: {},
  } as OttomanModelDefinition;

  const moduleRef = await Test.createTestingModule({
    providers: [
      ...createCouchbaseProviders('test', [modelDefinition]),
      {
        provide: getConnectionsToken(),
        useValue: new Map([['test', connection]]),
      },
      { provide: getModuleOptionsToken(), useValue: connectionConfig },
    ],
  }).compile();

  try {
    assert.equal(await moduleRef.resolve(getModelToken('Cat')), model);
    return ensureCollectionsMock.mock.callCount();
  } finally {
    await moduleRef.close();
  }
}

describe('Couchbase model providers', () => {
  it('does not ensure collections by default', async () => {
    assert.equal(await initializeModel(), 0);
  });

  it('ensures collections when enabled for the connection', async () => {
    assert.equal(await initializeModel(true), 1);
  });
});
