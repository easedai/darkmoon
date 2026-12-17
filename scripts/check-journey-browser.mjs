// The official Playwright image records its installed driver version alongside the browsers.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { version } = require('@playwright/test/package.json');
const { driverVersion, dockerImageName } = JSON.parse(readFileSync('/ms-playwright/.docker-info', 'utf8'));
if (driverVersion !== version) {
  throw new Error(`Journey tests use Playwright ${version}, but ${dockerImageName} supplies ${driverVersion}`);
}
console.log(`Journey browser image matches Playwright ${version}: ${dockerImageName}`);
