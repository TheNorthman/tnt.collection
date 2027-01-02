// queueOrder.js: where a cell's buildings stand in a town's building queue. items: the waiting upgrades in queue order [{ position, level }];
// buildings: [{ position, level, underConstruction }]. Returns the places (1 = next after the running upgrade), reached levels left out.
export const queuePlaces = (items, buildings) => items.flatMap((q, i) => (buildings.some(b => String(q.position) === String(b.position)
    && (q.level == null || typeof b.level !== 'number' || q.level > b.level + (b.underConstruction ? 1 : 0))) ? [i + 1] : []));
