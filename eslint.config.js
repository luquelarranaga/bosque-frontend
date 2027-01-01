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
  {
    // The plant models are assets, like pictures.
    files: ['components/land/speciesModels.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': ['warn', { allow: ['\\.glb$'] }],
    },
  },
]);
