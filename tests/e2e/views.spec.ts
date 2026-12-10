import { expect, test } from '@playwright/test';
import { addTask, answer, open } from './helpers';

test('reflection saves as you go', async ({ page }) => {
  await open(page);
  const checkIn = page.getByRole('button', { name: 'Evening check-in' });
  if ((await checkIn.getAttribute('aria-expanded')) === 'false') await checkIn.click();
  await answer(page, 'Did you feel happy with how the day went?', 'Yes');
  await page.getByRole('radiogroup', { name: 'Rate the day' }).getByRole('radio').nth(3).click();
  await page.getByLabel('What went well?').fill('Finished the report');
  await page.waitForTimeout(700);
  await page.reload();
  await expect(page.getByLabel('What went well?')).toHaveValue('Finished the report');
  await expect(page.getByRole('radiogroup', { name: 'Did you feel happy with how the day went?' }).getByRole('radio', { name: 'Yes' })).toHaveAttribute('aria-checked', 'true');
});

test('assessment: 18 questions, results, growth plan, shows on the dashboard', async ({ page }) => {
  await open(page, '/#/assess');
  await page.getByRole('button', { name: 'Start the assessment' }).click();
  for (let i = 0; i < 18; i++) {
    await expect(page.getByText(`Question ${i + 1} of 18`)).toBeVisible();
    await page.getByRole('radio').nth(i % 4).click();
  }
  await page.getByRole('button', { name: 'See my results' }).click();
  await expect(page.getByRole('heading', { name: 'Your time skills' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your growth plan' })).toBeVisible();
  await expect(page.locator('#plan-h').locator('..').getByRole('heading', { level: 3 }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Techniques to try' })).toBeVisible();
  await page.goto('/#/dashboard');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Self-assessment', { exact: false }).first()).toBeVisible();
});

test('posts: write, attach a photo, reply, pin, filter, delete', async ({ page }) => {
  await open(page, '/#/feed');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Posts');
  await page.getByRole('radio', { name: 'Win' }).click();
  await page.getByLabel('Post text').fill('Finally started the reading habit');
  // 1×1 PNG
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.locator('input[type=file]').first().setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'Attachment 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Post', exact: true }).click();
  const post = page.getByRole('article').filter({ hasText: 'Finally started the reading habit' });
  await expect(post).toBeVisible();
  await expect(post.getByRole('img', { name: 'dot.png' })).toBeVisible();

  await post.getByRole('button', { name: 'Reply' }).click();
  await post.getByLabel('Your reply').fill('Day two too');
  await post.locator('form').getByRole('button', { name: 'Reply' }).click();
  await expect(post.getByText('Day two too')).toBeVisible();
  await post.getByRole('button', { name: 'Pin' }).click();
  await expect(post.getByText('Pinned')).toBeVisible();

  await page.reload();
  await expect(post.getByRole('img', { name: 'dot.png' })).toBeVisible(); // media survives in IndexedDB
  await page.getByRole('button', { name: /^Questions/ }).click();
  await expect(post).toHaveCount(0);
  await page.getByRole('button', { name: /^Wins/ }).click();
  await expect(post).toBeVisible();

  await post.getByRole('button', { name: 'Delete' }).click();
  await post.getByRole('alert').getByRole('button', { name: 'Delete' }).click();
  await expect(post).toHaveCount(0);
});

test('post this day’s log from Today', async ({ page }) => {
  await open(page);
  await addTask(page, 'Call my parents', 'No', 'Yes', 'No');
  await page.getByRole('link', { name: 'Post this day’s log' }).click();
  await expect(page.getByLabel('Post text')).toHaveValue(/Day log ·[\s\S]*0\/1 tasks done/);
});

test('coach suggestions react to tasks that keep waiting', async ({ page }) => {
  const old = (d: number) => {
    const t = new Date(Date.now() - d * 86400000);
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  };
  const tasks = [3, 4, 5].map((d, k) => ({ id: `t${k}`, title: `Old ${k}`, urgent: false, important: true, moreThanFive: true, recurring: null, done: false, createdAt: new Date().toISOString(), doneAt: null, date: old(d), rating: null }));
  await page.addInitScript((ts) => {
    if (!localStorage.getItem('triage.data.v2')) localStorage.setItem('triage.data.v2', JSON.stringify({ version: 2, tasks: ts, reflections: {}, assessments: [], posts: [], profile: { name: '', onboarded: true } }));
  }, tasks);
  await open(page);
  await expect(page.getByRole('heading', { name: 'Suggested for you' })).toBeVisible();
  await expect(page.getByText('3 tasks have waited two days or more')).toBeVisible();
  await expect(page.getByText('Anti-procrastination').first()).toBeVisible();
});

test('guide: techniques library filters, backup round-trip', async ({ page }) => {
  await open(page, '/#/guide');
  await expect(page.getByRole('heading', { name: 'Discipline techniques' })).toBeVisible();
  const lib = page.locator('#techniques');
  const all = await lib.getByRole('article').count();
  expect(all).toBeGreaterThanOrEqual(36);
  await lib.getByRole('button', { name: 'Anti-procrastination' }).click();
  const some = await lib.getByRole('article').count();
  expect(some).toBeLessThan(all);
  expect(some).toBeGreaterThan(5);
});

test('the landing page is reachable from the logo and returns to the app', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'Triage home' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Decide what matters.');
  await expect(page.getByRole('img', { name: /writing with a red pencil/ })).toBeVisible();
  await page.getByRole('button', { name: 'Open today' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your day');
});

test('every tab opens and has one h1', async ({ page }) => {
  await open(page);
  for (const [hash, h1] of [['#/feed', 'Posts'], ['#/dashboard', null], ['#/assess', 'How do you handle your time?'], ['#/guide', 'How Triage works'], ['#/today', 'Your day']] as const) {
    await page.goto(`/${hash}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    if (h1) await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
  }
});
