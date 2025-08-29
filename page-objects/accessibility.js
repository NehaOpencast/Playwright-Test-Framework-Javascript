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
    // Inject axe-core runtime into the page if not already injected.
    // This is good practice if this method is called independently of a beforeEach hook.
    // However, if injectAxe is already called globally in beforeEach, this can be omitted here.
    // For standalone use of this class, it's safer to include it.
    // await require('axe-playwright').injectAxe(this.page); // Uncomment if injectAxe is not called globally

    const accessibilityScanResults = await new AxeBuilder({ page: this.page })
      .analyze();

    // Assert that the 'violations' array from the Axe scan results is empty.
    // If violations are found, AxeBuilder.analyze() already logs them to the console,
    // and this assertion will make the Playwright test fail, which is the desired behavior for CI/CD gates.
    expect(accessibilityScanResults.violations).toEqual([]);
  }

  }
module.exports = { Accessibility }; // Export the class for use in other test files