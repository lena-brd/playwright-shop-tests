import { test, expect, request } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();

// const baseURL = 'https://rahulshettyacademy.com/api/ecom/auth/login'
const email = process.env.EMAIL;
const password = process.env.PASSWORD;

test('Login to Web site', async ({ request }) => {
  const response = await request.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
    data: {
      userEmail: email,
      userPassword: password,
    },
  });

  expect(response.status()).toBe(200);

  const responseBody = await response.json();

  expect(responseBody).toHaveProperty('userId');
  expect(responseBody).toHaveProperty('token');
  expect(responseBody).toHaveProperty('message');
  expect(responseBody.message).toContain('Login Successfully');
  const token = responseBody.token;
  console.log(responseBody);
  console.log(token);
});
