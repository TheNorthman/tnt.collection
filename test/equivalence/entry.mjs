// Test-only entry: loads the real main.js, then exposes the top-level objects as globals so surface.mjs can walk them.
import '../../src/main.js';
import { tnt } from '../../src/core/tnt.js';
import { tntConsole } from '../../src/core/console.js';
import { template, TNT_STYLES } from '../../src/core/templates.js';
import { TNT_BUILDING_DEFINITIONS, validBuildingTypes } from '../../src/ikariam/static/buildings.js';
import { TNT_TOOLTIP_TEMPLATES } from '../../src/modules/tooltip/templates.js';
Object.assign(globalThis, { tnt, tntConsole, template, TNT_STYLES, TNT_BUILDING_DEFINITIONS, validBuildingTypes, TNT_TOOLTIP_TEMPLATES });
