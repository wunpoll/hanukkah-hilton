// Requires Playwright with Chromium and WebKit installed and a running site.
const assert = require('node:assert/strict');
const { webkit, chromium } = require('playwright');
(async () => {
  for (const [name, engine] of Object.entries({ webkit, chromium })) {
    const browser = await engine.launch(name === 'chromium' && process.env.CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {});
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.addInitScript(() => {
        localStorage.setItem('hanukkah-music-enabled', 'off');
        window.AudioContext = window.webkitAudioContext = undefined;
      });
      await page.goto(`${process.env.TEST_ORIGIN || 'http://hanukkahhilton2026.local'}/en/#evening`);
      const label = page.locator('#evening p.lead .cursor-ink').first();
      await label.scrollIntoViewIfNeeded();
      const box = await label.boundingBox();
      const point = { x: box.x + 20, y: box.y + 10 };
      await page.mouse.move(point.x, point.y);
      await page.waitForFunction(() => document.querySelectorAll('.cursor-glow-active').length > 0);
      await label.evaluate(element => {
        const range = document.createRange();
        range.setStart(element.firstChild, 0);
        range.setEnd(element.firstChild, Math.min(20, element.firstChild.length));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      });
      await page.waitForFunction(() => document.querySelectorAll('.cursor-glow-active').length === 0);
      await page.mouse.move(point.x + 40, point.y + 4);
      await page.waitForTimeout(500);
      assert.equal(await page.locator('.cursor-glow-active').count(), 0, 'Pointer movement must not restore glow over selected text');
      const selected = await label.evaluate(element => ({
        text: window.getSelection().toString(),
        background: getComputedStyle(element).backgroundImage,
        color: getComputedStyle(element, '::selection').color,
        fill: getComputedStyle(element, '::selection').webkitTextFillColor
      }));
      assert.ok(selected.text.length > 0);
      assert.equal(selected.background, 'none');
      assert.equal(selected.fill, selected.color, 'Safari selection fill must follow the selection text color');
      await page.evaluate(() => window.getSelection().removeAllRanges());
      await page.mouse.move(point.x + 80, point.y + 8);
      await page.waitForFunction(() => document.querySelectorAll('.cursor-glow-active').length > 0);
      console.log(`${name}: selection clears glow, movement preserves selection styling, deselection restores hover`);
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
