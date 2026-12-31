
const { test, expect } = require('@playwright/test');

test.describe('Course Enrollment', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');

    await page.getByLabel('Email').fill(
      'student-test@example.com'
    );
    await page.getByLabel('Password').fill('TestPass123!');

    await page.getByRole('button', {
      name: 'Login'
    }).click();
  });

  test('student can view available courses', async ({ page }) => {
    await page.goto('/courses');

    await expect(
      page.getByText('Available Courses')
    ).toBeVisible();
  });

  test('student can enroll in a course', async ({ page }) => {
    await page.goto('/courses');

    await page.getByRole('button', {
      name: 'Enroll Now'
    }).first().click();

    await expect(
      page.getByText(/enrolled successfully/i)
    ).toBeVisible();
  });

  test('student can view enrolled courses', async ({ page }) => {
    await page.goto('/dashboard');

    await expect(
      page.getByText('My Courses')
    ).toBeVisible();
  });

});
