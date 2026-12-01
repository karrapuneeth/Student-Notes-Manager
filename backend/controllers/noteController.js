const mongoose = require("mongoose");
const Note = require("../models/Note");

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

async function getNotes(req, res, next) {
  try {
    const filter = {};
    const { search, subject } = req.query;

    if (subject && subject !== "All subjects") {
      filter.subject = subject;
    }

    if (search) {
      // Escape regex syntax so searches match the user's text literally.
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } }
      ];
    }

    const notes = await Note.find(filter).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    next(error);
  }
}

async function getNote(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }
    res.json(note);
  } catch (error) {
    next(error);
  }
}

async function createNote(req, res, next) {
  try {
    const note = await Note.create(req.body);
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
}

async function updateNote(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
      context: "query"
    });

    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }
    res.json(note);
  } catch (error) {
    next(error);
  }
}

async function deleteNote(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID." });
    }

    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found." });
    }
    res.json({ message: "Note deleted successfully." });
  } catch (error) {
    next(error);
  }
}

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote };
