import { tnt } from '../core/tnt.js';
// util.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

// Utilities module
// Safe getter with error handling
tnt.utils.safeGet = function (getter, defaultValue = null) {
        try {
            return getter();
        } catch (e) {
            tnt.core.debug.log(`Error in safeGet: ${e.message}`);
            return defaultValue;
        }
    };
