const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_LOG_ENTRIES = 200;

export const WEEKLY_GOAL = 5;

// Keys are namespaced per user id so one browser shared by multiple accounts
// (or a fresh sign-up) never inherits another student's local progress data.
const lessonLogKey = (userId) => `skillify:lessonCompletions:${userId}`;
const lastCourseKey = (userId) => `skillify:lastCourse:${userId}`;

export function recordLessonCompletion(userId) {
  if (!userId) return;
  try {
    const log = JSON.parse(localStorage.getItem(lessonLogKey(userId)) || '[]');
    log.push(Date.now());
    localStorage.setItem(lessonLogKey(userId), JSON.stringify(log.slice(-MAX_LOG_ENTRIES)));
  } catch {
    // localStorage unavailable — gamification is cosmetic, safe to skip
  }
}

export function getWeeklyCompletionCount(userId) {
  if (!userId) return 0;
  try {
    const log = JSON.parse(localStorage.getItem(lessonLogKey(userId)) || '[]');
    const cutoff = Date.now() - WEEK_MS;
    return log.filter((ts) => ts >= cutoff).length;
  } catch {
    return 0;
  }
}

export function recordLastCourse(userId, { courseId, courseTitle, lessonId, lessonTitle }) {
  if (!userId) return;
  try {
    localStorage.setItem(
      lastCourseKey(userId),
      JSON.stringify({ courseId, courseTitle, lessonId, lessonTitle })
    );
  } catch {
    // ignore
  }
}

export function getLastCourse(userId) {
  if (!userId) return null;
  try {
    return JSON.parse(localStorage.getItem(lastCourseKey(userId)) || 'null');
  } catch {
    return null;
  }
}
