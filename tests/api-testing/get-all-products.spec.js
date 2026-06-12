import { test, expect, request } from '@playwright/test';
import dotenv from 'dotenv';
import { executionAsyncId } from 'node:async_hooks';
dotenv.config();

// const baseURL = 'https://rahulshettyacademy.com/api/ecom/auth/login'
const email = process.env.EMAIL;
const password = process.env.PASSWORD;

let token;

test('Login to Web site', async ({ request }) => {
  let response = await request.post('https://rahulshettyacademy.com/api/ecom/auth/login', {
    data: {
      userEmail: email,
      userPassword: password,
    },
  });

  expect(response.status()).toBe(200);
  let responseBody = await response.json();
  token = responseBody.token;

  response = await request.post('https://rahulshettyacademy.com/api/ecom/product/get-all-products', {
    headers: {
      Authorization: token,
    },
  });

  if (response.status() === 401) {
    throw new Error('Unauthorized: Token may be invalid or expired');
  }

  expect(response.status()).toBe(200);

  let responseBodyDataProducts = await response.json();
  // console.log(responseBodyDataProducts);
  expect(responseBodyDataProducts).toHaveProperty('data');
  expect(Array.isArray(responseBodyDataProducts.data)).toBe(true);

  expect(responseBodyDataProducts).toHaveProperty('message');
  expect(responseBodyDataProducts.message).toContain('All Products fetched Successfully');

  expect(responseBodyDataProducts.data.length).toBeGreaterThan(0);

  const firstItem = responseBodyDataProducts.data[0];
  expect(firstItem).toHaveProperty('_id');
  expect(firstItem).toHaveProperty('productName');
  expect(typeof firstItem.productName).toBe('string');
  expect(firstItem).toHaveProperty('productPrice');
  expect(typeof firstItem.productPrice).toBe('number');
});
