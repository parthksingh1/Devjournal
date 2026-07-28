/**
 * models/Problem.js — a coding problem the user has solved.
 *
 * DESIGN NOTE — the `user` field:
 *   Every Problem belongs to exactly one User (a "one-to-many" relationship).
 *   We store the User's ObjectId on the Problem. This is the standard MongoDB
 *   pattern for one-to-many. You then `.populate('user')` to fetch the user
 *   details when needed.
 *
 * DESIGN NOTE — indexes:
 *   MongoDB queries can be slow if the collection isn't indexed. We create
 *   indexes on the fields we filter by (`user`, `solvedAt`, `tags`) so lookups
 *   stay fast as the dataset grows.
 */

const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // Fast queries like "get all problems for user X".
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    url: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'URL must start with http:// or https://'],
    },
    difficulty: {
      type: String,
      enum: {
        values: ['easy', 'medium', 'hard'],
        message: '{VALUE} is not a valid difficulty',
      },
      required: true,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'A problem can have at most 10 tags',
      },
    },
    notes: {
      type: String,
      maxlength: 5000,
      default: '',
    },

    language: {
      type: String,
      maxlength: 30,
    },
    
    solvedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// Compound index — the most common query is "problems for THIS user, ordered
// by solvedAt DESC". A compound index on both fields makes it snappy.
problemSchema.index({ user: 1, solvedAt: -1 });

// Index on tags array — MongoDB indexes each element, so `{ tags: 'dp' }`
// queries are fast.
problemSchema.index({ tags: 1 });

problemSchema.set('toJSON', {
  transform(_doc, ret) {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Problem', problemSchema);
