import { tnt } from '../../core/tnt.js';
import { newAlerts } from '../../shared/advisorAlerts.js';
import { ADVISOR_NAMES, advisorPicture } from '../../ikariam/advisorView.js';
// advisorAlerts: tells you when an advisor button in the game header turns to alert (settings: notificationAdvisors, notificationSound).
// Shows an on-page toast, a desktop notification when the browser allows it, and a short beep. The last seen state is stored, so a page
// reload (the game reloads on island/world/city switches) does not repeat an alert you already got.

const MESSAGES = { cities: 'Your Mayor has news about your towns', military: 'Your General reports a military alert', research: 'Your Scientist: research needs attention', diplomacy: 'Your Diplomat has new messages' };

function toast(text) {
    const box = document.getElementById('tntAdvisorToasts') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'tntAdvisorToasts' });
    box.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:100000;display:flex;flex-direction:column;gap:6px';
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = 'background:#fdf7dd;border:1px solid #b8860b;border-radius:4px;padding:8px 12px;font:13px sans-serif;color:#542c0f;box-shadow:0 2px 8px #0006;cursor:pointer';
    el.addEventListener('click', () => el.remove());
    box.appendChild(el);
    setTimeout(() => el.remove(), 15000);
}

function beep() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        const ac = new AC(), o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination);
        o.start(); o.stop(ac.currentTime + 0.25); o.onended = () => ac.close();
    } catch (e) { /* autoplay blocked: silent */ }
}

export const advisorAlertsModule = {
    id: 'advisorAlerts',
    name: 'Advisor alerts',
    init(ctx) {
        ctx.bus.on('ikariam:advisors.seen', (e) => {
            try {
                const next = e.payload;
                const store = (tnt.data.storage.advisors ||= {});
                const fresh = newAlerts(store.state || null, next);
                store.state = Object.fromEntries(Object.keys(next).map(k => [k, next[k].state]));
                store.seenAt = Date.now();
                tnt.core.storage.save();
                if (!fresh.length || !tnt.settings.get('notificationAdvisors', true)) return;
                fresh.forEach(k => {
                    const text = MESSAGES[k] || `${ADVISOR_NAMES[k]} alert`;
                    toast(text);
                    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
                        try { new Notification('Ikariam', { body: text, icon: advisorPicture(k) }); } catch (err) { /* ignore */ }
                    }
                });
                if (tnt.settings.get('notificationSound', true)) beep();
            } catch (err) { tnt.core.debug.warn(`[TNT] advisorAlerts failed: ${err && err.message}`, 1); }
        });
    }
};
tnt.core.modules.register(advisorAlertsModule);
