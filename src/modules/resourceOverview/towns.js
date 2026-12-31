// towns.js: the one place the tables and tooltips get their own towns from (step 4 of docs/architecture/api.md).
// Today a town is its record with the data store's figures copied in (refresh.js). Figures move from the record to the API here,
// group by group, without the tables and tooltips changing.
import { tnt } from '../../core/tnt.js';

export const town = (id) => tnt.data.storage.city?.[id];
export const towns = () => tnt.data.storage.city || {};
