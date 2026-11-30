// hook-observe.js: the one choke point (restructure step 3, observation only).
// Wraps parseResponse on ajax.Responder and, when it exists, on ikariam.controller.ajaxResponder (the game copies the
// Responder on the first reply, so both must be covered). The game's own code always runs first; ours runs after it
// inside try/catch and can never change what the game does. Nothing consumes the events yet except the debug log.
import { tnt } from '../core/tnt.js';
import { createObserver } from './observer.js';

export function wrapParseResponse(target, onReply, seen = new WeakSet()) {
    if (!target || typeof target.parseResponse !== 'function' || target.parseResponse.__tntObserved) return false;
    const original = target.parseResponse;
    const wrapped = function (response) {
        const result = original.apply(this, arguments);
        try {
            // A copied responder may carry our wrapper twice; observe each reply object only once.
            if (response && typeof response === 'object') { if (seen.has(response)) return result; seen.add(response); }
            onReply(response);
        } catch (e) { /* observation must never break the game */ }
        return result;
    };
    wrapped.__tntObserved = true;
    target.parseResponse = wrapped;
    return true;
}

const state_view_from_body = () => (typeof document !== 'undefined' && document.body && document.body.id) || null;

tnt.ikariam = tnt.ikariam || {};
tnt.ikariam.observer = createObserver({ bus: tnt.core.bus });

tnt.ikariam.install = function () {
    const log = (m, l = 2) => tnt.core.debug?.log?.(m, l);
    try {
        tnt.core.bus.on('ikariam:*', (e) => log(`[TNT] ${e.name} #${e.seq} ${JSON.stringify(e.payload)}`, 4));
        const seen = new WeakSet();
        const onReply = (r) => tnt.ikariam.observer.observe(r);
        const a = typeof ajax !== 'undefined' && wrapParseResponse(ajax.Responder, onReply, seen);
        const b = typeof ikariam !== 'undefined' && wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
        log(`[TNT] Ikariam observer installed (ajax.Responder: ${a}, controller responder: ${b})`, 2);
        // First load: the data never passes through the responder, so read it from the model once. At install time the
        // game may not have created ikariam.model yet (seen in a real run), so retry for a few seconds. Never overwrite
        // data that a reply already delivered.
        const tryBootstrap = () => {
            if (tnt.ikariam.observer.snapshot().player !== null) return 'already-observed';
            if (typeof ikariam === 'undefined' || !ikariam.model) return 'no-model';
            if (!ikariam.model.headerData) return 'model-without-headerData';
            // On first load there is no changeView reply; the page's <body id> names the current view (city, island, ...).
            const view = state_view_from_body();
            tnt.ikariam.observer.bootstrap(ikariam.model, { view, background: ikariam.backgroundView?.screen?.data ?? null });
            return 'read-header';
        };
        let bootstrap = tryBootstrap();
        tnt.core.bus.emit('core:ikariam.installed', { responder: a, controllerResponder: b, bootstrap, hasAjax: typeof ajax !== 'undefined' }, 'ikariam');
        let tries = 0;
        const retry = () => {
            // the game copies the Responder on the first reply; make sure the copy is covered as well
            if (typeof ikariam !== 'undefined') wrapParseResponse(ikariam.controller?.ajaxResponder, onReply, seen);
            const r = bootstrap === 'read-header' || bootstrap === 'already-observed' ? bootstrap : tryBootstrap();
            if (r !== bootstrap) {
                bootstrap = r;
                tnt.core.bus.emit('core:ikariam.bootstrap', { result: r, afterMs: tries * 100 }, 'ikariam');
            }
            if (++tries < 100 && !(bootstrap === 'read-header' || bootstrap === 'already-observed')) setTimeout(retry, 100);
        };
        if (!(bootstrap === 'read-header' || bootstrap === 'already-observed')) setTimeout(retry, 100);
    } catch (e) {
        log(`[TNT] Ikariam observer could not be installed: ${e && e.message}`, 1);
    }
};
