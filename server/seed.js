/**
 * Database Seeder — run with: node server/seed.js
 * Seeds default categories and an admin user.
 * Set MONGODB_URI in your .env before running.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Category = require('./models/Category');

const categories = [
  { name: 'Final Year Project', description: 'Undergraduate and postgraduate final year projects', icon: '🎓', color: '#7c6af7' },
  { name: 'Research Paper', description: 'Academic research papers and journal articles', icon: '📄', color: '#38d9a9' },
  { name: 'Mini Project', description: 'Short-duration academic mini projects', icon: '⚡', color: '#f7576c' },
  { name: 'Internship Report', description: 'Industry internship reports and case studies', icon: '🏢', color: '#fb923c' },
  { name: 'Seminar Report', description: 'Technical seminar and workshop reports', icon: '🎤', color: '#60a5fa' },
  { name: 'Thesis', description: 'Masters and doctoral thesis submissions', icon: '📖', color: '#e879f9' },
  { name: 'Case Study', description: 'Real-world technical case studies and analysis', icon: '🔍', color: '#34d399' },
  { name: 'Literature Survey', description: 'Systematic literature reviews and surveys', icon: '📚', color: '#fbbf24' },
  { name: 'Capstone Project', description: 'End-of-program capstone projects', icon: '🏆', color: '#a78bfa' },
  { name: 'Open Source Contribution', description: 'Open source project documentation and reports', icon: '🌱', color: '#4ade80' },
];

const adminUser = {
  name: 'Admin User',
  email: 'admin@techreporthub.com',
  password: 'admin123456',
  role: 'admin',
};

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await Category.deleteMany({});
    console.log('🗑️  Cleared categories');

    // Seed categories
    const created = await Category.insertMany(categories);
    console.log(`✅ Seeded ${created.length} categories`);

    // Seed admin user (skip if already exists)
    const existing = await User.findOne({ email: adminUser.email });
    if (!existing) {
      await User.create(adminUser);
      console.log(`✅ Admin user created: ${adminUser.email} / ${adminUser.password}`);
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    console.log('\n🎉 Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
}

seed();
