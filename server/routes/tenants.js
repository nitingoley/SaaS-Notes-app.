import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Tenant from '../models/Tenant.js';

const router = express.Router();
router.use(authMiddleware);

router.post('/:slug/upgrade', async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).send('Forbidden');

  const tenant = await Tenant.findOneAndUpdate(
    { slug: req.params.slug },
    { plan: 'pro' },
    { new: true }
  );
  if (!tenant) return res.status(404).send('Tenant not found');
  res.json({ message: `Tenant ${tenant.name} upgraded to Pro` });
});

export default router;
