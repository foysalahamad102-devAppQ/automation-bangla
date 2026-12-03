'use strict';
// Prebuilt by hand (no build step in the CI workflow): registerPlugin creates
// the window.Capacitor.Plugins.GallerySaver proxy for the native plugin.
Object.defineProperty(exports, '__esModule', { value: true });
var core = require('@capacitor/core');
var GallerySaver = core.registerPlugin('GallerySaver');
exports.default = GallerySaver;
