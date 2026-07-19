/**
 * models/User.js — the User document shape and behavior.
 *
 * A Mongoose model is:
 *   schema  = the *shape* of documents (types, validation, defaults)
 *   model   = a class that talks to a MongoDB collection using that schema
 *
 * WHY BCRYPT HERE (not in the controller):
 *   Passwords must NEVER be stored in plaintext. We hash them in a
 *   `pre('save')` hook so no route can accidentally skip the hashing —
 *   even a future refactor that forgets to hash will still be safe.
 *
 * WHY toJSON() TRANSFORM:
 *   Whenever a user document is serialized to JSON (e.g. sent to the client),
 *   we strip `password` and internal fields. This means we can never
 *   accidentally leak a password hash, even if a new endpoint forgets to.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, _ and -'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false, // Won't be returned by default queries — must be explicitly `.select('+password')`.
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 60,
    },
    bio: {
      type: String,
      maxlength: 280,
      default: '',
    },
    isPublic: {
      type: Boolean,
      default: false, // Users opt in to a public profile.
    },
  },
  {
    timestamps: true, // Mongoose auto-adds `createdAt` and `updatedAt`.
  },
);

// ─── Hooks ───────────────────────────────────────────────────────────────

/**
 * BEFORE the document is saved, if the password field was changed, hash it.
 * The `isModified` check means we don't re-hash the hash when a user updates
 * their bio.
 */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance methods ────────────────────────────────────────────────────

/**
 * Compare a plaintext password (from a login attempt) with the stored hash.
 * Returns a Promise<boolean>. Never compares strings directly — bcrypt handles
 * the timing-safe comparison.
 */
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// ─── JSON transform ──────────────────────────────────────────────────────
// When Express does `res.json(user)`, this runs. It strips fields we never
// want to leak to the client, regardless of which route serialized it.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
