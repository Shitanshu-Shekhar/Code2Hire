const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Problem = require('../models/Problem');
const Contest = require('../models/Contest');
const problems = require('./problemsData');
const mockContests = require('./contestsData');

dotenv.config();

const seedData = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/code2hire';
    console.log(`Connecting to database for seeding: ${connStr}`);
    await mongoose.connect(connStr);

    // Seed Problems
    console.log('Seeding problems...');
    await Problem.deleteMany({});
    await Problem.insertMany(problems);
    console.log(`Successfully seeded ${problems.length} DSA problems!`);

    // Seed Contests
    console.log('Seeding backup contests...');
    await Contest.deleteMany({ userId: null });
    await Contest.insertMany(mockContests);
    console.log(`Successfully seeded ${mockContests.length} baseline contests!`);

    await mongoose.disconnect();
    console.log('Database seeded successfully. Connection closed.');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
