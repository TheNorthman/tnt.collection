// Position of a hover tooltip relative to the cursor. All values are viewport (client) pixels.
// Rule: prefer ABOVE the cursor; use below only when above has no room. `prev` ('above'|'below')
// is the placement used on the previous mouse move of the same hover: it is kept as long as it
// still fits, so the tip does not jump while the mouse moves near the middle of the screen.
export function placeTip({ x, y, w, h, vw, vh, prev = null, gap = 15, margin = 10 }) {
    const fitsAbove = y - gap - h >= margin;
    const fitsBelow = y + gap + h + margin <= vh;
    let side;
    if (prev === 'below' && fitsBelow) side = 'below';
    else if (prev === 'above' && fitsAbove) side = 'above';
    else if (fitsAbove) side = 'above';
    else if (fitsBelow) side = 'below';
    else side = y > vh / 2 ? 'above' : 'below';

    let top = side === 'above' ? y - gap - h : y + gap;
    top = Math.max(margin, Math.min(top, vh - h - margin));

    let left = x + 15;
    if (left + w - 20 > vw) left = x - w + 20;
    if (left < 20) left = 20;
    return { left, top, side };
}
