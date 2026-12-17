import { expect, test } from '../../src/fixtures/test';

/**
 * API checks run through Playwright's request context, so they need no browser.
 * JSONPlaceholder is used because it is free, needs no key and returns a
 * documented, stable shape.
 */
test.describe('Public API contract', () => {
  test.use({ baseURL: 'https://jsonplaceholder.typicode.com' });

  test('fetching a user returns 200 with the documented fields', async ({ request }) => {
    const response = await request.get('/users/2');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const user = await response.json();
    expect(user).toMatchObject({ id: 2 });
    expect(typeof user.email).toBe('string');
    expect(user.email).toContain('@');
  });

  test('creating a post returns 201 and echoes the payload', async ({ request }) => {
    const payload = {
      title: 'Playwright showcase',
      body: 'Created by an automated test',
      userId: 7,
    };

    const response = await request.post('/posts', { data: payload });

    expect(response.status()).toBe(201);

    const created = await response.json();
    expect(created).toMatchObject(payload);
    expect(created.id).toBeGreaterThan(0);
  });

  test('a missing resource returns 404', async ({ request }) => {
    const response = await request.get('/posts/999999');

    expect(response.status()).toBe(404);
  });
});
