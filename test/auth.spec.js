
const { test, expect } = require('@playwright/test');

test.describe('Student Authentication', () => {

  test('student can register successfully', async ({ page }) => {
    await page.goto('/register');

    await page.getByLabel('Full Name').fill('Test Student');
    await page.getByLabel('Email').fill(
      'student-test@example.com'
    );
    await page.getByLabel('Password').fill('TestPass123!');
    
    await page.getByRole('button', {
      name: 'Register'
    }).click();

    await expect(page).toHaveURL(/dashboard/);
  });

  test('student can login successfully', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(
      'student-test@example.com'
    );
    await page.getByLabel('Password').fill('TestPass123!');

    await page.getByRole('button', {
      name: 'Login'
    }).click();

    await expect(page).toHaveURL(/dashboard/);
  });

  test('invalid login should show an error', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(
      'wrong@example.com'
    );
    await page.getByLabel('Password').fill('WrongPass123!');

    await page.getByRole('button', {
      name: 'Login'
    }).click();

    await expect(page.getByText(
      /invalid|incorrect|failed/i
    )).toBeVisible();
  });

  test('student can logout', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(
      'student-test@example.com'
    );
    await page.getByLabel('Password').fill('TestPass123!');

    await page.getByRole('button', {
      name: 'Login'
    }).click();

    await page.getByRole('button', {
      name: 'Logout'
    }).click();

    await expect(page).toHaveURL(/login/);
  });

});
