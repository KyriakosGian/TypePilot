/* Real unpacked-extension tests. No personal browser profile or live Gemini requests. */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.TYPEPILOT_PLAYWRIGHT || 'playwright');
const root = path.resolve(__dirname, '..');
const contentTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png' };
let context;
let page;
let worker;
let extensionId;
let failures = 0;
let passed = 0;
const modelRequests = [];
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (pathname === '/frame') {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end('<!doctype html><html><body><label>Nested message<textarea id="nested">Before teh after.</textarea></label></body></html>');
    return;
  }
  const filename = path.resolve(root, pathname === '/fixture' ? 'tests/fixtures/editors.html' : `.${pathname}`);
  if (!filename.startsWith(root + path.sep) || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
    response.writeHead(404); response.end(); return;
  }
  response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filename)] || 'text/plain' });
  fs.createReadStream(filename).pipe(response);
});

async function configure(config = {}) {
  await worker.evaluate(value => { globalThis.__typepilotTestConfig = value; }, config);
}
async function fixture() {
  await configure();
  await page.goto(`http://127.0.0.1:${server.address().port}/fixture`);
  await page.locator('#native').waitFor();
}
async function selectNative(locator, start = 7, end = 10) {
  await locator.evaluate((element, range) => {
    element.focus(); element.setSelectionRange(range.start, range.end);
    element.dispatchEvent(new Event('select', { bubbles: true }));
  }, { start, end });
}
async function selectRich(locator, all = false) {
  await locator.evaluate((element, entire) => {
    element.focus();
    const range = document.createRange();
    if (entire) range.selectNodeContents(element);
    else {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const index = node.nodeValue.indexOf('teh');
        if (index < 0) continue;
        range.setStart(node, index); range.setEnd(node, index + 3); break;
      }
    }
    const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
  }, all);
}
async function fix(scope = page) {
  await scope.getByRole('button', { name: 'Fix selected text', exact: true }).click();
  await scope.locator('.typepilot-popup__item-text').waitFor();
}
async function apply(scope = page) {
  await scope.locator('.typepilot-popup__item-text').click();
}
async function run(name, fn) {
  try { await fixture(); await fn(); passed++; console.log(`PASS ${name}`); }
  catch (error) {
    failures++; console.error(`FAIL ${name}: ${error.message}`);
  }
}

(async () => {
  const tempRoot = fs.realpathSync(os.tmpdir());
  const profile = fs.mkdtempSync(path.join(tempRoot, 'typepilot-browser-'));
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    context = await chromium.launchPersistentContext(profile, {
      channel: 'chromium', headless: true, viewport: { width: 1280, height: 800 },
      args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`],
    });
    await context.route('https://generativelanguage.googleapis.com/**', route => {
      const request = route.request();
      modelRequests.push({ method: request.method(), body: request.postData(), hasKey: Boolean(request.headers()['x-goog-api-key']) });
      return route.fulfill({
        contentType: 'application/json', body: JSON.stringify({ models: [{ name: 'models/gemini-2.5-flash-lite', displayName: 'Gemini 2.5 Flash-Lite', supportedGenerationMethods: ['generateContent'] }] }),
      });
    });
    worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    extensionId = new URL(worker.url()).host;
    await worker.evaluate(async () => {
      await chrome.storage.local.set({ geminiApiKey: 'demo-key-not-a-real-credential', translationLanguage: 'de' });
      globalThis.fetch = async (_url, options) => {
        const config = globalThis.__typepilotTestConfig || {};
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, config.delay || 0);
          options.signal.addEventListener('abort', () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
        });
        const payload = JSON.parse(options.body);
        const original = payload.contents[0].parts[0].text.match(/<selected_text>\n([\s\S]*)\n<\/selected_text>/)[1];
        const result = config.result ?? original.replaceAll('teh', 'the').replace('timeline work for', 'timeline works for');
        return new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify({ result }) }] } }], usageMetadata: { promptTokenCount: 20, candidatesTokenCount: 10, totalTokenCount: 30 } }), { headers: { 'Content-Type': 'application/json' } });
      };
    });
    page = await context.newPage();
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: `http://127.0.0.1:${server.address().port}` });

    await run('native replacement preserves unselected text', async () => {
      await selectNative(page.locator('#native')); await fix(); await apply();
      await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#native').inputValue(), 'Before the after.');
    });
    await run('stale AI result cannot overwrite newer native text', async () => {
      await configure({ delay: 200, result: 'fixed' });
      await selectNative(page.locator('#native'));
      await page.getByRole('button', { name: 'Fix selected text', exact: true }).click();
      await page.locator('#native').evaluate(element => { element.value = 'A newer draft.'; });
      await page.locator('.typepilot-popup__item-text').waitFor(); await apply();
      await page.getByText('The editor changed after this request.', { exact: false }).waitFor();
      assert.equal(await page.locator('#native').inputValue(), 'A newer draft.');
    });
    await run('rich replacement preserves prefix, suffix, and paragraphs after a DOM rerender', async () => {
      await selectRich(page.locator('#rich')); await fix();
      await page.locator('#rich').evaluate(element => { element.replaceChildren(...Array.from(element.childNodes, node => node.cloneNode(true))); });
      await apply(); await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#rich').innerText(), 'Before the after.\n\nSecond line.');
    });
    await run('loss of surrounding rich text triggers restoration', async () => {
      await selectRich(page.locator('#rich')); await fix();
      await page.locator('#rich').evaluate(element => {
        element.addEventListener('input', () => { element.textContent = 'the'; }, { once: true });
      });
      await apply(); await page.getByText('The editor rejected the complete replacement.', { exact: false }).waitFor();
      assert.equal(await page.locator('#rich').innerText(), 'Before teh after.\nSecond line.');
    });
    await run('blocked rich insertion does not undo user history', async () => {
      await selectRich(page.locator('#rich')); await fix();
      await page.locator('#rich').evaluate(element => { element.addEventListener('beforeinput', event => event.preventDefault(), { once: true }); });
      await apply(); await page.locator('.typepilot-popup__hint').filter({ hasText: /editor/ }).waitFor();
      assert.equal(await page.locator('#rich').textContent(), 'Before teh after.Second line.');
    });
    await run('plaintext-only editor supports replacement', async () => {
      await selectRich(page.locator('#plain')); await fix(); await apply();
      await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#plain').innerText(), 'Before the after.');
    });
    await run('full multiline rich selection preserves all paragraph text', async () => {
      await selectRich(page.locator('#rich'), true); await fix(); await apply();
      await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.match(await page.locator('#rich').innerText(), /Before the after\.[\n]+Second line\./);
    });
    await run('a disconnected editor cannot silently consume the result', async () => {
      await selectRich(page.locator('#rich')); await fix();
      await page.locator('#rich').evaluate(element => { element.replaceWith(element.cloneNode(true)); });
      await apply(); await page.getByText('The editor changed after this request.', { exact: false }).waitFor();
      assert.equal(await page.locator('#rich').textContent(), 'Before teh after.Second line.');
      assert.equal(await page.getByRole('button', { name: 'Copy result', exact: true }).isVisible(), true);
    });
    await run('a delayed editor clear attempts text restoration', async () => {
      await selectRich(page.locator('#rich')); await fix();
      await page.locator('#rich').evaluate(element => {
        element.addEventListener('input', () => { setTimeout(() => { element.textContent = ''; }, 15); }, { once: true });
      });
      await apply(); await page.getByText('The page rejected the replacement.', { exact: false }).waitFor();
      assert.equal(await page.locator('#rich').innerText(), 'Before teh after.\nSecond line.');
    });
    await run('Shadow DOM native field supports keyboard selection', async () => {
      const field = page.locator('#shadow-native'); await selectNative(field); await fix(); await apply();
      await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await field.inputValue(), 'Before the after.');
    });
    await run('iframe field receives Fix from the command message', async () => {
      const frame = page.frameLocator('iframe');
      await selectNative(frame.locator('#nested'));
      await worker.evaluate(async () => {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        await chrome.tabs.sendMessage(tabs[0].id, { type: 'TYPEPILOT_FIX_SELECTION' });
      });
      await frame.locator('.typepilot-popup__item-text').waitFor(); await apply(frame);
      await frame.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await frame.locator('#nested').inputValue(), 'Before the after.');
    });
    await run('Copy result works while automatic replacement leaves the clipboard untouched', async () => {
      await page.evaluate(() => navigator.clipboard.writeText('existing clipboard'));
      await selectNative(page.locator('#native')); await fix(); await apply();
      await page.locator('#typepilot-popup').waitFor({ state: 'hidden' });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'existing clipboard');
      await page.locator('#native').fill('Before teh after.');
      await selectNative(page.locator('#native')); await fix();
      await page.getByRole('button', { name: 'Copy result', exact: true }).click();
      await page.getByText('Result copied. Paste it into your editor.').waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'the');
    });
    await run('X action accounts for the complete editor', async () => {
      await page.locator('#native').fill('p'.repeat(260) + ' old');
      await configure({ result: 'a'.repeat(30) });
      await selectNative(page.locator('#native'), 261, 264);
      await page.getByRole('button', { name: 'Open other TypePilot actions', exact: true }).click();
      await page.getByRole('menuitem', { name: 'Post for X Fit 280 characters with hashtags', exact: true }).click();
      await page.getByText('X_POST_INVALID', { exact: true }).waitFor();
      assert.equal(await page.locator('#native').inputValue(), 'p'.repeat(260) + ' old');
    });
    await run('all five Recovery entries are selectable and clearable', async () => {
      const options = await context.newPage();
      await options.goto(`chrome-extension://${extensionId}/options.html#recovery-section`);
      await options.evaluate(async () => {
        await chrome.runtime.sendMessage({ type: 'TYPEPILOT_CLEAR_BACKUPS' });
        await Promise.all(Array.from({ length: 6 }, (_, i) => chrome.runtime.sendMessage({ type: 'TYPEPILOT_SAVE_BACKUP', selectedText: 'sample', fullText: `original draft ${i}`, action: 'fix' })));
      });
      await options.waitForFunction(() => document.querySelector('#recoveryBackup').options.length === 5);
      assert.equal(await options.locator('#recoveryBackup option').count(), 5);
      await options.locator('#recoveryBackup').selectOption({ index: 4 });
      await options.getByRole('button', { name: 'Copy Original', exact: true }).click();
      await options.getByText('Selected original text copied to the clipboard.').waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'original draft 1');
      await options.getByRole('button', { name: 'Clear Backups', exact: true }).click();
      await options.getByText('Recovery backups cleared.').waitFor();
      assert.equal(await options.locator('#recoveryBackup').isDisabled(), true);
      await options.close();
    });

    await run('Settings discloses API eligibility and discovers models without editor text', async () => {
      const options = await context.newPage();
      try {
        modelRequests.length = 0;
        await options.goto(`chrome-extension://${extensionId}/options.html`);
        await options.getByText('API key accepted by Google.', { exact: true }).waitFor();
        assert.equal(await options.getByText('For adults using Gemini', { exact: false }).isVisible(), true);
        assert.equal(await options.getByText('Settings sends your key to Google', { exact: false }).isVisible(), true);
        assert.equal(await options.getByRole('link', { name: 'Get an API key', exact: true }).isVisible(), true);
        assert.ok(modelRequests.length > 0);
        assert.ok(modelRequests.every(request => request.method === 'GET' && request.body === null && request.hasKey));
      } finally { await options.close(); }
    });

    await run('native keyboard selection stays by the text in a wide field', async () => {
      const field = page.locator('#native');
      await field.focus();
      await page.keyboard.press('Home');
      await page.keyboard.press('Shift+ArrowRight');
      await page.keyboard.press('Shift+ArrowRight');
      const control = page.locator('#typepilot-btn');
      await control.waitFor();
      const [button, editor] = await Promise.all([control.boundingBox(), field.boundingBox()]);
      assert.ok(button.x > editor.x && button.x < editor.x + 100, 'Not aligned with the selected text');
      assert.ok(button.y < editor.y + editor.height + 10, 'Anchored below the whole field');
    });

    await run('pointer selection and multiline selection use the visible focus edge', async () => {
      const editor = page.locator('#rich');
      const text = await editor.locator('strong').boundingBox();
      await page.mouse.move(text.x + 1, text.y + text.height / 2);
      await page.mouse.down();
      await page.mouse.move(text.x + text.width + 6, text.y + text.height / 2, { steps: 4 });
      await page.mouse.up();
      const control = page.locator('#typepilot-btn');
      await control.waitFor();
      assert.ok(Math.abs((await control.boundingBox()).x - text.x - text.width) < 35);

      await page.keyboard.press('Escape');
      const focusX = await editor.evaluate(element => {
        const first = element.firstElementChild;
        first.textContent = 'A much longer opening line that extends to the right.';
        const last = element.lastElementChild.firstChild;
        getSelection().setBaseAndExtent(first.firstChild, 0, last, 2);
        const caret = document.createRange();
        caret.setStart(last, 2);
        caret.collapse(true);
        return caret.getBoundingClientRect().left;
      });
      await control.waitFor();
      assert.ok(Math.abs((await control.boundingBox()).x - focusX) < 35, 'Used the widest line instead of the selection end');
    });

    await run('selection near the viewport edge keeps Fix on screen', async () => {
      const editor = page.locator('#rich');
      await editor.evaluate(element => {
        Object.assign(element.style, { position: 'fixed', right: '0', bottom: '0', width: '180px', textAlign: 'right' });
        const last = element.lastElementChild.firstChild;
        element.focus();
        getSelection().setBaseAndExtent(last, 0, last, last.length);
      });
      const control = page.locator('#typepilot-btn');
      await control.waitFor();
      await page.waitForFunction(() => {
        const rect = document.querySelector('#typepilot-btn')?.getBoundingClientRect();
        return rect && rect.right <= innerWidth && rect.bottom <= innerHeight;
      });
    });

    await run('landing page disclosures and screenshots fit desktop and mobile', async () => {
      try {
        for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
          await page.setViewportSize(viewport);
          await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
          assert.equal(await page.locator('.hero-api-note').isVisible(), true);
          assert.match(await page.locator('.hero-api-note').innerText(), /Paid Services/);
          const storeUrl = 'https://chromewebstore.google.com/detail/typepilot/ggbcehbgoodblpdpjgglbhfnkmjmhdcm';
          assert.equal(await page.getByRole('link', { name: 'Add to Chrome', exact: true }).getAttribute('href'), storeUrl);
          const install = page.getByRole('link', { name: 'Install from Chrome Web Store', exact: true });
          assert.equal(await install.getAttribute('href'), storeUrl);
          await install.scrollIntoViewIfNeeded();
          const bounds = await install.boundingBox();
          assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 1, 'Store button overflows viewport');
          const version = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent()).softwareVersion;
          assert.equal(await page.getByRole('link', { name: `Developer ZIP v${version}`, exact: true }).getAttribute('href'), `release/TypePilot-v${version}.zip`);
          const layout = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth }));
          assert.ok(layout.content <= layout.width + 1, `Horizontal overflow at ${viewport.width}px`);
          for (const picture of await page.locator('img[src*="screenshots/"]').all()) {
            await picture.scrollIntoViewIfNeeded();
            await picture.evaluate(element => element.decode());
            const shape = await picture.evaluate(element => {
              const style = getComputedStyle(element);
              return { width: parseFloat(style.width), height: parseFloat(style.height), natural: element.naturalWidth / element.naturalHeight, fit: style.objectFit };
            });
            assert.ok(shape.fit !== 'fill' || Math.abs(shape.width / shape.height - shape.natural) < 0.02, 'Stretched screenshot');
          }
        }
      } finally { await page.setViewportSize({ width: 1280, height: 800 }); }
    });

    if (failures) throw new Error(`${failures} browser test(s) failed`);
    if (process.env.TYPEPILOT_CAPTURE === '1') {
      const shots = path.join(root, 'store-assets/screenshots');
      await configure({ result: 'Please review the attached proposal and let me know if the timeline works for your team.' });
      await page.goto(`http://127.0.0.1:${server.address().port}/store-assets/demo-page.html`);
      await page.locator('#message-editor p').nth(1).evaluate(element => {
        const range = document.createRange(); range.selectNodeContents(element);
        element.parentElement.focus(); getSelection().removeAllRanges(); getSelection().addRange(range);
      });
      await page.locator('#typepilot-btn').waitFor();
      await page.screenshot({ animations: 'disabled', path: path.join(shots, '01-fix-control-1280x800.png') });
      await page.getByRole('button', { name: 'Open other TypePilot actions', exact: true }).click();
      await page.getByRole('menuitem', { name: 'Post for X Fit 280 characters with hashtags', exact: true }).waitFor();
      await page.screenshot({ animations: 'disabled', path: path.join(shots, '02-actions-menu-1280x800.png') });
      await page.keyboard.press('Escape'); await fix();
      await page.screenshot({ animations: 'disabled', path: path.join(shots, '03-result-1280x800.png') });
      const options = await context.newPage();
      await options.goto(`chrome-extension://${extensionId}/options.html`);
      await options.getByText('API key accepted by Google.', { exact: true }).waitFor();
      await options.screenshot({ animations: 'disabled', path: path.join(shots, '04-settings-1280x800.png') });
      await options.locator('#personalDictionary').fill('ExampleBrand\nProductCode-123\nTechnicalTerm');
      await options.evaluate(async () => {
        await chrome.runtime.sendMessage({ type: 'TYPEPILOT_SAVE_BACKUP', selectedText: 'teh project timeline', fullText: 'Please review teh project timeline.', action: 'fix' });
      });
      await options.locator('#recoveryBackup').waitFor({ state: 'visible' });
      await options.waitForFunction(() => !document.querySelector('#recoveryBackup').disabled);
      await options.locator('#dictionary-section').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await options.screenshot({ animations: 'disabled', path: path.join(shots, '05-personal-dictionary-1280x800.png') });
      await options.close();
      console.log('Updated five neutral product screenshots.');
    }
    console.log(`${passed} browser checks passed.`);
  } finally {
    try {
      if (context) await context.close();
    } finally {
      try {
        if (server.listening) await new Promise(resolve => server.close(resolve));
      } finally {
        if (fs.existsSync(profile) && fs.realpathSync(profile) === profile && path.dirname(profile) === tempRoot) {
          fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
        }
      }
    }
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
