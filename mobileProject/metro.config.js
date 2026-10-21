const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require('nativewind/metro');

// config is Expo's Metro bundler setup, with NativeWind reading global.css.
const config = getDefaultConfig(__dirname)
 
module.exports = withNativeWind(config, { input: './global.css' })