import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { chromium } from 'playwright';

const captureDir = path.dirname(fileURLToPath(import.meta.url));
const sensitiveKey = /^(?:actionRequest|(?:set-)?cookie)$|token|password|email/i;
const textKey = String.raw`(?:actionRequest|[\w.-]*(?:token|password|email)[\w.-]*|(?:set-)?cookie)`;
const marker = '[REDACTED]';

export function redactText(text) {
    // Handle encoded form/query keys before the generic JSON/JS assignments.
    text = text.replace(/(^|[?&;\s])([^=?&;\s]+)=([^&;\s]*)/g, (match, prefix, key) => {
        let decoded = key;
        try {
            decoded = decodeURIComponent(key.replace(/\+/g, ' '));
        } catch (error) {
            if (!(error instanceof URIError)) throw error;
        }
        return sensitiveKey.test(decoded) ? `${prefix}${key}=${marker}` : match;
    });
    text = text.replace(new RegExp(
        String.raw`((?:["']?${textKey}["']?)\s*[:=]\s*)(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s,;&<}\]]+)`,
        'gi'
    ), `$1"${marker}"`);
    text = text.replace(/^(?:set-cookie|cookie)\s*:.*$/gim, `Cookie: ${marker}`);
    text = text.replace(/<[^>]+>/g, (tag) => {
        const name = tag.match(/\b(?:name|id)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
        if (!name || !sensitiveKey.test(name[1] ?? name[2] ?? name[3])) return tag;
        return tag.replace(/(\bvalue\s*=\s*)(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `$1"${marker}"`);
    });
    return text.replace(
        /(\bContent-Disposition:[^\r\n]*\bname="([^"]+)"[^\r\n]*\r?\n(?:[^\r\n]+\r?\n)*\r?\n)([\s\S]*?)(?=\r?\n--)/gi,
        (match, header, key) => sensitiveKey.test(key) ? `${header}${marker}` : match
    );
}

export function redact(value) {
    if (typeof value === 'string') {
        // AJAX responses sometimes contain another serialized JSON document.
        if (/^\s*[\[{]/.test(value)) {
            let parsed;
            try {
                parsed = JSON.parse(value);
            } catch (error) {
                if (!(error instanceof SyntaxError)) throw error;
            }
            if (parsed !== undefined) return JSON.stringify(redact(parsed));
        }
        return redactText(value);
    }
    if (Array.isArray(value)) return value.map(redact);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [
            key, sensitiveKey.test(key) ? marker : redact(item)
        ]));
    }
    return value;
}

export function snapshotInPage() {
    function copy(value, dropCounters = false) {
        const ancestors = [];
        const json = JSON.stringify(value, function (key, item) {
            if (dropCounters && /counter$/i.test(key)) return undefined;
            if (typeof item === 'function' || typeof item === 'symbol' || item instanceof Node) {
                return undefined;
            }
            if (typeof item === 'bigint') return item.toString();
            if (item && typeof item === 'object') {
                while (ancestors.length && ancestors.at(-1) !== this) ancestors.pop();
                if (ancestors.includes(item)) return undefined;
                ancestors.push(item);
            }
            return item;
        });
        return json === undefined ? null : JSON.parse(json);
    }
    const game = globalThis.ikariam;
    if (!game?.model) throw new Error('Ikariam model is unavailable; navigate to the logged-in game.');
    return {
        ikariam: {
            model: copy(game.model, true),
            backgroundView: {
                id: copy(game.backgroundView?.id),
                screen: { data: copy(game.backgroundView?.screen?.data) }
            },
            templateView: game.templateView ? { id: copy(game.templateView.id) } : null
        },
        document: { body: { id: document.body.id } }
    };
}

export async function createRecorder(context, fixturesDir) {
    await mkdir(fixturesDir, { recursive: true });
    const files = await readdir(fixturesDir);
    const index = files.includes('index.json')
        ? JSON.parse(await readFile(path.join(fixturesDir, 'index.json'), 'utf8'))
        : [];
    if (!Array.isArray(index) || index.some((entry) => !Number.isSafeInteger(entry.counter))) {
        throw new Error('Invalid capture index.');
    }
    let counter = Math.max(0, ...index.map((entry) => entry.counter),
        ...files.map((file) => Number(file.match(/^(\d+)-.*\.json$/)?.[1] ?? 0)));
    let label = 'initial';
    const pending = [];
    let failed = false;
    const started = new WeakMap();
    const report = (error) => {
        failed = true;
        console.error(`Capture failed: ${redactText(error.message)}`);
    };
    function enqueue(kind, currentLabel, produce) {
        const number = ++counter;
        const ts = new Date().toISOString();
        const safeLabel = currentLabel.replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 80) || 'scenario';
        const file = `${String(number).padStart(3, '0')}-${safeLabel}${kind === 'model' ? '.model' : ''}.json`;
        // Read bodies and models immediately; a slow response must not delay other snapshots.
        const job = Promise.resolve().then(async () => {
            const data = redact(await produce());
            await writeFile(path.join(fixturesDir, file), `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx' });
            index.push({ counter: number, label: currentLabel, file, ts, kind });
        });
        pending.push(job.catch(report));
        // Resolves true/false and never rejects: a failed capture is reported and the session keeps running
        // (a page that is still loading must not close the browser).
        return job.then(() => true, () => false);
    }
    const onRequest = (request) => started.set(request, performance.now());
    const onResponse = (response) => {
        const request = response.request();
        const headers = request.headers();
        // The game sends its AJAX calls to the current page path (often just "/") with a query string,
        // not only to /index.php, so match on request type instead of path: XHR/fetch requests to
        // the game's own host.
        const type = request.resourceType();
        if (request.isNavigationRequest() || (type !== 'xhr' && type !== 'fetch' &&
            headers['x-requested-with']?.toLowerCase() !== 'xmlhttprequest')) return;
        // request.frame() throws for requests whose frame does not exist (yet), e.g. during the lobby redirects;
        // an event handler must never throw, so such requests are skipped.
        let pageUrl;
        try {
            pageUrl = request.frame()?.page().url();
        } catch {
            return;
        }
        const { host, hostname } = new URL(response.url());
        // The Gameforge lobby (login page) is on the same game domain family and very chatty; it is not game data.
        if (!pageUrl || host !== new URL(pageUrl).host || hostname.startsWith('lobby.')) return;
        // Reserve both label and sequence number before the body finishes loading.
        enqueue('response', label, async () => {
            const text = await response.text();
            let body = text;
            try {
                body = JSON.parse(text);
            } catch (error) {
                if (!(error instanceof SyntaxError)) throw error;
            }
            const timing = request.timing();
            const timeMs = timing.responseEnd >= 0 ? timing.responseEnd
                : performance.now() - started.get(request);
            if (!Number.isFinite(timeMs)) throw new Error('Request timing is unavailable.');
            return {
                url: response.url(),
                method: request.method(),
                requestPostData: request.postData(),
                status: response.status(),
                timeMs,
                body
            };
        });
    };
    context.on('request', onRequest);
    context.on('response', onResponse);
    return {
        setLabel(value) {
            label = redactText(value.trim());
        },
        snapshot(page) {
            return enqueue('model', label, () => page.evaluate(snapshotInPage));
        },
        async stop() {
            context.off('request', onRequest);
            context.off('response', onResponse);
            await Promise.all(pending);
            index.sort((a, b) => a.counter - b.counter);
            await writeFile(path.join(fixturesDir, 'index.json'), `${JSON.stringify(redact(index), null, 2)}\n`);
            return !failed;
        }
    };
}

// The Gameforge lobby opens the game in a new tab/window and may close the lobby page, so pages come and go
// and can be mid-navigation. A page that is closed or navigating is simply skipped, never fatal.
export async function gamePage(context) {
    for (const page of context.pages().reverse()) {
        if (page.isClosed()) continue;
        try {
            if (await page.evaluate(() => Boolean(globalThis.ikariam?.model))) return page;
        } catch {
            // Execution context destroyed (navigation) or page closed meanwhile: try the next page.
        }
    }
    return null;
}

async function main() {
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    const lines = terminal[Symbol.asyncIterator]();
    async function prompt(message) {
        process.stdout.write(message);
        const { value, done } = await lines.next();
        return done ? null : value;
    }
    let context;
    let recorder;
    try {
        const input = process.argv[2] ?? await prompt('Ikariam game URL: ');
        if (input === null) return;
        const url = new URL(input.trim());
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an HTTP(S) game URL.');
        context = await chromium.launchPersistentContext(path.join(captureDir, 'profile'), { headless: false });
        recorder = await createRecorder(context, path.join(captureDir, 'fixtures'));
        const page = context.pages()[0] ?? await context.newPage();
        try {
            await page.goto(url.href, { waitUntil: 'domcontentloaded' });
        } catch (error) {
            // The lobby/login redirects can interrupt the first navigation; the user continues in the browser.
            console.error(`First navigation did not finish (${redactText(error.message).split('\n')[0]}). Continue in the browser.`);
        }
        try {
            await page.waitForFunction(() => Boolean(globalThis.ikariam?.model), { timeout: 10000 });
        } catch {
            // Not in the game yet (lobby/login page, navigation, or the page closed): the prompt below waits for the user.
        }
        let active = await gamePage(context);
        while (!active) {
            if (await prompt('Log in and navigate to your game in Chromium, then press Enter: ') === null) return;
            active = await gamePage(context);
        }
        await active.waitForLoadState('domcontentloaded').catch(() => {});
        await recorder.snapshot(active);
        while (true) {
            const line = await prompt('Scenario label / Enter after a step / q to save and quit: ');
            if (line === null || line.trim() === 'q') break;
            if (line.trim()) recorder.setLabel(line);
            active = await gamePage(context);
            if (!active) {
                console.error('No game page found right now (is the game still open?). Nothing was recorded for this step.');
                continue;
            }
            await recorder.snapshot(active);
        }
    } finally {
        terminal.close();
        try {
            if (recorder && !await recorder.stop()) process.exitCode = 1;
        } finally {
            if (context) await context.close();
        }
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    main().catch((error) => {
        console.error(`Recorder failed: ${redactText(error.message)}`);
        process.exitCode = 1;
    });
}
