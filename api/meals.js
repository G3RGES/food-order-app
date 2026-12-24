import meals from '../backend/data/available-meals.json' with { type: 'json' };
import { apiRateLimit, rateLimit } from './_lib/rate-limit.js';

export default function handler(req, res) {
  if (!rateLimit(req, res, apiRateLimit)) return;

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  return res.status(200).json(meals);
}
