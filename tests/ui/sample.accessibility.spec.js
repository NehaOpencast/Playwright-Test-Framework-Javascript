import { test as a11ytest } from '@playwright/test';
import { expect } from '@playwright/test';
import { Accessibility } from '../../utils/accessibility';
import fs from 'fs';
import path from 'path';


const test = a11ytest.extend({
  accessibility: async ({ page }, use) => {
    const a11y = new Accessibility(page);
    await use(a11y);
  },
});

let allViolations = [];

const reportDir = path.resolve(process.cwd(), 'accessibility-report');

if (!fs.existsSync(reportDir)) {
  fs.mkdirSync(reportDir, { recursive: true });
}

const reportPathJson = path.resolve(process.cwd(), 'accessibility-report/a11y-report.json');
const reportPathHtml = path.resolve(process.cwd(), 'accessibility-report/a11y-report.html');


test.afterAll(async () => {
  const reportGeneratedAt = new Date().toISOString();
  
  // Save JSON with pretty print
  fs.writeFileSync(
    reportPathJson,
    JSON.stringify({ generatedAt: reportGeneratedAt, results: allViolations }, null, 2) + '\n'
  );

  // Build HTML
  let html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8"/>
    <title>Accessibility Report</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 20px; }
      h1 { margin-bottom: 0; }
      .timestamp { color: #555; font-size: 0.9em; }
      h2 { margin-top: 2em; }
      table { border-collapse: collapse; width: 100%; margin-bottom: 2em; }
      th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
      th { background: #f2f2f2; }
      .impact-critical { color: #b71c1c; font-weight: bold; }
      .impact-serious { color: #e65100; font-weight: bold; }
      .impact-moderate { color: #f9a825; }
      .impact-minor { color: #33691e; }
    </style>
  </head>
  <body>
    <h1>Accessibility Violations Report</h1>
    <p class="timestamp">Generated at: ${reportGeneratedAt}</p>
  `;

  for (const entry of allViolations) {
    html += `<h2>Page: ${entry.url}</h2>`;

    if (entry.violations.length === 0) {
      html += `<p>✅ No violations found</p>`;
      continue;
    }

    html += `
      <table>
        <tr>
          <th>Rule ID</th>
          <th>Impact</th>
          <th>Description</th>
          <th>Help URL</th>
          <th>Nodes</th>
          <th>WCAG Level</th>
          <th>Category</th>
          <th>Best Practice</th>
        </tr>
    `;

    for (const v of entry.violations) {
      const wcagTags = (v.tags || []).filter(tag => tag.startsWith('wcag'));
      const catTags = (v.tags || []).filter(tag => tag.startsWith('cat.'));
      const bestPracticeTags = (v.tags || []).filter(tag => tag === 'best-practice');

      html += `
        <tr>
          <td>${v.id}</td>
          <td class="impact-${v.impact}">${v.impact}</td>
          <td>${v.description}</td>
          <td><a href="${v.helpUrl}" target="_blank">Learn more</a></td>
          <td>${v.nodes.map(n => n.target).flat().join(', ')}</td>
          <td>${wcagTags.join(', ')}</td>
          <td>${catTags.join(', ')}</td>
          <td>${bestPracticeTags.join(', ') || '-'}</td>
        </tr>
      `;
    }

    html += `</table>`;
  }

  html += `
  </body>
  </html>`;

  fs.writeFileSync(reportPathHtml, html);
  console.log('Accessibility reports written: a11y-report.json and a11y-report.html');

  // Final assert once at the end
  const totalViolations = allViolations.flatMap(r => r.violations);
  expect(totalViolations, 'Accessibility violations found').toBe(0);
});


test.describe('Login Page', () => {
  test('should allow user to login with valid credentials', async ({ page, accessibility }) => {

    await page.goto('https://practicetestautomation.com/practice-test-login/');

    await page.fill('#username', 'student');

    await page.fill('#password', 'Password123');

    allViolations.push(await accessibility.shouldHaveNoAccessibilityViolations()); // check post-login page

    await page.click('button[id="submit"]');

    await expect(page.locator('h1')).toHaveText('Logged In Successfully');

    allViolations.push(await accessibility.shouldHaveNoAccessibilityViolations()); // check post-login page

  });

});