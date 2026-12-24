import { randomUUID } from 'node:crypto';

import { orderRateLimit, rateLimit } from './_lib/rate-limit.js';

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw.trim() ? JSON.parse(raw) : {};
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validateOrder(orderData) {
  if (
    !orderData ||
    typeof orderData !== 'object' ||
    !Array.isArray(orderData.items) ||
    orderData.items.length === 0
  ) {
    return 'Missing data.';
  }

  const customer = orderData.customer;
  if (
    !customer ||
    typeof customer !== 'object' ||
    !isNonEmptyString(customer.email) ||
    !customer.email.includes('@') ||
    !isNonEmptyString(customer.name) ||
    !isNonEmptyString(customer.street) ||
    !isNonEmptyString(customer['postal-code']) ||
    !isNonEmptyString(customer.city)
  ) {
    return 'Missing data: Email, name, street, postal code or city is missing.';
  }

  return null;
}

export default async function handler(req, res) {
  if (!rateLimit(req, res, orderRateLimit)) return;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }

  const validationError = validateOrder(body?.order);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  // Demo deployment: there is no database attached to the Vercel project, so
  // orders are validated and acknowledged but intentionally not persisted.
  // Do not treat this endpoint as a real order store.
  return res.status(201).json({
    message: 'Order created!',
    id: randomUUID(),
    storage: 'ephemeral',
  });
}
