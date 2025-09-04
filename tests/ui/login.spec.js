import { test, expect } from '@playwright/test';
import { Accessibility } from '../../utils/accessibility';

test.describe('Login Page', () => {
     test('should allow user to login with valid credentials', async ({ page }) => {
          const accessibility = new Accessibility(page);
          await page.goto('https://practicetestautomation.com/practice-test-login/');

          // Fill in form
          await page.fill('#username', 'student');
          await page.pause();
          await page.fill('#password', 'Password123');
          await page.pause();


          // Submit form
          await page.click('button[id="submit"]');
          await page.pause();


          // // Assert successful login
          // await expect(page).toHaveURL(/dashboard/);
          await expect(page.locator('h1')).toHaveText('Logged In Successfully');

          // await accessibility.shouldHaveNoAccessibilityViolations();
          //  console.log('Initial accessibility scan completed on login page using custom class.');
     });

});

