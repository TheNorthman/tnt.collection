// workshop.js: reads the Workshop view (?view=workshop, tabs Units / Ships). Each upgrade box says "Damage +5 => +10" or
// "Armour +0 => +5": the first number is the level the player HAS, the second the next one. The Improve link names the unit
// (unitId=303 / shipId=210) and the kind (upgradeType=offensive|defensive|cargo; cargo = the transport ships' "Cargo space +120 => +140").
// Only units with an upgrade open at this Workshop level are listed, so a missing unit means "not known", not zero.
// Returns { damage: { s303: 5 }, armor: { s303: 0 } }, or null when the html holds no upgrade box.
export function parseWorkshop(html) {
    if (typeof html !== 'string' || !html.includes('StartWorkshopUpgrade')) return null;
    const out = { damage: {}, armor: {} };
    for (const box of html.split('class="highlightbox').slice(1)) {
        const link = /(unitId|shipId)=(\d+)&(?:amp;)?upgradeType=(offensive|defensive|cargo)/.exec(box);
        const lvl = /(?:Damage|Armour|Armor|Cargo space)[\s\S]{0,60}?\+\s*(\d+)/.exec(box.replace(/<[^>]*>/g, ' '));
        if (!link || !lvl) continue;
        if (link[3] === 'cargo') (out.cargo ||= {})['s' + link[2]] = parseInt(lvl[1], 10);
        else out[link[3] === 'offensive' ? 'damage' : 'armor']['s' + link[2]] = parseInt(lvl[1], 10);
    }
    return Object.keys(out.damage).length || Object.keys(out.armor).length || out.cargo ? out : null;
}
