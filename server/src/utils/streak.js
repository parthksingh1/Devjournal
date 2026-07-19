/**
 * utils/streak.js — compute current and longest solving streaks.
 *
 * A "streak" here is the number of consecutive days on which the user solved
 * at least one problem. The current streak is broken the moment there's a gap
 * (a day with zero problems that ends before today).
 *
 * INPUT: an array of Date objects (each = one problem's solvedAt), unsorted.
 * OUTPUT: { current, longest }.
 *
 * We normalize each date to "YYYY-MM-DD" (UTC) to bucket by day.
 *
 * NOTE FOR THE READER:
 *   This is a good example of business logic that lives in `utils/` (pure
 *   function, no DB, easy to unit-test) instead of inside a Mongoose model
 *   or an Express handler.
 */

function toDayKey(date) {
  const d = new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
    d.getUTCDate(),
  ).padStart(2, '0')}`;
}

function calculateStreaks(solvedDates) {
  if (!solvedDates.length) return { current: 0, longest: 0 };

  // Bucket into a Set of unique day keys.
  const days = new Set(solvedDates.map(toDayKey));
  const sortedDays = [...days].sort(); // ascending

  // Longest streak: walk through consecutive days.
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    if (isNextDay(sortedDays[i - 1], sortedDays[i])) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }

  // Current streak: walk BACKWARDS from today. If today has no entry, allow
  // yesterday as the start (grace window). If neither, current = 0.
  const today = toDayKey(new Date());
  const yesterday = toDayKey(new Date(Date.now() - 86400000));

  let cursor;
  if (days.has(today)) cursor = today;
  else if (days.has(yesterday)) cursor = yesterday;
  else return { current: 0, longest };

  let current = 1;
  while (true) {
    const prev = prevDayKey(cursor);
    if (!days.has(prev)) break;
    current += 1;
    cursor = prev;
  }

  return { current, longest };
}

function isNextDay(aKey, bKey) {
  const a = new Date(aKey + 'T00:00:00Z');
  const b = new Date(bKey + 'T00:00:00Z');
  return b.getTime() - a.getTime() === 86400000;
}

function prevDayKey(key) {
  const d = new Date(key + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return toDayKey(d);
}

module.exports = { calculateStreaks, toDayKey };
