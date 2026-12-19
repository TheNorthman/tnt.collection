// youtubeMute.js: makes YouTube embeds (the Cinema) start muted.
// Pure DOM helper, no game globals. The player's own speaker button still unmutes.
const YT = /^https?:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//i;

// Returns the same URL with mute=1, or null when it is not a YouTube embed or already muted.
export function mutedEmbedUrl(src) {
    if (!src || !YT.test(src)) return null;
    let u;
    try { u = new URL(src); } catch (e) { return null; }
    if (u.searchParams.get('mute') === '1') return null;
    u.searchParams.set('mute', '1');
    return u.toString();
}

// Rewrites every unmuted YouTube iframe under root once. Returns how many were changed.
export function muteYoutubeEmbeds(root) {
    let n = 0;
    for (const f of root.querySelectorAll('iframe[src*="youtube"]')) {
        const next = mutedEmbedUrl(f.getAttribute('src'));
        if (next) { f.setAttribute('src', next); n++; }
    }
    return n;
}

// Watches the page so a Cinema opened later is muted before it plays long.
let observer = null;
export function watchYoutubeEmbeds(on) {
    if (on && !observer) {
        observer = new MutationObserver(() => muteYoutubeEmbeds(document));
        observer.observe(document.documentElement, { childList: true, subtree: true });
        muteYoutubeEmbeds(document);
    } else if (!on && observer) {
        observer.disconnect();
        observer = null;
    }
}
