/**
 * middleware/asyncHandler.js — wrap async route handlers.
 *
 * WHY:
 *   Express 4 does NOT catch errors from async functions automatically. If an
 *   async controller throws, Express hangs — the client waits forever. To
 *   avoid wrapping every controller in `try/catch (next(err))`, we use this
 *   tiny helper: any rejected promise is forwarded to `next()`, which lands
 *   in our central errorHandler.
 *
 * USAGE:
 *   router.get('/', asyncHandler(async (req, res) => {
 *     const items = await Service.list();
 *     res.json(items);
 *   }));
 *
 * (Express 5, when it releases, will do this automatically. Until then, use
 * this wrapper.)
 */

module.exports = function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
