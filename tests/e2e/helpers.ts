import { expect, type Page } from '@playwright/test';

type YN = 'Yes' | 'No';
export async function answer(page: Page, question: string, value: YN) {
  await page.getByRole('radiogroup', { name: question }).getByRole('radio', { name: value }).click();
}

export async function addTask(page: Page, title: string, u: YN, i: YN, l: YN, recurring?: YN) {
  await page.getByLabel('Task', { exact: true }).fill(title);
  await answer(page, 'Is it urgent?', u);
  await answer(page, 'Is it important to you?', i);
  await answer(page, 'Will it take more than 5 minutes?', l);
  if (recurring) await answer(page, 'Does this happen regularly?', recurring);
  await page.getByRole('button', { name: 'Add to list' }).click();
}

export function bucket(page: Page, title: string) {
  return page.getByRole('region', { name: title, exact: true });
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  expect(sw, `page is ${sw}px wide in a ${iw}px viewport`).toBeLessThanOrEqual(iw);
}

/**
 * Open the app as a returning user (skips the welcome screen) with reduced motion, so the splash is short.
 * The seed is only written when this browser has no Triage data yet, so reloads keep what a test saved.
 */
export async function open(page: Page, path = '/', { onboarded = true } = {}) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  if (onboarded)
    await page.addInitScript(() => {
      if (!localStorage.getItem('triage.data.v2') && !localStorage.getItem('triage.tasks.v1'))
        localStorage.setItem('triage.data.v2', JSON.stringify({ version: 2, tasks: [], reflections: {}, assessments: [], posts: [], profile: { name: '', onboarded: true } }));
    });
  await page.goto(path);
  await expect(page.getByRole('status', { name: 'Loading Triage' })).toHaveCount(0);
}
