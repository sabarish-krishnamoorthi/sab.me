import { test, expect, type Page } from '@playwright/test';

const out = (page: Page, key: string) => page.locator(`[data-out="${key}"]`);

test.describe('compare move-in costs', () => {
  test('shows the worked example immediately, labelled as an example', async ({ page }) => {
    await page.goto('/tools/move-in-costs');
    await expect(page.locator('h1')).toHaveText('Compare move-in costs');
    await expect(page.getByLabel('Monthly rent (₹)')).toHaveCount(2);
    await expect(page.getByLabel('Deposit (months of rent)')).toHaveCount(2);
    await expect(page.getByRole('group', { name: 'Flat A' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Flat B' })).toBeVisible();

    await expect(out(page, 'tag')).toHaveText('Example');
    await expect(out(page, 'a-deposit')).toHaveText('₹22,000 × 2 = ₹44,000');
    await expect(out(page, 'a-first')).toHaveText('₹22,000');
    await expect(out(page, 'a-cash')).toHaveText('₹44,000 + ₹22,000 = ₹66,000');
    await expect(out(page, 'b-deposit')).toHaveText('₹22,000 × 6 = ₹1,32,000');
    await expect(out(page, 'b-cash')).toHaveText('₹1,32,000 + ₹22,000 = ₹1,54,000');
    await expect(out(page, 'verdict')).toHaveText('Flat B needs ₹88,000 more upfront than Flat A.');

    await expect(page.locator('main')).toContainText(
      'Moving charges and brokerage are not included.',
    );
    await expect(page.locator('main')).toContainText('cash tied up');
    await expect(page.locator('main')).toContainText('counted once for each flat');
    await expect(page.locator('main')).toContainText('What could change the answer');
  });

  test('the example is in the HTML itself, so it shows without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/tools/move-in-costs');
    await expect(out(page, 'verdict')).toHaveText('Flat B needs ₹88,000 more upfront than Flat A.');
    await expect(out(page, 'b-cash')).toHaveText('₹1,32,000 + ₹22,000 = ₹1,54,000');
    await context.close();
  });

  test('flats are independent; equal, reversed and zero-deposit cases', async ({ page }) => {
    await page.goto('/tools/move-in-costs');

    await page.fill('#months-b', '2');
    await expect(out(page, 'verdict')).toHaveText(
      'Both flats need the same amount upfront: ₹66,000.',
    );
    await expect(out(page, 'tag')).toHaveText('Your figures');

    await page.fill('#months-a', '6');
    await expect(out(page, 'verdict')).toHaveText('Flat A needs ₹88,000 more upfront than Flat B.');
    await expect(out(page, 'a-cash')).toHaveText('₹1,32,000 + ₹22,000 = ₹1,54,000');
    await expect(out(page, 'b-cash')).toHaveText('₹44,000 + ₹22,000 = ₹66,000');

    await page.fill('#months-a', '0');
    await expect(out(page, 'a-deposit')).toHaveText('₹22,000 × 0 = ₹0');
    await expect(out(page, 'a-cash')).toHaveText('₹0 + ₹22,000 = ₹22,000');
    await expect(out(page, 'verdict')).toHaveText('Flat B needs ₹44,000 more upfront than Flat A.');

    // Changing only flat A's rent leaves flat B's figures alone.
    await page.fill('#rent-a', '1,50,000');
    await page.fill('#months-a', '10');
    await expect(out(page, 'a-cash')).toHaveText('₹15,00,000 + ₹1,50,000 = ₹16,50,000');
    await expect(out(page, 'b-cash')).toHaveText('₹44,000 + ₹22,000 = ₹66,000');
    await expect(out(page, 'verdict')).toHaveText(
      'Flat A needs ₹15,84,000 more upfront than Flat B.',
    );
  });

  test('invalid entries are explained and never produce a figure', async ({ page }) => {
    await page.goto('/tools/move-in-costs');
    const rent = page.locator('#rent-a');
    for (const bad of ['abc', '-5', '0', '22000.5', '99999999999']) {
      await rent.fill(bad);
      await expect(rent).toHaveAttribute('aria-invalid', 'true');
      await expect(page.locator('#rent-a-error')).toBeVisible();
      await expect(page.locator('#rent-a-error')).toContainText('₹1 to ₹1,00,00,000');
      await expect(out(page, 'verdict')).toHaveText(
        'Correct the figures marked above to see the comparison.',
      );
      await expect(out(page, 'a-cash')).toHaveText('—');
    }
    await expect(rent).toHaveAccessibleDescription(/Enter an amount/);

    await page.fill('#months-b', '40');
    await expect(page.locator('#months-b-error')).toContainText('0 to 36');

    // Clearing a field mid-edit does not shout until the reader leaves it.
    await rent.fill('22000');
    await page.fill('#months-b', '6');
    await expect(out(page, 'verdict')).toHaveText('Flat B needs ₹88,000 more upfront than Flat A.');
    await rent.fill('');
    await expect(page.locator('#rent-a-error')).toBeHidden();
    await rent.blur();
    await expect(page.locator('#rent-a-error')).toBeVisible();
  });

  test('figures stay on the device: no request carries them, nothing is stored', async ({
    page,
  }) => {
    await page.goto('/tools/move-in-costs');
    await page.waitForLoadState('networkidle');
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.fill('#rent-a', '31750');
    await page.fill('#months-a', '3');
    await expect(out(page, 'a-cash')).toHaveText('₹95,250 + ₹31,750 = ₹1,27,000');
    await page.waitForTimeout(300);
    expect(requests).toEqual([]);
    const stored = await page.evaluate(() => [
      localStorage.length,
      sessionStorage.length,
      document.cookie,
    ]);
    expect(stored).toEqual([0, 0, '']);
    // They ride in the fragment only, which browsers never send to a server.
    const url = new URL(page.url());
    expect(url.search).toBe('');
    expect(url.hash).toBe('#rent-a=31750&months-a=3&rent-b=22000&months-b=6');
  });

  test('the same figures carry into Tamil, and a shared link reopens them', async ({ page }) => {
    await page.goto('/tools/move-in-costs');
    await page.fill('#rent-a', '18000');
    await page.fill('#months-b', '10');
    await page.locator('[data-lang-switch]').click();
    await expect(page).toHaveURL(/\/ta\/tools\/move-in-costs#rent-a=18000/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
    await expect(page.locator('#rent-a')).toHaveValue('18000');
    await expect(page.locator('#months-b')).toHaveValue('10');
    await expect(out(page, 'a-cash')).toHaveText('₹36,000 + ₹18,000 = ₹54,000');
    await expect(out(page, 'verdict')).toHaveText(
      'வீடு A-ஐ விட வீடு B-க்கு ₹1,88,000 கூடுதலாகத் தேவை.',
    );
    await expect(out(page, 'tag')).toHaveText('உங்கள் எண்கள்');

    // Tamil labels and errors.
    await expect(page.getByLabel('மாத வாடகை (₹)')).toHaveCount(2);
    await page.fill('#rent-b', 'x');
    await expect(page.locator('#rent-b-error')).toContainText('எண்களில் மட்டும்');

    // A link with nonsense in it falls back to the example for that field.
    await page.goto('/tools/move-in-costs#rent-a=hello&months-a=3');
    await page.reload();
    await expect(page.locator('#rent-a')).toHaveValue('22000');
    await expect(page.locator('#months-a')).toHaveValue('3');
  });
});

test.describe('raise against a longer commute', () => {
  test('explains the example in words and shows the arithmetic', async ({ page }) => {
    await page.goto('/guides/raise-vs-commute');
    await expect(page.locator('h1')).toHaveText('Is a ₹2,000 raise worth a longer commute?');
    const main = page.locator('main');
    await expect(main).toContainText('the extra travel comes to ₹2,600');
    await expect(main).toContainText(
      'leaves ₹600 less each month, if all your other costs stay the same',
    );
    await expect(main).toContainText('₹50 a working day instead of ₹100');
    await expect(main).toContainText('the ₹2,000 raise leaves ₹700 more each month');
    await expect(main).toContainText('Time.');
    await expect(main).toContainText('Career.');
    await expect(page.locator('.byline')).toHaveText('By Sabarish · Example figures');

    await expect(out(page, 'raise')).toHaveText('₹20,000 − ₹18,000 = ₹2,000');
    await expect(out(page, 'travel')).toHaveText('₹100 × 26 = ₹2,600');
    await expect(out(page, 'left')).toHaveText('₹2,000 − ₹2,600 = −₹600');
    await expect(out(page, 'verdict')).toHaveText('The farther job leaves ₹600 less each month.');
    await expect(out(page, 'break-even')).toContainText('about ₹77 a working day');
  });

  test('readers can test the advice with their own numbers', async ({ page }) => {
    await page.goto('/guides/raise-vs-commute');
    await page.fill('#extra', '50');
    await expect(out(page, 'travel')).toHaveText('₹50 × 26 = ₹1,300');
    await expect(out(page, 'verdict')).toHaveText('The farther job leaves ₹700 more each month.');

    await page.fill('#extra', '100');
    await page.fill('#days', '20');
    await expect(out(page, 'verdict')).toHaveText('Both jobs leave the same amount each month.');

    await page.fill('#far', '17000');
    await expect(out(page, 'verdict')).toHaveText('The farther job leaves ₹3,000 less each month.');
    await expect(out(page, 'break-even')).toBeHidden();

    await page.fill('#days', '0');
    await expect(page.locator('#days-error')).toBeVisible();
    await expect(out(page, 'verdict')).toHaveText(
      'Correct the figures marked above to see the answer.',
    );
  });

  test('Tamil version works the same sum', async ({ page }) => {
    await page.goto('/ta/guides/raise-vs-commute');
    await expect(out(page, 'left')).toHaveText('₹2,000 − ₹2,600 = −₹600');
    await expect(out(page, 'verdict')).toHaveText('தொலைவில் உள்ள வேலையில் மாதம் ₹600 குறைவாக மிஞ்சும்.');
    await page.fill('#extra', '50');
    await expect(out(page, 'verdict')).toHaveText('தொலைவில் உள்ள வேலையில் மாதம் ₹700 கூடுதலாக மிஞ்சும்.');
  });
});

test('family-shop guide gives the honest sample line and one interview prompt', async ({
  page,
}) => {
  await page.goto('/guides/family-shop-experience');
  await expect(page.locator('h1')).toHaveText(
    'Does helping at the family shop count as experience?',
  );
  const quotes = page.locator('blockquote');
  await expect(quotes).toHaveCount(2);
  await expect(quotes.nth(0)).toHaveText(
    'Matched UPI payments with bills and flagged missing entries.',
  );
  await expect(quotes.nth(1)).toContainText('did not match a bill. How did you trace it?');
  await expect(page.locator('main')).toContainText('Do not add a job title, a company or a result');
});

test('About gives the short introduction and a way to try the comparison', async ({ page }) => {
  await page.goto('/about');
  await expect(page.locator('main')).toContainText(
    'I’m Sabarish. If a job pays ₹2,000 more a month, my first question is how much of that goes towards getting to work and back. I write free guides in English and Tamil so families in India can work through decisions like this using their own numbers.',
  );
  await expect(page.locator('main img')).toHaveCount(0);
  await page.locator('main .action').click();
  await expect(page).toHaveURL(/\/tools\/move-in-costs$/);
});
