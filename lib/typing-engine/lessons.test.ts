import test from 'node:test';
import assert from 'node:assert/strict';
import { JOURNEY_LEVELS, isLessonUnlocked, isLevelUnlocked } from './lessons';
import type { JourneyProgressMap } from '@/types/typing';

test('level 1 is always unlocked and level 2 starts locked', () => {
  const emptyProgress: JourneyProgressMap = {};
  assert.equal(isLevelUnlocked(1, emptyProgress).unlocked, true);
  assert.equal(isLevelUnlocked(2, emptyProgress).unlocked, false);
  assert.equal(isLessonUnlocked('l1-1', emptyProgress), true);
  assert.equal(isLessonUnlocked('l1-2', emptyProgress), false);
});

test('level 2 remains locked if level 1 lessons are completed below required accuracy', () => {
  const lowAccProgress: JourneyProgressMap = {};
  for (const lesson of JOURNEY_LEVELS[0].lessons) {
    lowAccProgress[lesson.id] = {
      lessonId: lesson.id,
      completed: true,
      bestWpm: 30,
      bestAccuracy: 82, // below 90% required for level 2
      score: 550,
      stars: 1,
      attempts: 1,
      lastPracticedAt: new Date().toISOString(),
    };
  }
  const check = isLevelUnlocked(2, lowAccProgress);
  assert.equal(check.unlocked, false);
});

test('level 2 unlocks once level 1 meets completion, WPM, and accuracy requirements', () => {
  const passingProgress: JourneyProgressMap = {};
  for (const lesson of JOURNEY_LEVELS[0].lessons) {
    passingProgress[lesson.id] = {
      lessonId: lesson.id,
      completed: true,
      bestWpm: 28,
      bestAccuracy: 94,
      score: 820,
      stars: 2,
      attempts: 1,
      lastPracticedAt: new Date().toISOString(),
    };
  }
  assert.equal(isLevelUnlocked(2, passingProgress).unlocked, true);
  assert.equal(isLessonUnlocked('l2-1', passingProgress), true);
  assert.equal(isLessonUnlocked('l2-2', passingProgress), false);
});
