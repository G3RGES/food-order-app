import fs from 'node:fs/promises';
import path from 'node:path';

import { apiRateLimit, rateLimit } from '../_lib/rate-limit.js';

const IMAGE_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*\.jpg$/;

export default async function handler(req, res) {
  if (!rateLimit(req, res, apiRateLimit)) return;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const rawName = Array.isArray(req.query?.name)
    ? req.query.name[0]
    : req.query?.name;
  const name = typeof rawName === 'string' ? path.basename(rawName) : '';

  if (!IMAGE_NAME_PATTERN.test(name)) {
    return res.status(404).json({ message: 'Image not found' });
  }

  const imagePath = path.join(
    process.cwd(),
    'backend',
    'public',
    'images',
    name,
  );

  try {
    const image = await fs.readFile(imagePath);
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', String(image.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.status(200).send(req.method === 'HEAD' ? undefined : image);
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return res.status(404).json({ message: 'Image not found' });
    }
    throw error;
  }
}
