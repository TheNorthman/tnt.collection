import { template } from './templates.js';
// tnt.js: moved verbatim from src/modules/core/core.js (restructure step 1, no behavior change)

export const tnt = {
    version: GM_info.script.version,
    template,
    delay: (time) => new Promise(resolve => setTimeout(resolve, time))
};

// Containers filled by the files that own each part (see docs/architecture/restructure-plan-v1.md)
tnt.core = {};
tnt.ui = {};
tnt.utils = {};
tnt.events = {};
