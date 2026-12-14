// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
// expoConfig is the shared Expo lint ruleset for this app.
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // dist is the export output. .expo holds generated route and type files.
    ignores: ['dist/*', '.expo/*'],
  },
  {
    // Build and config scripts run in Node, not in the React Native runtime,
    // so they use CommonJS require and __dirname.
    files: ['scripts/**/*.js', '*.config.js'],
    languageOptions: {
      globals: {
        __dirname: 'readonly',
        __filename: 'readonly',
        require: 'readonly',
        module: 'readonly',
        exports: 'readonly',
        process: 'readonly',
        console: 'readonly',
      },
    },
  },
]);
