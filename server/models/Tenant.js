import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema({
  slug: { type: String, unique: true },
  name: String,
  plan: { type: String, default: 'free' } // free or pro
});

export default mongoose.model('Tenant', tenantSchema);
