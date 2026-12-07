import { tnt } from './tnt.js';
// registry.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Plugin system (step 10): third-party scripts call tnt.registerPlugin({ id, init(api) }); see core/plugins.js.
import { createPluginHost } from './plugins.js';
tnt.plugins = createPluginHost({
    // lazy: bus.js and debug load after this file
    bus: { on: (...a) => tnt.core.bus.on(...a), emit: (...a) => tnt.core.bus.emit(...a) },
    getApi: () => ({ get: tnt.ikariam?.get, is: tnt.ikariam?.is }),
    debug: { log: (...a) => tnt.core.debug?.log?.(...a) }
});
tnt.registerPlugin = (plugin) => tnt.plugins.register(plugin);
