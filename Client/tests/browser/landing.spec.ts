import { expect, test } from '@playwright/test';

test('landing sections fit the viewport and render', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('A more personal approach');
  for (const id of ['welcome', 'services', 'care', 'specialists', 'articles', 'appointment']) {
    await expect(page.locator('#' + id)).toBeAttached();
  }
  await expect(page.getByRole('contentinfo')).toBeVisible();
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
});

test('navigation, video and care selections work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'How we care' }).click();
  await page.getByRole('button', { name: 'Select day 21' }).click();
  await expect(page.getByRole('button', { name: 'Select day 21' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Play clinic introduction video' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close video' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('appointment submission and footer subscription', async ({ page }) => {
  await page.route('**/api/leads', route => route.fulfill({ status: 201, json: { leadId: '1', message: 'Saved' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Book an Appointment' }).first().click();
  await page.getByRole('button', { name: 'Request an Appointment' }).click();
  await expect(page.getByText('Enter your full name.')).toBeVisible();
  await page.getByRole('textbox', { name: 'Full name' }).fill('Nadia Ali');
  await page.getByRole('textbox', { name: 'Phone number' }).fill('0501234567');
  await page.getByRole('combobox', { name: 'What are you looking for?' }).click();
  await page.getByRole('option', { name: 'Women’s Health' }).click();
  await page.getByRole('combobox', { name: 'Preferred location' }).click();
  await page.getByRole('option', { name: 'Jumeirah' }).click();
  await page.locator('#appointment-email').fill('nadia@example.com');
  await page.getByRole('checkbox', { name: /i consent/i }).check();
  await page.getByRole('button', { name: 'Request an Appointment' }).click();
  await expect(page.getByText(/Appointment request sent/)).toBeVisible();
  await page.locator('#newsletter-email').fill('nadia@example.com');
  await page.getByRole('button', { name: 'Subscribe to JAC updates' }).click();
  await expect(page.getByText(/you’re subscribed/i)).toBeVisible();
});
