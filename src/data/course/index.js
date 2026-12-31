import { chapter1 } from './chapter1.js';
import { chapter2 } from './chapter2.js';
import { chapter3 } from './chapter3.js';
import { chapter4 } from './chapter4.js';
import { chapter5 } from './chapter5.js';
import { chapter6 } from './chapter6.js';
import { chapter7 } from './chapter7.js';
import { chapter8 } from './chapter8.js';

export const chapters = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7, chapter8];

export const allLessons = chapters.flatMap((chapter) =>
  chapter.lessons.map((lesson, index) => ({
    ...lesson,
    chapterId: chapter.id,
    chapterNumber: chapter.number,
    chapterTitle: chapter.title,
    chapterTitleEn: chapter.titleEn,
    chapterAccent: chapter.accent,
    chapterIcon: chapter.icon,
    index,
  })),
);

export const totalLessons = allLessons.length;
export const totalMinutes = allLessons.reduce((sum, l) => sum + l.minutes, 0);

export const quizBank = allLessons.flatMap((lesson) =>
  (lesson.quiz || []).map((q, qi) => ({
    ...q,
    id: `${lesson.id}-q${qi + 1}`,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    chapterId: lesson.chapterId,
    chapterNumber: lesson.chapterNumber,
    chapterTitle: lesson.chapterTitle,
  })),
);

export function getChapter(chapterId) {
  return chapters.find((c) => c.id === chapterId);
}

export function getLesson(lessonId) {
  const lesson = allLessons.find((l) => l.id === lessonId);
  if (!lesson) return null;
  const chapter = getChapter(lesson.chapterId);
  return { ...lesson, chapter };
}

export function getChapterLessons(chapterId) {
  return allLessons.filter((l) => l.chapterId === chapterId);
}

export function getAdjacentLessons(lessonId) {
  const idx = allLessons.findIndex((l) => l.id === lessonId);
  return {
    prev: idx > 0 ? allLessons[idx - 1] : null,
    next: idx >= 0 && idx < allLessons.length - 1 ? allLessons[idx + 1] : null,
  };
}

export const levels = ['入门', '进阶', '实战'];
