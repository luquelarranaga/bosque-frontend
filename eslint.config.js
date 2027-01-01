// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'desktop/dist/*'],
  },
  {
    // React Three Fiber elements have their own properties.
    files: ['components/land/**/*.tsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
]);
