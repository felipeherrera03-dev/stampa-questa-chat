// Prova cliccando nella pagina, senza finestre e senza rete. Uso: node smoke.cjs
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const {join} = require('node:path');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, channel: 'chromium'});
  try {
    const page = await browser.newPage({viewport: {width: 1200, height: 900}});
    const errors = [], external = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
    page.on('dialog', d => d.accept());
    await page.addInitScript(() => { window.printed = 0; window.print = () => { window.printed = document.querySelectorAll('#printOnly .msg').length; }; });
    await page.goto(pathToFileURL(join(__dirname, 'index.html')).href);
    const msgs = page.locator('#preview .msg'), print = page.locator('#print'), error = page.locator('#error');
    const txt = (name, body) => page.locator('#file').setInputFiles({name, mimeType: 'text/plain', buffer: Buffer.from(body, 'utf8')});

    assert(await print.isDisabled());
    await page.getByRole('button', {name: 'Prova esempio'}).click();
    const people = await msgs.count();
    assert(people >= 5);
    await page.locator('#system').check();
    assert.equal(await msgs.count(), people + 1, 'messaggi di sistema');
    await page.locator('#system').uncheck();
    await page.locator('#pics').setInputFiles({name: '00000004-PHOTO-2026-12-12.jpg', mimeType: 'image/png', buffer: PNG});
    assert.equal(await page.locator('#preview img').count(), 1, 'foto abbinata');
    await page.locator('#from').fill('2026-12-13');
    assert.equal(await msgs.count(), 2, 'filtro Dal');
    await page.locator('#to').fill('2026-12-01');
    assert.match(await error.textContent(), /successiva/);
    assert(await print.isDisabled());
    await page.locator('#from').fill(''); await page.locator('#to').fill('');
    await print.click();
    assert.equal(await page.evaluate(() => printed), people, 'stampa tutti i messaggi scelti');

    // Android, con accenti, riga non riconosciuta e HTML che deve restare testo.
    await txt('Gruppo.txt', 'intestazione strana\n13/12/26, 09:00 - Anna: città è <img src=x onerror=alert(1)>\nseconda riga\n14/12/26, 09:01 - Bo: ok');
    assert.equal(await msgs.count(), 2);
    assert.match(await msgs.first().innerText(), /città è <img src=x onerror=alert\(1\)>\s+seconda riga/);
    assert.equal(await page.locator('#preview img').count(), 0);
    await txt('vuoto.txt', 'niente da leggere');
    assert.match(await error.textContent(), /Nessun messaggio riconosciuto/);
    await txt('grande.txt', 'x'.repeat(8_000_001));
    assert.match(await error.textContent(), /8 MB/);

    // Chat lunga: 160 alla volta a schermo, limite in stampa.
    await txt('lunga.txt', Array.from({length: 2000}, (_, i) => `13/12/26, 09:00 - A: m${i}`).join('\n'));
    assert.equal(await msgs.count(), 160);
    await page.getByRole('button', {name: 'Mostra altri messaggi'}).click();
    assert.equal(await msgs.count(), 320);
    await print.click();
    assert.match(await error.textContent(), /troppo grande/);

    await page.getByRole('button', {name: 'Prova esempio'}).click();
    await page.evaluate(() => { window.print = () => {}; });
    await print.click();
    await page.emulateMedia({media: 'print'});
    assert((await page.pdf()).length > 5000, 'PDF generato');
    await page.emulateMedia({media: 'screen'});
    await page.setViewportSize({width: 390, height: 844});
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'niente scorrimento laterale su telefono');
    assert.deepEqual(errors, []); assert.deepEqual(external, []);
    console.log('OK: esempio, filtri, foto, accenti, errori, chat lunga, stampa PDF, telefono, zero rete.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
