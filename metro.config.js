const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The plant models on the 3D land.
config.resolver.assetExts.push("glb");

module.exports = config;
