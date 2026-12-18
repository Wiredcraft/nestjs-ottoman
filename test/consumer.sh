#!/usr/bin/env bash
set -euo pipefail

# Install the published artifact outside the workspace so dependencies cannot
# accidentally resolve from the library's own node_modules.
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
nest=$(node -p "require('@nestjs/core/package.json').version")
archive=$(npm pack --silent --pack-destination "$dir")
cp .test-dist/test/fixtures/configuration.js "$dir"
cd "$dir"
echo '{"name":"ottoman-consumer","private":true}' > package.json
npm install --no-audit --no-fund "./$archive" "@nestjs/common@$nest" "@nestjs/core@$nest" ottoman@2
node <<'JS'
const { NestFactory } = require('@nestjs/core');
const { CouchbaseModule } = require('nestjs-ottoman');
const config = require('./configuration').default();

(async () => {
  const app = await NestFactory.createApplicationContext(
    CouchbaseModule.forRoot(config.couchbase),
    { abortOnError: false },
  );
  await app.close();
})();
JS
