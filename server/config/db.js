const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/code2hire', {
      serverSelectionTimeoutMS: 2500 // Fail fast if local MongoDB daemon is not running
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.MOCK_MODE = false;
  } catch (error) {
    console.warn(`\n[WARNING] MongoDB Connection failed: ${error.message}`);
    console.warn('Code2Hire is starting in IN-MEMORY MOCK DATABASE mode.');
    console.warn('The application is 100% functional, but changes will not persist across server restarts.\n');
    global.MOCK_MODE = true;

    // Seed mock database
    const rawProblems = require('../scripts/problemsData');
    const rawContests = require('../scripts/contestsData');

    global.mockDb = {
      users: [],
      problems: rawProblems.map((p, idx) => ({
        _id: `mock-prob-${idx + 1}`,
        title: p.title,
        platform: p.platform,
        difficulty: p.difficulty,
        topic: p.topic,
        link: p.link,
        sheets: p.sheets,
        companies: p.companies || []
      })),
      progress: [],
      notes: [],
      resumes: [],
      contests: rawContests.map((c, idx) => ({
        _id: `mock-cont-${idx + 1}`,
        userId: null,
        title: c.title,
        platform: c.platform,
        date: c.date,
        link: c.link
      }))
    };
  }
};

module.exports = connectDB;
