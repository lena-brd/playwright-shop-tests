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
  console.log(responseBody.userId);

  // all items are displayed
  response = await request.post('https://rahulshettyacademy.com/api/ecom/product/get-all-products', {
    headers: {
      Authorization: token,
    },
  });

  if (response.status() === 401) {
    throw new Error('Unauthorized: Token may be invalid or expired');
  }

  expect(response.status()).toBe(200);

  const responseBodyDataProducts = await response.json();
  expect(responseBodyDataProducts).toHaveProperty('data');
  expect(responseBodyDataProducts).toHaveProperty('message');
  expect(responseBodyDataProducts.message).toContain('All Products fetched Successfully');
  expect(responseBodyDataProducts.data.length).toBeGreaterThan(0);

  const firstItem = responseBodyDataProducts.data[0];
  console.log(firstItem);
  console.log(firstItem._id);

  // add item to cart
  response = await request.post('https://rahulshettyacademy.com/api/ecom/user/add-to-cart', {
    headers: {
      Authorization: token,
    },
    data: {
      productId: firstItem,
      _id: responseBody.userId,
    },
  });

  console.log(response);
  console.log(await response.json());

  expect(response.status()).toBe(200);
  const responseBodyAddToCart = await response.json();
  expect(responseBodyAddToCart).toHaveProperty('message');
  expect(responseBodyAddToCart.message).toContain('Product Added To Cart');
  console.log('***********');
  console.log(firstItem._id);

  // create order
  response = await request.post('https://rahulshettyacademy.com/api/ecom/order/create-order', {
    headers: {
      Authorization: token,
    },
    data: {
      orders: [
        {
          country: 'Hungary',
          productOrderedId: firstItem._id,
        },
      ],
    },
  });
  console.log('***********');
  console.log(response);
  console.log(await response.json());

  expect(response.status()).toBe(201);
  const responseBodyOrder = await response.json();
  expect(responseBodyOrder).toHaveProperty('message');
  expect(responseBodyOrder.message).toContain('Order Placed Successfully');
  expect(responseBodyOrder).toHaveProperty('orders');
  expect(responseBodyOrder).toHaveProperty('productOrderId');

  const ordersId = responseBodyOrder.orders[0];

  //order details
  response = await request.get(`https://rahulshettyacademy.com/api/ecom/order/get-orders-details?id=${ordersId}`, {
    headers: {
      Authorization: token,
    },
  });

  expect(response.status()).toBe(200);
  const responseBodyOrderDetails = await response.json();
  expect(responseBodyOrderDetails).toHaveProperty('message');
  expect(responseBodyOrderDetails.message).toContain('Orders fetched for customer Successfully');
});
