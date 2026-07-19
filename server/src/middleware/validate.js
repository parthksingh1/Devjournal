/**
 * middleware/validate.js — validate `req.body` / `req.params` / `req.query`
 * against a Zod schema before the controller runs.
 *
 * WHY:
 *   Never trust input. Ever. Even if your frontend validates, someone with
 *   `curl` can send whatever they want. Validation at the API boundary means
 *   your controllers can assume the shape is correct.
 *
 * USAGE:
 *   const schema = z.object({
 *     body: z.object({ title: z.string().min(1) }),
 *   });
 *   router.post('/', validate(schema), controller.create);
 *
 * The parsed data replaces req.body/params/query so controllers get the
 * CLEANED, TYPED values (e.g. strings coerced to numbers).
 */

const { z } = require('zod');
const { BadRequestError } = require('../utils/errors');

module.exports = function validate(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      if (parsed.body) req.body = parsed.body;
      if (parsed.params) req.params = parsed.params;
      if (parsed.query) req.query = parsed.query;
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        const details = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        return next(new BadRequestError('Validation failed', details));
      }
      next(err);
    }
  };
};
