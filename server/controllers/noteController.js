const Note = require('../models/Note');

// @desc    Get user notes
// @route   GET /api/notes
// @access  Private
exports.getNotes = async (req, res) => {
  const { search, topic } = req.query;

  if (global.MOCK_MODE) {
    let filtered = global.mockDb.notes.filter((n) => n.userId === req.user.id);

    if (topic) {
      filtered = filtered.filter((n) => n.topic === topic);
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      );
    }

    // Sort by updatedAt descending
    const sorted = [...filtered].sort(
      (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
    );

    return res.status(200).json({
      success: true,
      count: sorted.length,
      notes: sorted,
    });
  }

  try {
    let query = { userId: req.user.id };

    if (topic) {
      query.topic = topic;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const notes = await Note.find(query).sort('-updatedAt');
    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new note
// @route   POST /api/notes
// @access  Private
exports.createNote = async (req, res) => {
  const { title, content, topic } = req.body;

  if (!title || !content || !topic) {
    return res.status(400).json({ success: false, message: 'Please add title, content, and topic' });
  }

  if (global.MOCK_MODE) {
    const mockNote = {
      _id: `mock-note-${Date.now()}`,
      userId: req.user.id,
      title,
      content,
      topic,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    global.mockDb.notes.push(mockNote);
    return res.status(201).json({
      success: true,
      note: mockNote,
    });
  }

  try {
    const note = await Note.create({
      userId: req.user.id,
      title,
      content,
      topic,
    });

    res.status(201).json({
      success: true,
      note,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user note
// @route   PUT /api/notes/:id
// @access  Private
exports.updateNote = async (req, res) => {
  if (global.MOCK_MODE) {
    const idx = global.mockDb.notes.findIndex((n) => n._id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (global.mockDb.notes[idx].userId !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this note' });
    }

    global.mockDb.notes[idx] = {
      ...global.mockDb.notes[idx],
      ...req.body,
      updatedAt: new Date(),
    };

    return res.status(200).json({
      success: true,
      note: global.mockDb.notes[idx],
    });
  }

  try {
    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this note' });
    }

    note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user note
// @route   DELETE /api/notes/:id
// @access  Private
exports.deleteNote = async (req, res) => {
  if (global.MOCK_MODE) {
    const note = global.mockDb.notes.find((n) => n._id === req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.userId !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this note' });
    }

    global.mockDb.notes = global.mockDb.notes.filter((n) => n._id !== req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Note removed successfully',
      noteId: req.params.id,
    });
  }

  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.userId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this note' });
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Note removed successfully',
      noteId: req.params.id,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
