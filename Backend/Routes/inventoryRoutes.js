import { Router } from 'express';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const startsWith = (value) => new RegExp(`^${escapeRegex(value)}`, 'i');

export const inventoryRoutes = (Model, textFields = []) => {
  const router = Router();

  router.get('/', async (req, res) => {
    const filter = {};

    for (const field of textFields) {
      if (req.query[field]) filter[field] = startsWith(req.query[field]);
    }

    const { minPrice, maxPrice, minRating, priceField = 'price' } = req.query;
    if (minPrice || maxPrice) {
      filter[priceField] = {};
      if (minPrice) filter[priceField].$gte = Number(minPrice);
      if (maxPrice) filter[priceField].$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };

    const items = await Model.find(filter)
      .sort(req.query.sort || {})
      .limit(Math.min(Number(req.query.limit) || 50, 100));

    res.json({ count: items.length, items });
  });

  router.get('/:code', async (req, res) => {
    const item = await Model.findOne({ code: req.params.code });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ item });
  });

  return router;
};
