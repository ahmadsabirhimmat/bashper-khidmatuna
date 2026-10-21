// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
// expoConfig is the shared Expo lint ruleset for this app.
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
]);
