import { test, expect } from '@playwright/test';
import { PAGES } from './pages';

test('menu opens from the keyboard, reports its state, closes on Escape and restores focus', async ({
  page,
}) => {
  await page.goto('/');
  const menu = page.locator('details.menu');
  const control = menu.locator('summary');
  await expect(control).toHaveAccessibleName('Menu');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(menu.getByRole('link', { name: 'Money' })).toBeHidden();

  await control.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('open', '');
  const links = menu.locator('ul a');
  await expect(links).toHaveText(['Money', 'Careers', 'Free tools', 'About']);
  await expect(links.nth(0)).toHaveAttribute('href', '/#money');
  await expect(links.nth(1)).toHaveAttribute('href', '/#careers');
  await expect(links.nth(2)).toHaveAttribute('href', '/tools');
  await expect(links.nth(3)).toHaveAttribute('href', '/about');
  await expect(menu.getByRole('link', { name: '@WithSabarish' })).toHaveAttribute(
    'href',
    'https://x.com/WithSabarish',
  );

  // Tab reaches the links in order.
  await page.keyboard.press('Tab');
  await expect(links.nth(0)).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(control).toBeFocused();

  // Space works too, and a same-page link closes the menu and goes to its section.
  await page.keyboard.press('Space');
  await expect(menu).toHaveAttribute('open', '');
  await links.nth(1).click();
  await expect(menu).not.toHaveAttribute('open', '');
  await expect(page).toHaveURL(/#careers$/);
  await expect(page.locator('#careers')).toBeInViewport();
});

test('menu and footer have only real destinations, and nothing from the retired site', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await page.locator('details.menu summary').click();
  const footer = page.locator('footer a');
  await expect(footer).toHaveText(['About', 'Free tools', 'Suggest a problem', '@WithSabarish']);
  await expect(footer.nth(1)).toHaveAttribute('href', '/tools');
  await expect(footer.nth(2)).toHaveAttribute('href', '/ask');
  const hrefs = await page
    .locator('a[href]')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  for (const href of new Set(hrefs)) {
    expect(href).not.toMatch(
      /^\/(ta\/)?(resume|experience|case-studies|engineering|contact)\b|mailto:|linkedin/i,
    );
    if (href.startsWith('/')) expect((await request.get(href)).status(), href).toBe(200);
  }
});

test('language switch opens the same page in the other language, and back', async ({ page }) => {
  for (const [english, tamil] of PAGES) {
    await page.goto(english);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const toTamil = page.locator('[data-lang-switch]');
    await expect(toTamil).toHaveText('தமிழ்');
    await expect(toTamil).toHaveAttribute('lang', 'ta');
    await toTamil.click();
    await expect(page).toHaveURL(new RegExp(`${tamil}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'ta');

    const toEnglish = page.locator('[data-lang-switch]');
    await expect(toEnglish).toHaveText('English');
    await toEnglish.click();
    await expect(page).toHaveURL(new RegExp(`${english === '/' ? '/' : english}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  }
});

test('Tamil homepage carries the approved Tamil copy and Tamil navigation', async ({ page }) => {
  await page.goto('/ta');
  await expect(page.locator('.intro .label')).toHaveText('பணமும் வேலையும்');
  await expect(page.locator('h1 span')).toHaveText([
    'வேலை வாய்ப்புகள்.',
    'குடும்பச் செலவுகள்.',
    'கணக்குப் போட்டுப் பார்ப்போம்.',
  ]);
  await expect(page.locator('.lede')).toHaveText('இந்தியக் குடும்பங்களுக்கான இலவச வழிகாட்டிகள்.');
  await expect(page.locator('#money .category')).toHaveText('வாடகை வீடு');
  await expect(page.locator('#money h2')).toHaveText(
    'ஒரே வாடகை. குடியேறும்போது ஏன் ₹88,000 கூடுதலாகத் தேவை?',
  );
  await expect(page.locator('.action')).toHaveText('குடியேறத் தேவையான தொகையை ஒப்பிடுங்கள்');
  await expect(page.locator('.action')).toHaveAttribute('href', '/ta/tools/move-in-costs');
  await expect(page.locator('#careers h2')).toHaveText('சபரிஷின் மற்ற பதிவுகள்');
  await expect(page.locator('#careers .stories a')).toHaveCount(2);

  await expect(page.locator('details.menu summary')).toHaveAccessibleName('மெனு');
  await page.locator('details.menu summary').click();
  await expect(page.locator('details.menu ul a')).toHaveText([
    'பணம்',
    'வேலை',
    'இலவசக் கருவிகள்',
    'சபரிஷ் பற்றி',
  ]);
  // One language per view: apart from the wordmark, the switch and the X handle, no English words.
  const stray = await page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[lang="en"], script, style').forEach((el) => el.remove());
    return (clone.textContent ?? '').match(/[A-Za-z]{3,}/g) ?? [];
  });
  expect(stray).toEqual([]);

  const font = await page.locator('h1').evaluate((el) => getComputedStyle(el).letterSpacing);
  expect(font).toBe('normal');
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.fonts.check('800 20px "Noto Serif Tamil Variable"', 'வேலை')),
  ).toBe(true);
});

test('a section anchor is kept across the language switch', async ({ page }) => {
  await page.goto('/#careers');
  await expect(page.locator('[data-lang-switch]')).toHaveAttribute('href', '/ta#careers');
});
