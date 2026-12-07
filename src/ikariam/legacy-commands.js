import { tnt } from '../core/tnt.js';
// legacy-commands.js: the old name for the commands; the code now lives in do.js (restructure step 7). Removed in step 9.
tnt.utils.switchToCity = function (cityId) {
    return tnt.ikariam.do.city.switchTo(cityId);
};
