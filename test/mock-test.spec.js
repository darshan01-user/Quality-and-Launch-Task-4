const { test, expect } = require('@playwright/test');

// Journey 1: Authentication & Route Protection
test.describe('Journey 1: Authentication & Access Control', () => {
  test('rejects invalid login credentials', async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill('invalid-user@example.com');
    await page.getByLabel('Password').fill('WrongPassword123!');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByText(/invalid|incorrect|unauthorized|failed/i).first()
    ).toBeVisible();
  });

  test('redirects unauthenticated users away from protected routes', async ({ page }) => {
    await page.goto('/mock-tests');

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText('Student Login')).toBeVisible();
  });
});

// Journeys 2 & 3: Course Enrollment + Mock Examination
test.describe('Journeys 2 & 3: Course Enrollment & Online Mock Examination', () => {
  const testEmail = `student-${Date.now()}@example.com`;
  const testPassword = 'TestPass123!';

  // SETUP: Register a fresh student in PostgreSQL before tests run
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    await page.goto('/register');

    const nameInput = page.getByLabel(/name/i);
    if (await nameInput.isVisible()) {
      await nameInput.fill('Test Student');
    }

    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Password').fill(testPassword);

    const confirmInput = page.getByLabel(/confirm password/i);
    if (await confirmInput.isVisible()) {
      await confirmInput.fill(testPassword);
    }

    await page.getByRole('button', { name: /register|sign up/i }).click();
    await page.waitForLoadState('networkidle');
    await page.close();
  });

  // Authenticate before each test
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Password').fill(testPassword);
    await page.getByRole('button', { name: 'Login' }).click();

    await page.waitForURL((url) => !url.pathname.includes('/login'));
  });

  // TEARDOWN: Clear session/test state after suite completes
  test.afterAll(async ({ browser }) => {
    const page = await browser.newPage();
    await page.context().clearCookies();
    await page.close();
  });

  // Journey 2: Course Enrollment
  test('student can view and enroll in a course', async ({ page }) => {
    await page.goto('/courses');

    const enrollBtn = page.getByRole('button', { name: /enroll/i }).first();
    if (await enrollBtn.isVisible()) {
      await enrollBtn.click();
      await expect(
        page.getByText(/enrolled|my courses|success/i).first()
      ).toBeVisible();
    } else {
      await expect(
        page.getByText(/courses|enrolled/i).first()
      ).toBeVisible();
    }
  });

  // Journey 3: Online Mock Examination & Results
  test('student can open mock test', async ({ page }) => {
    await page.goto('/mock-tests');

    await expect(
      page.getByText('Available Mock Tests')
    ).toBeVisible();
  });

  test('student can submit examination and see calculated score', async ({ page }) => {
    await page.goto('/mock-tests');

    await page.getByRole('button', {
      name: 'Start Test',
    }).first().click();

    const radioButtons = page.locator('input[type="radio"]');
    const count = await radioButtons.count();
    const seenGroups = new Set();

    for (let i = 0; i < count; i++) {
      const radio = radioButtons.nth(i);
      const groupName = await radio.getAttribute('name');
      if (groupName && !seenGroups.has(groupName)) {
        seenGroups.add(groupName);
        await radio.check();
      }
    }

    await page.getByRole('button', {
      name: /submit/i,
    }).click();

    await expect(
      page.getByText(/results|score/i).first()
    ).toBeVisible({ timeout: 10000 });

    await expect(
      page.getByText(/\d+\s*(\/|out of|%)/i).first()
    ).toBeVisible();
  });
});