import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAccuracy,
  calculateCpm,
  calculateLessonScore,
  calculateNetWpm,
  calculateWpm,
  evaluateTypingInput,
  normalizeTargetText,
} from './metrics';

test('normalizeTargetText preserves paragraphs and punctuation while cleaning CRLF', () => {
  const raw = 'Primeira linha.\r\n\r\n\r\nSegunda linha, com pontuação!';
  assert.equal(normalizeTargetText(raw), 'Primeira linha.\n\nSegunda linha, com pontuação!');
});

test('evaluateTypingInput tracks correct, incorrect, cursor, and completion accurately', () => {
  const target = 'abc de';
  const eval1 = evaluateTypingInput(target, 'abx ');
  assert.deepEqual(eval1.statuses, [
    'correct',
    'correct',
    'incorrect',
    'correct',
    'pending',
    'pending',
  ]);
  assert.equal(eval1.correctChars, 3);
  assert.equal(eval1.incorrectChars, 1);
  assert.equal(eval1.cursorIndex, 4);
  assert.equal(eval1.wordsTyped, 1);
  assert.equal(eval1.isComplete, false);

  const eval2 = evaluateTypingInput(target, 'abc de');
  assert.equal(eval2.correctChars, 6);
  assert.equal(eval2.incorrectChars, 0);
  assert.equal(eval2.progressPercent, 100);
  assert.equal(eval2.isComplete, true);
});

test('calculateWpm, calculateNetWpm, and calculateCpm return accurate rates', () => {
  // 250 correct characters in 60 seconds = 50 WPM, 250 CPM
  assert.equal(calculateWpm(250, 60), 50);
  assert.equal(calculateCpm(250, 60), 250);
  // 0 seconds yields 0 safely
  assert.equal(calculateWpm(100, 0), 0);
  // Net WPM penalizes uncorrected errors
  assert.equal(calculateNetWpm(245, 5, 60), 45);
});

test('calculateAccuracy bounds values between 0 and 100', () => {
  assert.equal(calculateAccuracy(0, 0), 100);
  assert.equal(calculateAccuracy(95, 100), 95);
  assert.equal(calculateAccuracy(97, 100), 97);
  assert.equal(calculateAccuracy(120, 100), 100);
});

test('calculateLessonScore awards stars based on targets', () => {
  const high = calculateLessonScore(60, 99, 40, 95);
  assert.equal(high.stars, 3);
  assert.ok(high.score >= 800);

  const low = calculateLessonScore(10, 70, 40, 95);
  assert.equal(low.stars, 0);
});
