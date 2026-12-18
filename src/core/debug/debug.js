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

    const ts = () => new Date().toTimeString().slice(0, 8);
    const text = (v) => {
        if (typeof v === 'string') return v;
        try { return JSON.stringify(v, null, 1); } catch (e) { return String(v); }
    };

    function addProblem(kind, msg) {
        problems.push(`${ts()} ${kind} ${msg}`);
        if (problems.length > MAX_PROBLEMS) problems.shift();
        render();
    }

    function build() {
        const out = [`TNT report ${new Date().toISOString()}`, `version ${tnt.version}`, `url ${location.href}`];
        probes.forEach((fn, topic) => {
            try { out.push(`\n## ${topic}\n${text(fn())}`); } catch (e) { out.push(`\n## ${topic}\nprobe failed: ${e && e.message}`); }
        });
        reports.forEach((data, topic) => out.push(`\n## ${topic}\n${text(data)}`));
        out.push(`\n## problems (${problems.length})\n${problems.join('\n') || 'none'}`);
        out.push(`\n## recent events (${trail.length})\n${trail.join('\n') || 'none'}`);
        return out.join('\n');
    }

    function copy() {
        const report = build();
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

    function render() {
        if (!bar) return;
        const enabled = tnt.debug.state.enabled;
        bar.style.display = enabled ? 'flex' : 'none';
        bar.classList.toggle('tnt_debug_bad', problems.length > 0);
        bar.querySelector('.tnt_debug_label').textContent = problems.length ? `Copy report (${problems.length} problems)` : 'Copy report for Claude';
    }

    tnt.debug = {
        state: { enabled: true },

        init() {
            if (!document.getElementById('tntDebugBar')) {
                $('body').append('<div id="tntDebugBar" class="tnt_debug_bar"><span class="tnt_debug_label"></span><button class="tnt_debug_clear" title="Clear the collected problems and events">Clear</button></div>');
            }
            bar = document.getElementById('tntDebugBar');
            bar.addEventListener('click', (e) => {
                e.stopPropagation();
                if (e.target.closest('.tnt_debug_clear')) { problems.length = 0; trail.length = 0; render(); return; }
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
            render();
        },

        setEnabled(enabled) {
            this.state.enabled = !!enabled;
            tnt.settings.set('debug', { enable: this.state.enabled });
            render();
        },

        report(topic, data) { reports.set(String(topic), data); },
        probe(topic, fn) { probes.set(String(topic), fn); },
        trail(msg) { trail.push(`${ts()} ${msg}`); if (trail.length > MAX_TRAIL) trail.shift(); },
        build,
        copy,

        // the old logging calls: only real problems are kept
        warn(msg) { addProblem('warn', text(msg)); },
        error(msg) { addProblem('error', text(msg)); },
        info() {},
        dir() {},
        clear() { problems.length = 0; trail.length = 0; render(); },
        log(msg, level) {
            const l = typeof level === 'string' ? level.toLowerCase() : level;
            if (l === 'error' || l === 1) this.error(msg);
            else if (l === 'warn') this.warn(msg);
        }
    };
})();
