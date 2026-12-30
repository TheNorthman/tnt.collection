// World map island boxes: how the statuses of the followed players on one island fill the four quarters of its box. Pure helpers.
export const BOX_ORDER = ['enemy', 'friend', 'neutral', '?'];

// states of the towns on one island -> null when they all agree, else the four quarters [top left, top right, bottom left, bottom right].
// Two statuses are laid out as a checkerboard; with three, the first of BOX_ORDER takes the fourth quarter (diagonal to its first).
export function quarters(states) {
    const s = BOX_ORDER.filter(k => states.includes(k));
    if (s.length < 2) return null;
    if (s.length === 2) return [s[0], s[1], s[1], s[0]];
    if (s.length === 3) return [s[0], s[1], s[2], s[0]];
    return s;
}
