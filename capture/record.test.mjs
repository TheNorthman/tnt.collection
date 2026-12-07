import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import { createRecorder, gamePage, redact, redactText } from './record.mjs';

test('redacts nested keys, encoded requests, raw text, HTML and cookie headers', () => {
    const result = redact({
        actionRequest: 'secret-action',
        nested: [{ accessToken: 'secret-token', PASSWORD: 'secret-password', emailAddress: 'secret-email' }],
        headers: { Cookie: 'secret-cookie', 'Set-Cookie': 'secret-set-cookie' },
        url: 'https://example.test/index.php?%61ctionRequest=secret-query&view=city',
        requestPostData: '{"password":"secret-post","view":"city"}',
        body: '<input value="secret-html" name="actionRequest"><script>var accessToken = "secret-script";</script>',
        raw: 'Cookie: session=secret-session; other=secret-other\nok',
        form: 'view=city&email=secret-form',
        multipart: 'Content-Disposition: form-data; name="password"\r\n\r\nsecret-multipart\r\n--boundary'
    });
    assert.ok(!JSON.stringify(result).includes('secret-'));
    assert.equal(result.nested[0].accessToken, '[REDACTED]');
    assert.ok(result.url.includes('view=city'));
    assert.equal(JSON.parse(result.requestPostData).view, 'city');
    assert.equal(redactText('discount=50%&view=city'), 'discount=50%&view=city');
});

test('records XHR/fetch calls to the game host (not page resources), snapshots and in-flight labels, then resumes the counter', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'ikariam-capture-test-'));
    let slowCompleted = false;
    const server = createServer((request, response) => {
        if (request.url.startsWith('/index.php')) {
            response.setHeader('Content-Type', 'application/json');
            if (request.url.includes('slow')) {
                response.write('{"actionRequest":"secret-response",');
                setTimeout(() => {
                    slowCompleted = true;
                    response.end('"view":"city"}');
                }, 500);
            } else if (request.url.includes('raw')) {
                response.end('<input name="password" value="secret-raw">');
            } else {
                response.end('{"view":"city","email":"secret-email"}');
            }
        } else {
            response.setHeader('Content-Type', 'text/html');
            response.end(`<!doctype html><body id="city"><script>
                const shared = { wood: 42 };
                const model = { currentResources: shared, anotherCopy: shared,
                    woodCounter: { value: 1 }, tradegoodCounter: {}, wineCounter: {}, titleCounter: {},
                    nested: { customCounter: {} }, actionRequest: 'secret-model',
                    fn() {}, element: document.body, big: 1n };
                model.self = model;
                window.ikariam = { model, backgroundView: { id: 'city',
                    screen: { data: { name: 'Test city', fn() {} } } },
                    templateView: { id: 'townHall' } };
            </script>`);
        }
    });
    let browser;
    let recorder;
    try {
        await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
        const url = `http://127.0.0.1:${server.address().port}`;
        browser = await chromium.launch({ headless: true });
        const context = await browser.newContext();
        recorder = await createRecorder(context, directory);
        const page = await context.newPage();
        await page.goto(url);
        await recorder.snapshot(page);
        recorder.setLabel('building / step');
        const received = page.waitForResponse((response) => response.url().includes('slow'));
        const slow = page.evaluate(() => fetch('/index.php?slow&actionRequest=secret-url', {
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        }).then((response) => response.text()));
        await received;
        recorder.setLabel('next');
        await recorder.snapshot(page);
        assert.equal(slowCompleted, false, 'A slow response must not block a step snapshot.');
        await slow;
        await page.evaluate(async () => {
            await fetch('/index.php?ordinary');
            await fetch('/ignored.php', { method: 'POST' });
            await fetch('/index.php?post', {
                method: 'POST', body: 'actionRequest=secret-post&view=city'
            });
            await fetch('/index.php?raw', { headers: { 'X-Requested-With': 'XMLHttpRequest' } });
            // A page resource (image) must not be recorded.
            await new Promise((resolve) => { const img = new Image(); img.onload = img.onerror = resolve; img.src = '/pic.png'; });
        });
        await recorder.snapshot(page);
        assert.equal(await recorder.stop(), true);
        recorder = null;
        const index = JSON.parse(await readFile(path.join(directory, 'index.json'), 'utf8'));
        assert.equal(index.length, 8);
        assert.deepEqual(index.map(({ kind }) => kind), ['model', 'response', 'model', 'response', 'response', 'response', 'response', 'model']);
        assert.equal(index[1].label, 'building / step');
        assert.equal(index[2].label, 'next');
        assert.equal(index[1].file, '002-building-step.json');
        const snapshot = JSON.parse(await readFile(path.join(directory, index[0].file), 'utf8'));
        assert.deepEqual(snapshot.ikariam.model, {
            currentResources: { wood: 42 }, anotherCopy: { wood: 42 },
            nested: {}, actionRequest: '[REDACTED]', big: '1'
        });
        assert.equal(snapshot.ikariam.backgroundView.id, 'city');
        assert.deepEqual(snapshot.ikariam.backgroundView.screen.data, { name: 'Test city' });
        assert.equal(snapshot.ikariam.templateView.id, 'townHall');
        assert.equal(snapshot.document.body.id, 'city');
        const ajax = JSON.parse(await readFile(path.join(directory, index[5].file), 'utf8'));
        assert.deepEqual(Object.keys(ajax), ['url', 'method', 'requestPostData', 'status', 'timeMs', 'body']);
        assert.equal(ajax.method, 'POST');
        assert.equal(ajax.status, 200);
        assert.ok(Number.isFinite(ajax.timeMs) && ajax.timeMs >= 0);
        assert.equal(ajax.body.view, 'city');
        const raw = JSON.parse(await readFile(path.join(directory, index[6].file), 'utf8'));
        assert.equal(typeof raw.body, 'string');
        for (const file of await readdir(directory)) {
            assert.ok(!(await readFile(path.join(directory, file), 'utf8')).includes('secret-'), file);
        }
        recorder = await createRecorder(context, directory);
        await recorder.snapshot(page);
        assert.equal(await recorder.stop(), true);
        recorder = null;
        const resumed = JSON.parse(await readFile(path.join(directory, 'index.json'), 'utf8'));
        assert.equal(resumed.at(-1).counter, 9);
    } finally {
        if (recorder) await recorder.stop();
        if (browser) await browser.close();
        await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
        await rm(directory, { recursive: true });
    }
});

test('gamePage skips closed and navigating pages instead of failing', async () => {
    const closed = { isClosed: () => true, evaluate: async () => { throw new Error('closed'); } };
    const navigating = { isClosed: () => false, evaluate: async () => { throw new Error('Execution context was destroyed'); } };
    const game = { isClosed: () => false, evaluate: async () => true };
    assert.equal(await gamePage({ pages: () => [game, navigating, closed] }), game);
    assert.equal(await gamePage({ pages: () => [navigating, closed] }), null);
});

test('a snapshot of a page without the game model fails softly', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'ikariam-capture-test-'));
    const browser = await chromium.launch({ headless: true });
    let recorder;
    try {
        const context = await browser.newContext();
        recorder = await createRecorder(context, directory);
        const page = await context.newPage();
        await page.setContent('<body>lobby</body>');
        const originalError = console.error;
        console.error = () => {};
        try {
            assert.equal(await recorder.snapshot(page), false);
        } finally {
            console.error = originalError;
        }
        assert.equal(await recorder.stop(), false);
        recorder = null;
    } finally {
        if (recorder) await recorder.stop();
        await browser.close();
        await rm(directory, { recursive: true });
    }
});

test('a response whose frame is not available is skipped, not thrown', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'ikariam-capture-test-'));
    const handlers = {};
    const context = { on: (name, fn) => { handlers[name] = fn; }, off() {} };
    const recorder = await createRecorder(context, directory);
    const request = {
        headers: () => ({}), resourceType: () => 'xhr', isNavigationRequest: () => false,
        frame() { throw new Error('Frame for this navigation request is not available'); },
        method: () => 'GET', postData: () => null, timing: () => ({ responseEnd: 1 })
    };
    const response = { request: () => request, url: () => 'https://s1.example.test/', status: () => 200, text: async () => '{}' };
    handlers.response(response);
    assert.equal(await recorder.stop(), true);
    await rm(directory, { recursive: true });
});
