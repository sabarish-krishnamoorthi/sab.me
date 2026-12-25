import { test, expect, type Page } from '@playwright/test';

const out = (page: Page, key: string) => page.locator(`[data-out="${key}"]`);

// Reported after launch: with a ₹1,500 raise and ₹50 extra travel the result said ₹200 more,
// but the paragraph underneath still described the ₹700 example.
test('the explanation under the commute result follows the reader’s figures', async ({ page }) => {
  await page.goto('/guides/raise-vs-commute#near=18000&far=19500&extra=50&days=26');
  await expect(out(page, 'verdict')).toHaveText('The farther job leaves ₹200 more each month.');
  await expect(out(page, 'change')).toHaveText(
    'If the extra travel is ₹25 a working day instead of ₹50, it comes to ₹650 over 26 days, and the ₹1,500 raise leaves ₹850 more each month.',
  );
  // Nothing after the calculator may still quote the example's ₹700.
  const after = await page.evaluate(() => {
    const calc = document.querySelector('.calc')!;
    let text = '';
    for (let el = calc.nextElementSibling; el; el = el.nextElementSibling) text += el.textContent;
    return text;
  });
  expect(after).not.toContain('₹700');
  expect(after).not.toContain('₹100');

  // Typed in rather than linked: the same, and the hours follow the working days.
  await page.goto('/guides/raise-vs-commute');
  await expect(out(page, 'change')).toContainText('the ₹2,000 raise leaves ₹700 more each month');
  await page.fill('#far', '19500');
  await page.fill('#extra', '50');
  await page.fill('#days', '20');
  await expect(out(page, 'verdict')).toHaveText('The farther job leaves ₹500 more each month.');
  await expect(out(page, 'change')).toHaveText(
    'If the extra travel is ₹25 a working day instead of ₹50, it comes to ₹500 over 20 days, and the ₹1,500 raise leaves ₹1,000 more each month.',
  );
  await expect(out(page, 'time')).toContainText('about 30 hours a month over 20 days');

  // While a figure is wrong, sentences about the figures are withdrawn, not left stale.
  await page.fill('#days', '0');
  await expect(out(page, 'change')).toBeHidden();
  await expect(out(page, 'time')).toBeHidden();
  await expect(out(page, 'break-even')).toBeHidden();
  await page.fill('#days', '26');
  await expect(out(page, 'change')).toBeVisible();
});

test('the same holds in Tamil', async ({ page }) => {
  await page.goto('/ta/guides/raise-vs-commute#near=18000&far=19500&extra=50&days=26');
  await expect(out(page, 'verdict')).toHaveText('தொலைவில் உள்ள வேலையில் மாதம் ₹200 கூடுதலாக மிஞ்சும்.');
  await expect(out(page, 'change')).toHaveText(
    'கூடுதல் பயணச் செலவு ஒரு வேலை நாளுக்கு ₹50-க்குப் பதிலாக ₹25 என்றால், 26 நாட்களுக்கு அது ₹650 ஆகும்; ₹1,500 கூடுதல் சம்பளத்தில் மாதம் ₹850 கூடுதலாக மிஞ்சும்.',
  );
  await expect(page.locator('main')).not.toContainText('₹700');
});

test('the explanation under the move-in result follows the reader’s figures', async ({ page }) => {
  await page.goto('/tools/move-in-costs');
  await expect(out(page, 'change')).toHaveText(
    'If Flat B’s deposit months were 3 instead of 6, the gap would fall from ₹88,000 to ₹22,000.',
  );
  await page.fill('#rent-a', '30000');
  await page.fill('#months-a', '10');
  await expect(out(page, 'verdict')).toHaveText('Flat A needs ₹1,76,000 more upfront than Flat B.');
  await expect(out(page, 'change')).toHaveText(
    'If Flat A’s deposit months were 5 instead of 10, the gap would fall from ₹1,76,000 to ₹26,000.',
  );
  const after = await page.evaluate(() => {
    const calc = document.querySelector('.calc')!;
    let text = '';
    for (let el = calc.nextElementSibling; el; el = el.nextElementSibling) text += el.textContent;
    return text;
  });
  expect(after).not.toContain('₹88,000');
});

test.describe('five-day against six-day week', () => {
  test('opens with the worked example and shows its arithmetic', async ({ page }) => {
    await page.goto('/tools/five-or-six-day-week');
    await expect(page.locator('h1')).toHaveText('Is a six-day week worth ₹3,000 more a month?');
    await expect(page.getByRole('group', { name: 'Job A' })).toBeVisible();
    await expect(page.getByLabel('Take-home pay (₹ a month)')).toHaveCount(2);
    await expect(page.getByLabel('Working days a week')).toHaveCount(2);
    await expect(out(page, 'tag')).toHaveText('Example');
    await expect(out(page, 'a-days')).toHaveText('5 × 52 ÷ 12 = 21.7');
    await expect(out(page, 'a-perday')).toHaveText('₹25,000 ÷ 21.7 = ₹1,154');
    await expect(out(page, 'b-perday')).toHaveText('₹28,000 ÷ 26 = ₹1,077');
    await expect(out(page, 'verdict')).toHaveText(
      'For each working day, Job A pays ₹77 more than Job B.',
    );
    await expect(out(page, 'extra')).toHaveText(
      'Job B’s extra 4.3 days a month bring in ₹3,000 more: ₹692 for each extra day.',
    );
    await expect(out(page, 'change')).toHaveText(
      'At ₹30,000 a month, Job B would pay the same for each working day as Job A.',
    );
    const main = page.locator('main');
    await expect(main).toContainText('working days a week × 52 weeks ÷ 12 months');
    await expect(main).toContainText('What this leaves out');
    await expect(main).toContainText('Only you can say what that day is worth.');
  });

  test('follows the reader’s figures, including alternate Saturdays and bad entries', async ({
    page,
  }) => {
    await page.goto('/tools/five-or-six-day-week');
    await page.fill('#pay-b', '30000');
    await expect(out(page, 'verdict')).toHaveText('Both jobs pay the same for each working day.');
    await expect(out(page, 'change')).toBeHidden();
    await expect(out(page, 'tag')).toHaveText('Your figures');

    await page.fill('#pay-b', '28000');
    await page.fill('#days-b', '5.5');
    await expect(out(page, 'b-days')).toHaveText('5.5 × 52 ÷ 12 = 23.8');
    await expect(out(page, 'b-perday')).toHaveText('₹28,000 ÷ 23.8 = ₹1,175');
    await expect(out(page, 'verdict')).toHaveText(
      'For each working day, Job B pays ₹21 more than Job A.',
    );

    await page.fill('#days-b', '8');
    await expect(page.locator('#days-b-error')).toContainText('1 to 7');
    await expect(out(page, 'verdict')).toHaveText(
      'Correct the figures marked above to see the answer.',
    );
    await expect(out(page, 'extra')).toBeHidden();
  });

  test('Tamil version, with the figures carried across the language switch', async ({ page }) => {
    await page.goto('/tools/five-or-six-day-week');
    await page.fill('#pay-a', '26000');
    await page.locator('[data-lang-switch]').click();
    await expect(page).toHaveURL(/\/ta\/tools\/five-or-six-day-week#pay-a=26000/);
    await expect(page.locator('#pay-a')).toHaveValue('26000');
    await expect(out(page, 'a-perday')).toHaveText('₹26,000 ÷ 21.7 = ₹1,200');
    await expect(out(page, 'verdict')).toHaveText(
      'ஒவ்வொரு வேலை நாளுக்கும் வேலை B-ஐ விட வேலை A ₹123 கூடுதலாகத் தருகிறது.',
    );
  });
});

test('Free tools lists every tool, newest first, and the guide', async ({ page }) => {
  await page.goto('/tools');
  await expect(page.locator('h1')).toHaveText('Free tools');
  const tools = page.locator('#tools-list a');
  await expect(tools).toHaveCount(3);
  await expect(tools.nth(0)).toHaveAttribute('href', '/tools/five-or-six-day-week');
  await expect(tools.nth(0)).toContainText('New');
  await expect(tools.nth(1)).toHaveAttribute('href', '/guides/raise-vs-commute');
  await expect(tools.nth(2)).toHaveAttribute('href', '/tools/move-in-costs');
  await expect(page.locator('#guides-list a')).toHaveAttribute(
    'href',
    '/guides/family-shop-experience',
  );
  for (const link of await page.locator('#tools-list a, #guides-list a').all())
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await tools.nth(0).click();
  await expect(page).toHaveURL(/\/tools\/five-or-six-day-week$/);
});

for (const [path, title] of [
  ['/tools/move-in-costs', 'Compare move-in costs'],
  ['/guides/raise-vs-commute', 'Is a ₹2,000 raise worth a longer commute?'],
  ['/tools/five-or-six-day-week', 'Is a six-day week worth ₹3,000 more a month?'],
  ['/guides/family-shop-experience', 'Does helping at the family shop count as experience?'],
] as const) {
  test(`${path} ends with an invitation to discuss that problem on X`, async ({ page }) => {
    await page.goto(`${path}#rent-a=31750&near=31750&pay-a=31750`);
    const link = page.locator('.discuss a.action');
    await expect(link).toHaveText('Discuss this on X');
    const url = new URL((await link.getAttribute('href'))!);
    expect(url.origin + url.pathname).toBe('https://x.com/intent/post');
    // Addressed to the profile, naming this guide and its address; never the reader's figures.
    expect(url.searchParams.get('text')).toBe(
      `@WithSabarish About “${title}” https://sab.me${path} — `,
    );
    expect(url.href).not.toContain('31750');
    await expect(page.locator('.discuss a[href="/ask"]')).toBeVisible();
  });
}

test('the Tamil invitation is in Tamil and points at the Tamil page', async ({ page }) => {
  await page.goto('/ta/guides/raise-vs-commute');
  const link = page.locator('.discuss a.action');
  await expect(link).toHaveText('X-இல் இதைப் பற்றிப் பேசுங்கள்');
  const text = new URL((await link.getAttribute('href'))!).searchParams.get('text')!;
  expect(text).toContain('https://sab.me/ta/guides/raise-vs-commute');
  expect(text).toContain('பயனுள்ளதா?');
});

test.describe('suggest a problem', () => {
  test('puts the reader’s words into a post for X, and sends nothing to this site', async ({
    page,
  }) => {
    await page.goto('/ask');
    await page.waitForLoadState('networkidle');
    const link = page.locator('[data-ask-link]');
    const text = async () => new URL((await link.getAttribute('href'))!).searchParams.get('text');
    expect(await text()).toBe('@WithSabarish ');

    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    const box = page.getByLabel('Your problem, in a sentence or two');
    await box.fill('Two jobs pay the same,\n  but one gives a free bus.   How do I compare them?');
    expect(await text()).toBe(
      '@WithSabarish Two jobs pay the same, but one gives a free bus. How do I compare them?',
    );
    await expect(box).toHaveAttribute('maxlength', '250');
    await expect(box).toHaveAccessibleDescription(/Leave out names, phone numbers/);
    await page.waitForTimeout(300);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => [localStorage.length, document.cookie])).toEqual([0, '']);
    expect(page.url()).toMatch(/\/ask$/);
    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.locator('main')).toContainText('You need an X account.');
  });

  test('without JavaScript the link still opens a post addressed to the profile', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/ta/ask');
    await expect(page.locator('h1')).toHaveText('உங்கள் கேள்வியைச் சொல்லுங்கள்');
    await expect(page.locator('[data-ask-link]')).toHaveAttribute(
      'href',
      'https://x.com/intent/post?text=%40WithSabarish%20',
    );
    await context.close();
  });

  test('is reachable from the footer and from About', async ({ page }) => {
    await page.goto('/about');
    await page.locator('main a[href="/ask"]').click();
    await expect(page).toHaveURL(/\/ask$/);
    await page.goto('/ta');
    await page.locator('footer a[href="/ta/ask"]').click();
    await expect(page).toHaveURL(/\/ta\/ask$/);
  });
});
