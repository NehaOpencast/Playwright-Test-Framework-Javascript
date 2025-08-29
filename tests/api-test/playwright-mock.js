// playwright-simple-mock.js

const { test, expect } = require('@playwright/test');

// We will use the 'test' and 'expect' objects provided by Playwright.
test('should display mocked user data on the page with Playwright route', async ({ page }) => {
  // 1. Define the mock data we want to return.
  const mockUser = {
    id: 123,
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
  };

  // 2. Use page.route() to intercept the network request.
  // We specify the URL pattern we want to intercept. The '**' is a wildcard
  // that matches any characters, so '**/users/123' will catch any
  // URL ending with '/users/123'.
  await page.route('**/users/123', async (route) => {
    // 3. Fulfill the request with our mock data.
    // The `fulfill` method provides a custom response.
    // We set the status code and content-type, and provide our mock data
    // as a JSON string in the `body`.
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockUser),
    });
  });

  // 4. Create a simple HTML page that will make the API call.
  const htmlContent = `
    <div id="user-info">
      <h1>Loading user data...</h1>
    </div>
    <script>
      async function fetchUser() {
        try {
          // The fetch call points to a URL we are intercepting.
          const response = await fetch('http://localhost:8000/api/users/123');
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          const user = await response.json();
          document.getElementById('user-info').innerHTML = \`
            <h2>User Profile</h2>
            <p><strong>Name:</strong> \${user.name}</p>
            <p><strong>Email:</strong> \${user.email}</p>
          \`;
        } catch (error) {
          document.getElementById('user-info').innerHTML = '<h2>Error loading user data</h2>';
        }
      }
      fetchUser();
    </script>
  `;
  
  // 5. Load the HTML content into the Playwright browser.
  await page.setContent(htmlContent);

  // 6. Assert that the page displays the mocked data correctly.
  await expect(page.locator('#user-info')).toContainText('Jane Doe');
  await expect(page.locator('#user-info')).toContainText('jane.doe@example.com');
});
