import { tnt } from '../tnt.js';
// TNT profiler: a developer tool, only compiled into dev builds (debug.js imports it; release builds drop both).
// It answers "what takes time on a big empire, and how often?" without guessing. It measures only TNT's own code:
//   - every function of the `tnt` namespace (wrapped once at start and again every 10 s for functions added later): calls, total, self (without
//     the TNT functions it called) and max ms, json characters processed
//   - TNT's setTimeout/setInterval callbacks, MutationObserver callbacks, jQuery event handlers (named by event, selector and creation site)
//   - JSON.parse/stringify (count, ms, characters; slow calls by call site), localStorage writes of the tnt: keys
//   - jQuery work: html/append/..., and Sizzle selector lookups (slowest selectors are listed by text)
//   - bus events (per event name) and the game reply hook (tnt.perf.time)
//   - browser long tasks (over 50 ms) with the TNT work that overlapped them, and event loop stalls (a heartbeat)
// Not measured: the game's own code (its share shows as "not TNT" in a long task), async work after the first await.
// tnt.perf.report() returns the text that debug.js adds to "Copy report for Claude".
if (__TNT_DEBUG__) (function () {
    const now = () => performance.now();
    const t00 = now();
    const stats = new Map();      // name -> { n, total, self, max, chars, cur, prev, win }
    const sites = new Map();      // slow call sites of JSON/jQuery: name -> { n, total, max, chars }
    const spans = [];             // finished pieces of TNT work of 5 ms or more: { name, t0, d, depth }
    const longTasks = [];
    const stalls = { n: 0, total: 0, max: 0, list: [] };
    const ltAgg = { n: 0, total: 0, max: 0, tntShare: 0 };
    const stack = [];
    let muted = 0;
    const SPAN_MIN = 5, SLOW_SITE = 3, MAX_SPANS = 400;

    const rec = (name, d, self, t0, chars, depth) => {
        let s = stats.get(name);
        if (!s) { s = { n: 0, total: 0, self: 0, max: 0, chars: 0, cur: 0, prev: 0, win: t0 }; stats.set(name, s); }
        s.n++; s.total += d; s.self += self; s.chars += chars;
        if (d > s.max) s.max = d;
        if (t0 - s.win > 60000) { s.prev = s.cur; s.cur = 0; s.win = t0; }
        s.cur++;
        if (d >= SPAN_MIN) { spans.push({ name, t0, d, depth }); if (spans.length > MAX_SPANS) spans.shift(); }
    };
    const recSite = (name, d, chars) => {
        let s = sites.get(name);
        if (!s) { s = { n: 0, total: 0, max: 0, chars: 0 }; sites.set(name, s); if (sites.size > 300) sites.delete(sites.keys().next().value); }
        s.n++; s.total += d; s.chars += chars; if (d > s.max) s.max = d;
    };
    // Where something was called from: frame 0 is siteOf itself... pass 2 from a wrapper to get the wrapper's caller.
    const clean = (fr) => (fr || '').trim().replace(/^at /, '').replace(/\s+/g, ' ').slice(-120);
    const siteOf = (skip) => clean((new Error().stack || '').split('\n')[skip + 1]);
    // For jQuery's event.add: skip jQuery's own frames (the callback inside each, each, .on/.click/.one) to reach TNT's call.
    // jQuery 1.12.4 minified frames: `n.each (`, `n.fn.init.on (`, `n.fn.<computed> [as click] (`, helper `sa (`
    const JQ_FRAME = /^(\w{1,3}\.(each|fn\.|event\.)|\w{1,3} \()/i;
    const siteOfJq = () => {
        const fr = (new Error().stack || '').split('\n').slice(3);   // 0 Error, 1 siteOfJq, 2 add wrapper
        let i = 1;                                                   // fr[0] is the anonymous callback inside jQuery's each
        while (i < fr.length - 1 && JQ_FRAME.test(clean(fr[i]))) i++;
        return clean(fr[i]);
    };

    // Run fn and book its time under name (inclusive, and self = without the measured functions it called).
    function measure(name, fn, self, args) {
        if (muted) return fn.apply(self, args);
        const f = { c: 0, j: 0 };
        const depth = stack.length;
        stack.push(f);
        const t0 = now();
        try { return fn.apply(self, args); } finally {
            const d = now() - t0;
            stack.pop();
            const p = stack[stack.length - 1];
            if (p) { p.c += d; p.j += f.j; }
            rec(name, d, d - f.c, t0, f.j, depth);
        }
    }
    const wrapNamed = (name, fn) => {
        const w = function () { return measure(name, fn, this, arguments); };
        Object.assign(w, fn);
        Object.defineProperty(w, '__tntp', { value: fn });
        return w;
    };

    // ---- JSON ----------------------------------------------------------------------------------------------------------------------
    const jsonParse = JSON.parse, jsonStringify = JSON.stringify;
    JSON.parse = function (text) {
        if (muted) return jsonParse.apply(JSON, arguments);
        const t0 = now();
        try { return jsonParse.apply(JSON, arguments); } finally {
            const d = now() - t0, n = typeof text === 'string' ? text.length : 0;
            const p = stack[stack.length - 1]; if (p) p.j += n;
            rec('JSON.parse', d, d, t0, n, stack.length);
            if (d >= SLOW_SITE) recSite(`JSON.parse @ ${siteOf(2)}`, d, n);
        }
    };
    JSON.stringify = function () {
        if (muted) return jsonStringify.apply(JSON, arguments);
        const t0 = now();
        let out;
        try { out = jsonStringify.apply(JSON, arguments); return out; } finally {
            const d = now() - t0, n = typeof out === 'string' ? out.length : 0;
            const p = stack[stack.length - 1]; if (p) p.j += n;
            rec('JSON.stringify', d, d, t0, n, stack.length);
            if (d >= SLOW_SITE) recSite(`JSON.stringify @ ${siteOf(2)}`, d, n);
        }
    };
    // localStorage writes and reads of our own keys
    try {
        const sp = Storage.prototype, setI = sp.setItem, getI = sp.getItem;
        sp.setItem = function (k, v) {
            if (muted || !/^tnt/.test(String(k))) return setI.apply(this, arguments);
            const t0 = now();
            try { return setI.apply(this, arguments); } finally { const d = now() - t0; rec(`localStorage.setItem ${k}`, d, d, t0, String(v).length, stack.length); }
        };
        sp.getItem = function (k) {
            if (muted || !/^tnt/.test(String(k))) return getI.apply(this, arguments);
            const t0 = now();
            let v;
            try { v = getI.apply(this, arguments); return v; } finally { const d = now() - t0; rec(`localStorage.getItem ${k}`, d, d, t0, v ? v.length : 0, stack.length); }
        };
    } catch (e) { /* no Storage prototype access */ }

    // ---- timers and observers (the script's own sandbox only; the game's timers are not touched) --------------------------------------
    const origTimeout = window.setTimeout, origInterval = window.setInterval;
    window.setTimeout = function (fn, ms, ...rest) {
        if (typeof fn !== 'function') return origTimeout.call(window, fn, ms, ...rest);
        const name = `timeout @ ${siteOf(2)}`;
        return origTimeout.call(window, function () { return measure(name, fn, this, arguments); }, ms, ...rest);
    };
    window.setInterval = function (fn, ms, ...rest) {
        if (typeof fn !== 'function') return origInterval.call(window, fn, ms, ...rest);
        const name = `interval ${ms}ms @ ${siteOf(2)}`;
        return origInterval.call(window, function () { return measure(name, fn, this, arguments); }, ms, ...rest);
    };
    if (typeof MutationObserver !== 'undefined') {
        const MO = MutationObserver;
        const Wrapped = function (cb) {
            const name = `observer @ ${siteOf(2)}`;
            return new MO(function (muts) {
                const s = stats.get(name + ' (mutation records)') || { n: 0, total: 0, self: 0, max: 0, chars: 0, cur: 0, prev: 0, win: now() };
                s.n += muts ? muts.length : 0; stats.set(name + ' (mutation records)', s);
                return measure(name, cb, this, arguments);
            });
        };
        Wrapped.prototype = MO.prototype;
        window.MutationObserver = Wrapped;
    }

    // ---- jQuery ---------------------------------------------------------------------------------------------------------------------
    function patchJQuery() {
        const $j = window.jQuery || window.$;
        if (!$j || !$j.fn || !$j.event || $j.fn.__tntp) return;
        $j.fn.__tntp = true;
        // event handlers added by TNT (named by event, delegate selector and where .on was called)
        const add = $j.event.add;
        $j.event.add = function (elem, types, handler, data, selector) {
            if (typeof handler === 'function' && !handler.__tntp && !muted) {
                const name = `handler ${String(types).trim()}${selector ? ' ' + selector : ''} @ ${siteOfJq()}`, orig = handler;
                const w = function () { return measure(name, orig, this, arguments); };
                w.guid = orig.guid || (orig.guid = $j.guid++);
                handler = w;
            }
            return add.call(this, elem, types, handler, data, selector);
        };
        // DOM work. Sizzle (selector lookups) is listed by selector text when slow.
        ['html', 'append', 'prepend', 'before', 'after', 'replaceWith', 'empty', 'remove', 'text', 'css', 'show', 'hide', 'toggle', 'find', 'closest', 'trigger', 'offset', 'width', 'height', 'toggleClass', 'addClass', 'removeClass'].forEach(m => {
            const orig = $j.fn[m];
            if (typeof orig !== 'function') return;
            $j.fn[m] = function () {
                if (muted) return orig.apply(this, arguments);
                const t0 = now();
                let out;
                try { out = orig.apply(this, arguments); return out; } finally {
                    const d = now() - t0, kind = m === 'html' ? (arguments.length ? 'html(set)' : 'html(get)') : m;
                    rec(`jq.${kind}`, d, d, t0, 0, stack.length);
                    if (d >= SLOW_SITE) recSite(`jq.${kind} on ${this.length} elements @ ${siteOf(2)}`, d, 0);
                }
            };
        });
        const sizzle = $j.find;
        if (typeof sizzle === 'function') {
            const w = function (sel) {
                if (muted) return sizzle.apply(this, arguments);
                const t0 = now();
                try { return sizzle.apply(this, arguments); } finally {
                    const d = now() - t0;
                    rec('jq.selector', d, d, t0, 0, stack.length);
                    if (d >= 1) recSite(`selector ${typeof sel === 'string' ? sel.slice(0, 100) : '(element)'}`, d, 0);
                }
            };
            Object.assign(w, sizzle);
            $j.find = w;
        }
    }
    patchJQuery();

    // ---- the tnt namespace ----------------------------------------------------------------------------------------------------------
    const SKIP = new Set(['perf', 'debug', 'template', 'delay', 'data', 'version']);
    function walk(obj, path, depth, seen) {
        if (!obj || typeof obj !== 'object' || depth > 4 || seen.has(obj)) return;
        seen.add(obj);
        for (const key of Object.keys(obj)) {
            if (depth === 0 && SKIP.has(key)) continue;
            if (key === 'perf' || key === 'debug' || key === 'log' || key === 'warn' || key === 'error' || key === 'info' || key === 'dir') continue;
            let v;
            try { v = obj[key]; } catch (e) { continue; }
            const p = path ? `${path}.${key}` : key;
            if (typeof v === 'function') {
                if (v.__tntp || /^[A-Z]/.test(key) && v.prototype && Object.keys(v.prototype).length) continue;
                const desc = Object.getOwnPropertyDescriptor(obj, key);
                if (!desc || !desc.writable) continue;
                try { obj[key] = wrapNamed(`tnt.${p}`, v); } catch (e) { /* frozen */ }
            } else if (v && typeof v === 'object' && !Array.isArray(v)) {
                walk(v, p, depth + 1, seen);
            }
        }
    }
    const wrapAll = () => { try { walk(tnt, '', 0, new WeakSet()); } catch (e) { /* never break the page */ } };

    // bus: per subscriber, so a slow listener is named by where it subscribed
    function patchBus() {
        const bus = tnt.core && tnt.core.bus;
        if (!bus || bus.__tntp) return;
        bus.__tntp = true;
        const on = bus.on;
        bus.on = function (name, fn) {
            if (typeof fn !== 'function' || muted) return on.apply(this, arguments);
            const label = `bus ${name} -> @ ${siteOf(2)}`;
            const w = function (evt) { return measure(label, fn, this, arguments); };
            const un = on.call(this, name, w);
            return () => { un(); };
        };
    }

    // ---- long tasks and stalls ------------------------------------------------------------------------------------------------------
    const clock = (perfTime) => new Date(Date.now() - (now() - perfTime)).toTimeString().slice(0, 8);
    function overlap(t0, t1) {
        const hit = spans.filter(s => s.t0 < t1 && s.t0 + s.d > t0);
        const top = hit.filter(s => s.depth === 0).reduce((a, s) => a + Math.min(t1, s.t0 + s.d) - Math.max(t0, s.t0), 0);
        const names = hit.sort((a, b) => b.d - a.d).slice(0, 4).map(s => `${Math.round(s.d)} ms ${s.name}`);
        return { share: Math.min(1, top / Math.max(1, t1 - t0)), names };
    }
    try {
        new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
                const o = overlap(e.startTime, e.startTime + e.duration);
                ltAgg.n++; ltAgg.total += e.duration; ltAgg.tntShare += e.duration * o.share; if (e.duration > ltAgg.max) ltAgg.max = e.duration;
                longTasks.push({ at: clock(e.startTime), d: e.duration, share: o.share, names: o.names });
                if (longTasks.length > 80) longTasks.splice(0, longTasks.length - 80);
            }
        }).observe({ entryTypes: ['longtask'] });
    } catch (e) { ltAgg.unsupported = true; }
    (function heartbeat() {
        let last = now();
        origInterval.call(window, () => {
            const t = now(), lag = t - last - 250;
            if (lag > 100) {
                const o = overlap(last, t);
                stalls.n++; stalls.total += lag; if (lag > stalls.max) stalls.max = lag;
                stalls.list.push(`${clock(t)} ${Math.round(lag)} ms late, TNT ${Math.round(o.share * 100)}% ${o.names[0] || ''}`);
                if (stalls.list.length > 25) stalls.list.shift();
            }
            last = t;
        }, 250);
    })();

    // ---- report ---------------------------------------------------------------------------------------------------------------------
    const f1 = (x) => String(x >= 100 ? Math.round(x) : x.toFixed(x >= 10 ? 1 : 2));
    const kc = (n) => (n < 1000 ? `${n}` : n < 1e6 ? `${(n / 1000).toFixed(0)}k` : `${(n / 1e6).toFixed(1)}M`);
    function table(rows, sortBy, limit) {
        const out = rows.sort((a, b) => b[sortBy] - a[sortBy]).slice(0, limit)
            .map(s => `${String(s.n).padStart(6)} ${f1(s.total).padStart(8)} ${f1(s.self).padStart(8)} ${f1(s.max).padStart(7)} ${f1(s.total / s.n).padStart(7)} ${String(s.prev || s.cur).padStart(5)} ${s.chars ? kc(s.chars).padStart(6) : '     -'}  ${s.name}`);
        return out;
    }
    function report() {
        muted++;
        try {
            const up = (now() - t00) / 1000, rows = [...stats].map(([name, s]) => ({ name, ...s }));
            const head = '   calls  total ms  self ms  max ms  avg ms  /min chars  name';
            const out = [];
            const dom = document.getElementsByTagName('*').length;
            const mem = performance.memory ? `, JS heap ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB of ${(performance.memory.jsHeapSizeLimit / 1048576).toFixed(0)} MB` : '';
            out.push(`measured for ${f1(up)} s since the page loaded, ${dom} DOM elements${mem}`);
            out.push('Columns: calls, total ms, self ms (without the TNT functions it called), max ms, average ms, calls per minute (last full minute), json characters processed, name. Page reloads (view switches) reset everything.');
            out.push(`\n-- long tasks over 50 ms (browser freezes): ${ltAgg.unsupported ? 'not supported by this browser' : `${ltAgg.n}, total ${f1(ltAgg.total)} ms, worst ${f1(ltAgg.max)} ms, TNT's share ${ltAgg.total ? Math.round(ltAgg.tntShare / ltAgg.total * 100) : 0}%`}`);
            longTasks.slice().sort((a, b) => b.d - a.d).slice(0, 15).forEach(l => out.push(`${l.at} ${Math.round(l.d)} ms, TNT ${Math.round(l.share * 100)}%${l.names.length ? ': ' + l.names.join(' | ') : ''}`));
            out.push(`\n-- event loop stalls over 100 ms by the heartbeat: ${stalls.n}, total ${f1(stalls.total)} ms, worst ${f1(stalls.max)} ms`);
            stalls.list.slice(-12).forEach(l => out.push(l));
            out.push(`\n-- TNT functions by SELF time (where the time is really spent)\n${head}`); out.push(...table(rows.filter(s => /^tnt\./.test(s.name)), 'self', 25));
            out.push(`\n-- TNT functions by calls (how often)\n${head}`); out.push(...table(rows.filter(s => /^tnt\./.test(s.name)), 'n', 12));
            out.push(`\n-- timers, observers, event handlers, bus listeners by total time\n${head}`); out.push(...table(rows.filter(s => /^(timeout|interval|observer|handler|bus) /.test(s.name) && !/mutation records/.test(s.name)), 'total', 25));
            out.push('\n-- observer callbacks: mutation records delivered'); rows.filter(s => /mutation records/.test(s.name)).sort((a, b) => b.n - a.n).slice(0, 8).forEach(s => out.push(`${String(s.n).padStart(8)}  ${s.name}`));
            out.push(`\n-- JSON, storage, jQuery by total time\n${head}`); out.push(...table(rows.filter(s => /^(JSON|localStorage|jq)\./.test(s.name)), 'total', 40));
            const sl = [...sites].map(([name, s]) => ({ name, ...s })).sort((a, b) => b.total - a.total).slice(0, 25);
            out.push('\n-- slow call sites (single calls over 3 ms; selectors over 1 ms): calls, total ms, max ms, chars');
            sl.forEach(s => out.push(`${String(s.n).padStart(6)} ${f1(s.total).padStart(8)} ${f1(s.max).padStart(7)} ${s.chars ? kc(s.chars).padStart(6) : '     -'}  ${s.name}`));
            return out.join('\n');
        } finally { muted--; }
    }

    tnt.perf = {
        // time named work by hand (used where TNT has no function of its own to wrap, e.g. the reply hook)
        time(name, fn) { return measure(name, fn, null, []); },
        quiet(fn) { muted++; try { return fn(); } finally { muted--; } },
        install() { patchJQuery(); patchBus(); wrapAll(); },
        report,
        reset() { stats.clear(); sites.clear(); spans.length = 0; longTasks.length = 0; stalls.n = stalls.total = stalls.max = 0; stalls.list.length = 0; ltAgg.n = ltAgg.total = ltAgg.max = ltAgg.tntShare = 0; },
        slowTimers: () => spans.filter(s => /^(timeout|interval) /.test(s.name) && s.d > 40).map(s => `${clock(s.t0)} ${Math.round(s.d)} ms ${s.name}`).slice(-30),
        stats: () => stats
    };
    origInterval.call(window, wrapAll, 10000);
})();
