import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import Note from '../models/Note.js';

const router = express.Router();
router.use(authMiddleware);

// Create Note
router.post('/', async (req, res) => {
  const { title, content } = req.body;
  const tenant = req.tenant;

  // Free plan limit
  if (tenant.plan === 'free') {
    const count = await Note.countDocuments({ tenantId: tenant._id });
    if (count >= 3) return res.status(403).send('Free plan note limit reached');
  }

  const note = await Note.create({
    title,
    content,
    tenantId: tenant._id,
    userId: req.user._id
  });
  res.json(note);
});

// Get all notes for tenant
router.get('/', async (req, res) => {
  const notes = await Note.find({ tenantId: req.tenant._id });
  res.json(notes);
});

// Get specific note
router.get('/:id', async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!note) return res.status(404).send('Not found');
  res.json(note);
});

// Update note
router.put('/:id', async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, tenantId: req.tenant._id },
    { ...req.body, updatedAt: new Date() },
    { new: true }
  );
  if (!note) return res.status(404).send('Not found');
  res.json(note);
});

// Delete note
router.delete('/:id', async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, tenantId: req.tenant._id });
  if (!note) return res.status(404).send('Not found');
  res.json({ message: 'Deleted' });
});

export default router;
