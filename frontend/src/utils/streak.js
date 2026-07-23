const LESSON_LOG_KEY = 'skillify:lessonCompletions';
const LAST_COURSE_KEY = 'skillify:lastCourse';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_LOG_ENTRIES = 200;

export const WEEKLY_GOAL = 5;

export function recordLessonCompletion() {
  try {
    const log = JSON.parse(localStorage.getItem(LESSON_LOG_KEY) || '[]');
    log.push(Date.now());
    localStorage.setItem(LESSON_LOG_KEY, JSON.stringify(log.slice(-MAX_LOG_ENTRIES)));
  } catch {
    // localStorage unavailable — gamification is cosmetic, safe to skip
  }
}

export function getWeeklyCompletionCount() {
  try {
    const log = JSON.parse(localStorage.getItem(LESSON_LOG_KEY) || '[]');
    const cutoff = Date.now() - WEEK_MS;
    return log.filter((ts) => ts >= cutoff).length;
  } catch {
    return 0;
  }
}

export function recordLastCourse({ courseId, courseTitle, lessonId, lessonTitle }) {
  try {
    localStorage.setItem(
      LAST_COURSE_KEY,
      JSON.stringify({ courseId, courseTitle, lessonId, lessonTitle })
    );
  } catch {
    // ignore
  }
}

export function getLastCourse() {
  try {
    return JSON.parse(localStorage.getItem(LAST_COURSE_KEY) || 'null');
  } catch {
    return null;
  }
}
