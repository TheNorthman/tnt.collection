import { tnt } from './tnt.js';
// registry.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Plugin system - Allows for modular extensions to TNT
tnt.plugins = [];

// Register a plugin with TNT
tnt.registerPlugin = function (plugin) {
    if (plugin?.name) {
        tnt.plugins.push(plugin);
        tnt.core.debug.log(`[TNT] Plugin registered: ${plugin.name}`, 2);
    } else {
        tnt.core.debug.warn('[TNT] Attempted to register unnamed plugin', 1);
    }
};
