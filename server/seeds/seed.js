require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Tenant = require('../models/Tenant.js');
const User = require('../models/User.js');

async function run() {
  // if (!process.env.MONGO_URL) {
  //   console.error('Set MONGO_URL in .env');
  //   process.exit(1);
  // }
  await mongoose.connect(process.env.MONGO_URL);


  console.log('Seeding DB...');
  await Tenant.deleteMany({});
  await User.deleteMany({});

  const acme = await Tenant.create({ name: 'Acme', slug: 'acme', plan: 'free', noteLimit: 3 });
  const globex = await Tenant.create({ name: 'Globex', slug: 'globex', plan: 'free', noteLimit: 3 });

  const pwHash = bcrypt.hashSync('password', 10);

  await User.create({ email: 'admin@acme.test', passwordHash: pwHash, role: 'Admin', tenantId: acme._id, name: 'Acme Admin' });
  await User.create({ email: 'user@acme.test', passwordHash: pwHash, role: 'Member', tenantId: acme._id, name: 'Acme User' });
  await User.create({ email: 'admin@globex.test', passwordHash: pwHash, role: 'Admin', tenantId: globex._id, name: 'Globex Admin' });
  await User.create({ email: 'user@globex.test', passwordHash: pwHash, role: 'Member', tenantId: globex._id, name: 'Globex User' });

  console.log('Seed complete. Users: admin@acme.test, user@acme.test, admin@globex.test, user@globex.test (password: password)');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
