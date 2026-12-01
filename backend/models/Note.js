const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      maxlength: [100, "Title must be 100 characters or fewer."]
    },
    subject: {
      type: String,
      required: [true, "Subject is required."],
      trim: true,
      maxlength: [50, "Subject must be 50 characters or fewer."]
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: [5000, "Description must be 5000 characters or fewer."]
    },
    pinned: {
      type: Boolean,
      default: false
    }
  },
  {
    // Let Mongoose set the creation date automatically; clients cannot choose it.
    timestamps: { createdAt: true, updatedAt: false }
  }
);

module.exports = mongoose.model("Note", noteSchema);
