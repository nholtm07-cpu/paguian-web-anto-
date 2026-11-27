export const MIN_COUNT = 1;
export const MAX_COUNT = 10;

const NUMBER_WORDS_ES: Record<number, string> = {
  1: 'Uno',
  2: 'Dos',
  3: 'Tres',
  4: 'Cuatro',
  5: 'Cinco',
  6: 'Seis',
  7: 'Siete',
  8: 'Ocho',
  9: 'Nueve',
  10: 'Diez',
};

/**
 * Toggles completion state for a routine step number.
 */
export function toggleRoutineStep(
  completedSteps: number[],
  stepNumber: number
): number[] {
  if (completedSteps.includes(stepNumber)) {
    return completedSteps.filter((step) => step !== stepNumber);
  }
  return [...completedSteps, stepNumber].sort((a, b) => a - b);
}

/**
 * Computes progress statistics for the 5-step visual routine checklist.
 */
export function getRoutineProgress(completedSteps: number[], totalSteps: number) {
  const safeTotal = Math.max(1, totalSteps);
  const completedCount = completedSteps.filter(
    (step) => step >= 1 && step <= safeTotal
  ).length;
  const percentage = Math.round((completedCount / safeTotal) * 100);
  return {
    completedCount,
    totalSteps: safeTotal,
    percentage,
    isComplete: completedCount === safeTotal,
  };
}

/**
 * Clamps a numeric quantity strictly to the 1..10 educational counting range.
 */
export function clampCountingNumber(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_COUNT;
  }
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value)));
}

/**
 * Returns the Spanish word and singular/plural object label for a number 1..10.
 */
export function describeQuantityEs(count: number): {
  value: number;
  word: string;
  objectsLabel: string;
} {
  const clamped = clampCountingNumber(count);
  return {
    value: clamped,
    word: NUMBER_WORDS_ES[clamped],
    objectsLabel: clamped === 1 ? '1 objeto' : `${clamped} objetos`,
  };
}
