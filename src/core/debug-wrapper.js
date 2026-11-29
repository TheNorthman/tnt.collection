import { tnt } from './tnt.js';
// debug-wrapper.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

tnt.core.debug = {
            log(...args) {
                if (tnt.debug && typeof tnt.debug.log === 'function') {
                    return tnt.debug.log(...args);
                }
            },
            info(...args) {
                if (tnt.debug && typeof tnt.debug.info === 'function') {
                    return tnt.debug.info(...args);
                }
            },
            warn(...args) {
                if (tnt.debug && typeof tnt.debug.warn === 'function') {
                    return tnt.debug.warn(...args);
                }
            },
            error(...args) {
                if (tnt.debug && typeof tnt.debug.error === 'function') {
                    return tnt.debug.error(...args);
                }
            },
            dir(...args) {
                if (tnt.debug && typeof tnt.debug.dir === 'function') {
                    return tnt.debug.dir(...args);
                }
            },
            clear() {
                if (tnt.debug && typeof tnt.debug.clear === 'function') {
                    return tnt.debug.clear();
                }
            }
        };
