import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Tenant from '../models/Tenant.js';

const router = express.Router();

// Predefined accounts seeding (run once)
router.post('/seed', async (req, res) => {
  const acme = await Tenant.findOneAndUpdate(
    { slug: 'acme' },
    { name: 'Acme', slug: 'acme' },
    { upsert: true, new: true }
  );
  const globex = await Tenant.findOneAndUpdate(
    { slug: 'globex' },
    { name: 'Globex', slug: 'globex' },
    { upsert: true, new: true }
  );

  const users = [
    { email: 'admin@acme.test', role: 'Admin', tenantId: acme._id },
    { email: 'user@acme.test', role: 'Member', tenantId: acme._id },
    { email: 'admin@globex.test', role: 'Admin', tenantId: globex._id },
    { email: 'user@globex.test', role: 'Member', tenantId: globex._id },
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      const password = await bcrypt.hash('password', 10);
      await User.create({ ...u, password });
    }
  }

  res.send('Seeded!');
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).send('Invalid credentials');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).send('Invalid credentials');

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, role: user.role, tenantSlug: user.tenantId });
});

export default router;
