import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { ensureInitialContentSeeded } from './defaults.js';

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();

  if (!email || !password) {
    console.error('[seed] ADMIN_EMAIL and ADMIN_PASSWORD must be set in your environment.');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('[seed] ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('[seed] Unable to connect to MongoDB. Check MONGODB_URI.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  // Maintain single-admin constraint
  await Admin.deleteMany({ email: { $ne: email } });

  const existing = await Admin.findOne({ email });
  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`[seed] Updated existing administrator account for ${email}.`);
  } else {
    await Admin.create({
      email,
      passwordHash,
      role: 'admin',
    });
    console.log(`[seed] Created single administrator account for ${email}.`);
  }

  await ensureInitialContentSeeded();
  console.log('[seed] Ensured baseline portfolio Profile, Settings, Services, Skills, and Experiences.');

  await mongoose.disconnect();
  process.exit(0);
}

seedAdmin().catch(async (err) => {
  console.error('[seed] Failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});
