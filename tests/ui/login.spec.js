import { test, expect } from '@playwright/test';
import { Accessibility } from '../../utils/accessibility';

test.describe('Login Page', () => {
     test('should allow user to login with valid credentials', async ({ page }) => {
          const accessibility = new Accessibility(page);
          await page.goto('https://practicetestautomation.com/practice-test-login/');

          await page.fill('#username', 'student');
          await page.fill('#password', 'Password123');
          await page.click('button[id="submit"]');

          await expect(page.locator('h1')).toHaveText('Logged In Successfully');
});

});

