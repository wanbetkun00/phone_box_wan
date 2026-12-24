const { test, expect } = require('@playwright/test');

for (const theme of ['rog', 'midnight']) {
  test('neon widget survives reload on ' + theme, async ({ page }) => {
    await page.goto('/panel/style.css');
    await page.evaluate(theme => {
      localStorage.setItem('pb-demo-config', JSON.stringify({
        display: { theme, idleReturnSec: 0 }, night: { enabled: false },
        pages: [{ id: 'hardware', title: 'Hardware', widgets: [{
          id: 'cpu', type: 'stat', x: 0, y: 0, w: 5, h: 3, options: { metric: 'cpu' },
          appearance: { style: 'neon', font: 'cyber' }
        }] }]
      }));
    }, theme);
    await page.goto('/panel/');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const widget = page.locator('.page.has-neon .w-stat');
    await expect(widget).toHaveAttribute('data-widget-surface', 'neon');
    await expect(widget).toHaveCSS('background-image', /linear-gradient/);
    expect(await page.evaluate(async () => (await document.fonts.load('600 14px "Chakra Petch"', 'Điện thoại')).length)).toBeGreaterThan(0);
    await page.locator('body').evaluate(body => body.classList.add('no-shadows'));
    await expect(widget).toHaveCSS('box-shadow', 'none');
  });
}

test('Settings saves the panel theme and neon surface and remembers a separate desktop scheme', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/settings/#general');
  const theme = page.locator('[data-bind="display.theme"]');
  await theme.selectOption('midnight');
  await theme.selectOption('rog');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'rog');
  const surface = page.locator('#appearanceSettings').getByRole('combobox', { name: 'Surface style', exact: true });
  await surface.selectOption('neon');
  await page.locator('#save').click();
  await expect(page.locator('#save')).toBeDisabled();
  await page.reload();
  await expect(theme).toHaveValue('rog');
  await expect(surface).toHaveValue('neon');
  for (const choice of ['dark', 'light', 'rog']) {
    await page.locator('#themeSel').selectOption(choice);
    await expect(page.locator('html')).toHaveAttribute('data-theme', choice);
  }
});

test('OLED night, E-Ink, safe graphics and explicit geometry take precedence', async ({ page }) => {
  await page.goto('/panel/style.css');
  await page.evaluate(() => localStorage.setItem('pb-demo-config', JSON.stringify({
    display: { theme: 'rog', widgetFill: 0 }, night: { enabled: false },
    pages: [{ id: 'p', title: 'P', widgets: [{ id: 's', type: 'stat', x: 0, y: 0, w: 5, h: 3,
      options: { metric: 'cpu' }, appearance: { style: 'neon', radius: 3, border: false, shadow: false } }] }]
  })));
  await page.goto('/panel/');
  const tile = page.locator('.w-stat');
  await expect(tile).toHaveCSS('border-top-left-radius', '3px');
  await expect(tile).toHaveCSS('border-top-width', '0px');
  await expect(tile).toHaveCSS('box-shadow', 'none');
  for (const mode of ['night', 'e-ink', 'safe-gfx']) {
    await page.evaluate(mode => {
      document.body.classList.add(mode);
      document.documentElement.classList.add(mode);
    }, mode);
    await expect(tile).toHaveCSS('box-shadow', 'none');
    await page.evaluate(mode => {
      document.body.classList.remove(mode);
      document.documentElement.classList.remove(mode);
    }, mode);
  }
});
