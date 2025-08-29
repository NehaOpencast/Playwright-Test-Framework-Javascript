// @ts-check
const { test, expect } = require('@playwright/test');

// Define a base URL for your API tests.
// Replace 'https://jsonplaceholder.typicode.com' with your actual API base URL.
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

test.describe('Basic API Testing', () => {

  test('should fetch a list of posts', async ({ request }) => {
    // Send a GET request to the /posts endpoint
    // Playwright's 'request' fixture is used for making API calls directly.
    const response = await request.get(`${API_BASE_URL}/posts`);

    // Assert the response status code is 200 (OK)
    expect(response.ok()).toBeTruthy(); // A convenient way to check for 2xx status codes
    expect(response.status()).toBe(200);

    // Parse the JSON response body
    const posts = await response.json();

    // Assert that the response is an array
    expect(Array.isArray(posts)).toBeTruthy();
    // Assert that the array is not empty
    expect(posts.length).toBeGreaterThan(0);
    // Assert that the first post has expected properties
    expect(posts[0]).toHaveProperty('userId');
    expect(posts[0]).toHaveProperty('id');
    expect(posts[0]).toHaveProperty('title');
    expect(posts[0]).toHaveProperty('body');

    console.log('Successfully fetched posts from API.');
  });

  test('should create a new post', async ({ request }) => {
    const newPostData = {
      title: 'Playwright Test Post',
      body: 'This is a test post created via Playwright API automation.',
      userId: 1,
    };

    // Send a POST request to create a new post
    const response = await request.post(`${API_BASE_URL}/posts`, {
      data: newPostData, // The data to be sent in the request body
      headers: {
        'Content-type': 'application/json; charset=UTF-8', // Specify content type
      },
    });

    // Assert the response status code is 201 (Created)
    expect(response.status()).toBe(201);

    // Parse the JSON response body
    const createdPost = await response.json();

    // Assert that the created post contains the submitted data
    expect(createdPost.title).toBe(newPostData.title);
    expect(createdPost.body).toBe(newPostData.body);
    expect(createdPost.userId).toBe(newPostData.userId);
    // Also expect an 'id' property, which is typically assigned by the API
    expect(createdPost).toHaveProperty('id');

    console.log('Successfully created a new post via API:', createdPost);
  });

  test('should fetch a single post by ID', async ({ request }) => {
    const postId = 1; // ID of the post to fetch

    // Send a GET request for a specific post
    const response = await request.get(`${API_BASE_URL}/posts/${postId}`);

    // Assert status code is 200
    expect(response.status()).toBe(200);

    const post = await response.json();

    // Assert the fetched post has the correct ID
    expect(post.id).toBe(postId);
    expect(post).toHaveProperty('title');
    expect(post).toHaveProperty('body');

    console.log(`Successfully fetched post with ID ${postId}.`);
  });

  test('should handle a non-existent post gracefully', async ({ request }) => {
    const nonExistentPostId = 99999; // An ID that should not exist

    // Send a GET request for a non-existent post
    const response = await request.get(`${API_BASE_URL}/posts/${nonExistentPostId}`);

    // Assert the status code is 404 (Not Found)
    expect(response.status()).toBe(404);

    // Assert the response body is empty or a specific error object if applicable
    const responseBody = await response.json(); // Or .text() if it's not JSON
    expect(Object.keys(responseBody).length).toBe(0); // Expect empty object for JSONPlaceholder 404
    // If your API returns a specific error message, you would assert that:
    // expect(responseBody.message).toContain('not found');

    console.log(`Handled non-existent post ID ${nonExistentPostId} correctly.`);
  });
});