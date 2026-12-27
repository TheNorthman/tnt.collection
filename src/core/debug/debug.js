import { tnt } from '../tnt.js';
// TNT dev report: a developer tool, only compiled into dev builds (build.mjs defines __TNT_DEBUG__; release builds drop this whole file's code).
// It is not a log trail. It collects what Claude needs to see when something is wrong, and Ronny copies it in one click:
//   tnt.debug.report(topic, data)   named snapshot, a later call with the same topic replaces the earlier one
//   tnt.debug.probe(topic, fn)      fn() is run when the report is copied (live state, for example a getter result)
//   tnt.debug.trail(text)           breadcrumb, only the last 40 are kept
//   tnt.debug.warn/error(msg)       problems; they show in the report and turn the bar red (log/info are ignored)
// Unhandled errors and promise rejections of the page are caught too.
if (__TNT_DEBUG__) (function () {
    const MAX_PROBLEMS = 60;
    const MAX_TRAIL = 40;
    const reports = new Map();
    const probes = new Map();
    const problems = [];
    const trail = [];
    let bar = null;
    // The game reloads the whole page on world/island/city switches, so problems are kept in sessionStorage; otherwise the bar turns red
    // and the cause is gone after the next view switch.
    const PKEY = 'tnt_debug_problems';
    const saveProblems = () => { try { sessionStorage.setItem(PKEY, JSON.stringify(problems)); } catch (e) { /* no access */ } };
    try { const old = JSON.parse(sessionStorage.getItem(PKEY) || '[]'); if (Array.isArray(old)) old.forEach(x => problems.push(String(x))); } catch (e) { /* ignore */ }

    const ts = () => new Date().toTimeString().slice(0, 8);
    const text = (v) => {
        if (typeof v === 'string') return v;
        try { return JSON.stringify(v, null, 1); } catch (e) { return String(v); }
    };

    function addProblem(kind, msg) {
        problems.push(`${ts()} ${kind} ${msg}`);
        if (problems.length > MAX_PROBLEMS) problems.shift();
        saveProblems();
        render();
    }

    function build() {
        const out = [`TNT report ${new Date().toISOString()}`, `version ${tnt.version}`, `url ${location.href}`];
        probes.forEach((fn, topic) => {
            try { out.push(`\n## ${topic}\n${text(fn())}`); } catch (e) { out.push(`\n## ${topic}\nprobe failed: ${e && e.message}`); }
        });
        reports.forEach((data, topic) => out.push(`\n## ${topic}\n${text(data)}`));
        try { out.push(`\n## storage sizes\n${storageText()}`); } catch (e) { out.push(`\n## storage sizes\nfailed: ${e && e.message}`); }
        out.push(`\n## slow TNT timers over 40 ms (${slow.length})\n${slow.join('\n') || 'none'}`);
        out.push(`\n## problems (${problems.length})\n${problems.join('\n') || 'none'}`);
        out.push(`\n## recent events (${trail.length})\n${trail.join('\n') || 'none'}`);
        return out.join('\n');
    }

    function copy() {
        let report;
        try { report = build(); } catch (e) { report = `TNT report build failed: ${e && e.stack || e}\n\n## problems (${problems.length})\n${problems.join('\n') || 'none'}`; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(report).catch(() => fallbackCopy(report));
        } else {
            fallbackCopy(report);
        }
        if (bar) { bar.classList.add('tnt_debug_flash'); setTimeout(() => bar && bar.classList.remove('tnt_debug_flash'), 400); }
    }

    function fallbackCopy(report) {
        const el = $('<textarea style="position:absolute;left:-9999px;top:0;"></textarea>');
        $('body').append(el);
        el.val(report).select();
        document.execCommand('copy');
        el.remove();
    }

    const this_open = () => !!(tnt.debug && tnt.debug.state.storageOpen);
    function render() {
        if (!bar) return;
        const enabled = tnt.debug.state.enabled;
        bar.style.display = enabled ? 'flex' : 'none';
        if (storageBox) storageBox.style.display = enabled && this_open() ? 'block' : 'none';
        const sb = bar.querySelector('.tnt_debug_stbtn'); if (sb) sb.classList.toggle('on', this_open());
        bar.classList.toggle('tnt_debug_bad', problems.length > 0);
        bar.querySelector('.tnt_debug_label').textContent = problems.length ? `Copy report (${problems.length} problems)` : 'Copy report for Claude';
    }

    // Storage sizes: the saved text of every area (top level of tnt.data.storage, and the biggest parts of those), plus the localStorage keys.
    // Size = number of characters of the saved JSON text (what localStorage counts; the browser quota is about 5 million characters).
    const kb = (n) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
    const len = (v) => { try { return JSON.stringify(v === undefined ? null : v).length; } catch (e) { return 0; } };
    function storageSizes() {
        const st = (tnt.data && tnt.data.storage) || {};
        const areas = Object.keys(st).map(k => ({ name: k, size: len(st[k]), parts: (st[k] && typeof st[k] === 'object' && !Array.isArray(st[k])) ? Object.keys(st[k]).map(x => ({ name: x, size: len(st[k][x]) })).sort((a, b) => b.size - a.size) : [] })).sort((a, b) => b.size - a.size);
        const keys = [];
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); keys.push({ name: k, size: (localStorage.getItem(k) || '').length }); } } catch (e) { /* no access */ }
        keys.sort((a, b) => b.size - a.size);
        return { areas, tnt: keys.filter(x => /^tnt[:_]/.test(x.name)), all: keys.reduce((a, x) => a + x.size, 0) };
    }
    function storageText() {
        const z = storageSizes(), out = [`TNT data in the browser storage: ${kb(z.tnt.reduce((a, x) => a + x.size, 0))} of about 5 MB (all keys of this site: ${kb(z.all)})`];
        z.areas.forEach(a => { out.push(`${a.name}: ${kb(a.size)}`); a.parts.filter(x => x.size >= 1024).slice(0, 6).forEach(x => out.push(`   ${a.name}.${x.name}: ${kb(x.size)}`)); });
        out.push('browser keys: ' + (z.tnt.map(x => `${x.name} ${kb(x.size)}`).join(', ') || 'none'));
        return out.join('\n');
    }
    // The full storage tree page (two tabs): "TNT data" = tnt.data.storage as a tree, "Browser keys" = every localStorage key of this site and what is in it.
    // Nodes open on click and are built then (sizes are counted when a node opens), biggest first.
    const escH = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const isObj = (v) => v && typeof v === 'object';
    const preview = (v) => { const t = typeof v === 'string' ? JSON.stringify(v) : (() => { try { return JSON.stringify(v); } catch (e) { return String(v); } })(); return t == null ? String(v) : (t.length > 70 ? t.slice(0, 70) + '...' : t); };
    function treeNode(name, value, path) {
        const size = len(value), kind = Array.isArray(value) ? `list of ${value.length}` : isObj(value) ? `${Object.keys(value).length} keys` : typeof value;
        const label = `<span class="tnt_tr_name">${escH(name)}</span> <span class="tnt_tr_size">${kb(size)}</span> <span class="tnt_tr_kind">${escH(kind)}</span>`;
        if (!isObj(value) || !Object.keys(value).length) return `<div class="tnt_tr_leaf">${label} <span class="tnt_tr_val">${escH(isObj(value) ? (Array.isArray(value) ? '[]' : '{}') : preview(value))}</span></div>`;
        return `<details class="tnt_tr_node" data-path="${escH(path)}"><summary>${label}</summary><div class="tnt_tr_kids"></div></details>`;
    }
    function fillKids(det, value) {
        const kids = det.querySelector('.tnt_tr_kids');
        if (kids.dataset.done) return;
        kids.dataset.done = '1';
        const entries = Object.keys(value).map(k => ({ k, v: value[k], n: len(value[k]) })).sort((a, b) => b.n - a.n || String(a.k).localeCompare(String(b.k), undefined, { numeric: true }));
        kids.innerHTML = entries.map((e, i) => treeNode(e.k, e.v, `${det.dataset.path}\u0001${e.k}`)).join('');
    }
    function valueAt(root, path) { return path.split('\u0001').slice(1).reduce((v, k) => (v == null ? v : v[k]), root); }
    function treeHtml(root, rootName) { return `<div class="tnt_tr_root" data-rootname="${escH(rootName)}">${Object.keys(root).map(k => ({ k, v: root[k], n: len(root[k]) })).sort((a, b) => b.n - a.n).map(e => treeNode(e.k, e.v, `${rootName}\u0001${e.k}`)).join('')}</div>`; }
    function browserKeys() {
        const out = {};
        try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); const raw = localStorage.getItem(k) || ''; let v = raw; if (/^\s*[\[{]/.test(raw)) { try { v = JSON.parse(raw); if (v && v.v != null && isObj(v.data) && /^tnt:/.test(k)) v = v.data; } catch (e) { v = raw; } } out[k] = v; } } catch (e) { /* no access */ }
        return out;
    }
    let treeEl = null, treeTab = 'data', treeData = null, treeKeys = null;
    function renderTree() {
        if (!treeEl) return;
        const st = (tnt.data && tnt.data.storage) || {};
        treeData = st; treeKeys = browserKeys();
        const all = treeTab === 'data' ? st : treeKeys;
        const total = len(all);
        treeEl.innerHTML = `<div class="tnt_tr_head"><span class="tnt_tr_tab ${treeTab === 'data' ? 'on' : ''}" data-tab="data">TNT data</span><span class="tnt_tr_tab ${treeTab === 'keys' ? 'on' : ''}" data-tab="keys">Browser keys</span><span class="tnt_tr_total">${treeTab === 'data' ? 'tnt.data.storage' : 'localStorage of this site'}: ${kb(total)}</span><span class="tnt_tr_btn" data-act="refresh">Refresh</span><span class="tnt_tr_btn" data-act="close">Close</span></div><div class="tnt_tr_body">${treeHtml(all, treeTab)}</div>`;
    }
    function openTree() {
        if (!treeEl) {
            treeEl = document.createElement('div'); treeEl.id = 'tntDebugTree'; treeEl.className = 'tnt_debug_tree';
            document.body.appendChild(treeEl);
            treeEl.addEventListener('click', (e) => {
                e.stopPropagation();
                const tab = e.target.closest('[data-tab]'), act = e.target.closest('[data-act]');
                if (tab) { treeTab = tab.dataset.tab; renderTree(); return; }
                if (act) { if (act.dataset.act === 'close') treeEl.style.display = 'none'; else renderTree(); }
            });
            treeEl.addEventListener('toggle', (e) => {
                const det = e.target; if (!det.open || !det.classList || !det.classList.contains('tnt_tr_node')) return;
                const root = treeTab === 'data' ? treeData : treeKeys, v = valueAt(root, det.dataset.path);
                if (isObj(v)) fillKids(det, v);
            }, true);
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && treeEl && treeEl.style.display !== 'none') treeEl.style.display = 'none'; });
        }
        treeEl.style.display = 'block';
        renderTree();
    }
    let storageBox = null;
    function renderStorage() {
        if (!storageBox) return;
        const z = storageSizes(), total = z.tnt.reduce((a, x) => a + x.size, 0), top = z.areas[0] ? z.areas[0].size || 1 : 1;
        const rows = z.areas.map(a => `<tr title="${a.parts.filter(x => x.size >= 1024).slice(0, 6).map(x => `${x.name}: ${kb(x.size)}`).join('\n')}"><td>${a.name}</td><td class="r">${kb(a.size)}</td><td><i style="width:${Math.max(1, Math.round(a.size / top * 70))}px"></i></td></tr>`).join('');
        storageBox.innerHTML = `<b>Storage: ${kb(total)}</b> of about 5 MB <span class="tnt_debug_small">(click to refresh, hover a row for its biggest parts)</span> <span class="tnt_debug_link" data-tree="1">Full tree</span><table>${rows}</table>`;
    }

    // Slow timer finder: our own setTimeout callbacks (this script's sandbox only; the game's timers are not touched) are timed.
    // Callbacks over 40 ms are listed in the report with the line where the timer was created, to tell TNT from the game/extensions.
    const slow = [];
    (function () {
        const orig = window.setTimeout;
        window.setTimeout = function (fn, ms, ...rest) {
            if (typeof fn !== 'function') return orig.call(window, fn, ms, ...rest);
            const where = ((new Error().stack || '').split('\n')[2] || '').trim().replace(/^at /, '').slice(-90);
            return orig.call(window, function () {
                const t0 = performance.now();
                try { return fn.apply(this, arguments); } finally {
                    const d = performance.now() - t0;
                    if (d > 40) { slow.push(`${ts()} ${Math.round(d)} ms, created at ${where}`); if (slow.length > 30) slow.shift(); }
                }
            }, ms, ...rest);
        };
    })();

    tnt.debug = {
        state: { enabled: true, storageOpen: false },

        init() {
            if (!document.getElementById('tntDebugBar')) {
                $('body').append('<div id="tntDebugBar" class="tnt_debug_bar"><button class="tnt_debug_stbtn" title="Show or hide the storage sizes box">Storage</button><span class="tnt_debug_label"></span><button class="tnt_debug_clear" title="Clear the collected problems and events">Clear</button></div>');
            }
            bar = document.getElementById('tntDebugBar');
            if (!document.getElementById('tntDebugStorage')) $('body').append('<div id="tntDebugStorage" class="tnt_debug_storage"></div>');
            storageBox = document.getElementById('tntDebugStorage');
            storageBox.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('[data-tree]')) { openTree(); return; } renderStorage(); });
            setTimeout(renderStorage, 8000); setInterval(renderStorage, 60000);
            bar.addEventListener('click', (e) => {
                e.stopPropagation();
                if (e.target.closest('.tnt_debug_stbtn')) { tnt.debug.setStorageOpen(!tnt.debug.state.storageOpen); return; }
                if (e.target.closest('.tnt_debug_clear')) { problems.length = 0; trail.length = 0; saveProblems(); render(); return; }
                copy();
            });
            window.addEventListener('error', (e) => addProblem('uncaught', `${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
            window.addEventListener('unhandledrejection', (e) => addProblem('rejection', String(e.reason && e.reason.stack || e.reason)));
            render();
            return this;
        },

        // init runs before storage is loaded: re-read the saved on/off setting afterwards
        applySettings() {
            const raw = tnt.settings.get('debug', { enable: true });
            this.state.enabled = raw.enable === undefined ? true : !!raw.enable;
            this.state.storageOpen = !!raw.storageOpen;
            render(); renderStorage();
        },

        setEnabled(enabled) {
            this.state.enabled = !!enabled;
            tnt.settings.set('debug', { enable: this.state.enabled, storageOpen: !!this.state.storageOpen });
            render();
        },

        // the Storage button in the report bar: show or hide the storage sizes box (remembered)
        setStorageOpen(open) {
            this.state.storageOpen = !!open;
            tnt.settings.set('debug', { enable: this.state.enabled, storageOpen: this.state.storageOpen });
            if (open) renderStorage(); else if (treeEl) treeEl.style.display = 'none';
            render();
        },

        report(topic, data) { reports.set(String(topic), data); },
        probe(topic, fn) { probes.set(String(topic), fn); },
        trail(msg) { trail.push(`${ts()} ${msg}`); if (trail.length > MAX_TRAIL) trail.shift(); },
        build,
        copy,
        slowTimers: () => slow.slice(),

        // the old logging calls: only real problems are kept
        warn(msg) { addProblem('warn', text(msg)); },
        error(msg) { addProblem('error', text(msg)); },
        info() {},
        dir() {},
        clear() { problems.length = 0; trail.length = 0; saveProblems(); render(); },
        log(msg, level) {
            const l = typeof level === 'string' ? level.toLowerCase() : level;
            if (l === 'error' || l === 1) this.error(msg);
            else if (l === 'warn') this.warn(msg);
        }
    };
})();
