// groupOrder.js: pure helpers for the user-chosen order of table column groups (no game or DOM access).

// Saved order first (unknown and duplicate keys dropped), then any group the user has not placed yet in default order.
export function applyGroupOrder(defaultKeys, saved) {
    const result = [];
    if (Array.isArray(saved)) {
        for (const k of saved) if (defaultKeys.includes(k) && !result.includes(k)) result.push(k);
    }
    for (const k of defaultKeys) if (!result.includes(k)) result.push(k);
    return result;
}

// Move `dragged` so it sits at the place of `target` (before it when coming from the right, after it when from the left).
export function moveGroup(order, dragged, target) {
    const from = order.indexOf(dragged);
    const to = order.indexOf(target);
    if (from < 0 || to < 0 || from === to) return order.slice();
    const next = order.slice();
    next.splice(from, 1);
    next.splice(to, 0, dragged);
    return next;
}

// Stable-reorder columns so each category's columns follow the category order.
export function sortColumnsByGroup(columns, order, groupOf) {
    const rank = (c) => { const i = order.indexOf(groupOf(c)); return i < 0 ? order.length : i; };
    return columns.map((c, i) => [c, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]);
}
