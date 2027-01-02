// ==UserScript==
// @name         TNT API test
// @namespace    https://github.com/TheNorthman/tnt.collection/examples
// @version      1.0
// @description  Reads TNT Collection from outside and shows what it got, in a small box at the bottom left
// @include      http*s*.ikariam.*/*
// @grant        unsafeWindow
// ==/UserScript==
(() => {
    const show = (text) => {
        let box = document.getElementById('tntApiTest');
        if (!box) {
            box = document.createElement('div');
            box.id = 'tntApiTest';
            box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:999999;background:#fdf7dd;border:2px solid #542c0f;border-radius:6px;padding:6px 10px;font:12px Arial;color:#000;white-space:pre';
            box.title = 'Click to close';
            box.addEventListener('click', () => box.remove());
            document.body.appendChild(box);
        }
        box.textContent = text;
    };
    const use = () => {
        const tnt = unsafeWindow.tntCollection;
        const draw = () => {
            const towns = Object.values(tnt.get.city.own());
            const here = tnt.get.city.current(), res = here && tnt.get.city.resources(here.id);
            show(`TNT API ${tnt.apiVersion} (TNT ${tnt.tntVersion})\nTowns: ${towns.length}\n${towns.map(t => t.name).join(', ')}\nWood in this town: ${res ? res.wood : '?'}`);
        };
        tnt.onReady(draw);
        tnt.on('data.changed', draw);
    };
    let found = false;
    const start = () => { if (!found && unsafeWindow.tntCollection) { found = true; use(); } };
    document.addEventListener('tntCollection:api', start);
    start();
    setTimeout(() => { if (!found) show('TNT API test: nothing found. Is "Let other scripts read TNT\'s data" ticked, and the page reloaded?'); }, 8000);
})();
