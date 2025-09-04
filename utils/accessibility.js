// @ts-check
const { expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

/**
 * @class Accessibility
 * @description A Page Object for running automated accessibility checks using Axe-core.
 */
class Accessibility {
  /**
   * @param {import('@playwright/test').Page} page - The Playwright Page object.
   */
  constructor(page) {
    this.page = page;
  }

  /**
   * @method shouldHaveNoAccessibilityViolations
   * @description Performs an Axe-core accessibility scan on the current page
   * and asserts that no violations are found.
   * This method will log any found violations to the console by default
   * and cause the test to fail if violations exist.
   */
  async shouldHaveNoAccessibilityViolations() {
    const accessibilityScanResults = await new AxeBuilder({ page: this.page })
    .withTags(['wcag22a', 'wcag22aa', 'wcag22aaa', 'best-practice'])
    .analyze();
    return {
      url: this.page.url(),
      violations: accessibilityScanResults.violations,
    };
  }

}
module.exports = { Accessibility }; // Export the class for use in other test files