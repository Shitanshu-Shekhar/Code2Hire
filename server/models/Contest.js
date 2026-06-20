const mongoose = require('mongoose');

const ContestSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null, // Null for global/seeded contests
  },
  title: {
    type: String,
    required: [true, 'Please add a contest title'],
    trim: true,
  },
  platform: {
    type: String,
    required: [true, 'Please specify platform (LeetCode, Codeforces, CodeChef, AtCoder)'],
    enum: ['LeetCode', 'Codeforces', 'CodeChef', 'AtCoder', 'GeeksforGeeks'],
  },
  date: {
    type: Date,
    required: [true, 'Please add the contest date and time'],
  },
  link: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Contest', ContestSchema);
