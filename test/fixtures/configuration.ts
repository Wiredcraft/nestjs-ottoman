export default () => ({
  couchbase: {
    connectionName: 'cat',
    ensureCollections: false,
    ottomanConnectionOptions: {
      connectionString: 'couchbase://localhost',
      bucketName: 'test_bucket',
      username: 'Administrator',
      password: 'password',
    },
  },
  multiple_connections: [
    {
      connectionName: 'cat',
      ensureCollections: false,
      ottomanConnectionOptions: {
        connectionString: 'couchbase://localhost',
        bucketName: 'test_bucket',
        username: 'Administrator',
        password: 'password',
      },
    },
    {
      connectionName: 'pets',
      collectionName: 'pet',
      ensureCollections: false,
      ottomanConnectionOptions: {
        connectionString: 'couchbase://localhost',
        bucketName: 'test_bucket',
        username: 'Administrator',
        password: 'password',
      },
    },
  ],
});
