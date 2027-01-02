// townNames.js: the towns of the game's dropdown as { id: { name, coordinates } }, from the API.
import { tnt } from '../core/tnt.js';

export const townNames = () => Object.fromEntries((tnt.ikariam?.get?.city?.list?.() || []).map(c => [String(c.id), { name: c.name, coordinates: c.coords }]));
