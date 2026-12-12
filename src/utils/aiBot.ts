import { ANIMALS, TRAIT_OPTIONS, animalMatchesTrait } from '../data/animals';
import { Animal, TraitQuestion } from '../types/game';

export interface AiTurnDecision {
  type: 'question' | 'guess';
  question?: TraitQuestion;
  guessAnimalId?: string;
}

export function pickRandomAnimalId(): string {
  const idx = Math.floor(Math.random() * ANIMALS.length);
  return ANIMALS[idx].id;
}

export function filterCandidatesByAnswer(
  candidateIds: string[],
  question: TraitQuestion,
  answer: boolean,
): string[] {
  return candidateIds.filter((id) => {
    const animal = ANIMALS.find((a) => a.id === id);
    if (!animal) return false;
    return animalMatchesTrait(animal, question) === answer;
  });
}

export function computeAiTurnDecision(
  candidateIds: string[],
  askedKeys: Set<string>,
  difficulty: 'casual' | 'smart',
): AiTurnDecision {
  // If narrowed down to 1 animal, make the winning guess!
  if (candidateIds.length <= 1) {
    return {
      type: 'guess',
      guessAnimalId: candidateIds[0] ?? pickRandomAnimalId(),
    };
  }

  const candidateAnimals: Animal[] = candidateIds
    .map((id) => ANIMALS.find((a) => a.id === id))
    .filter((a): a is Animal => Boolean(a));

  // Score every unasked trait by how evenly it partitions remaining candidates
  const scoredOptions: { question: TraitQuestion; score: number; yesCount: number; noCount: number }[] = [];

  for (const option of TRAIT_OPTIONS) {
    const key = `${option.category}:${option.value}`;
    if (askedKeys.has(key)) continue;

    let yesCount = 0;
    for (const animal of candidateAnimals) {
      if (animalMatchesTrait(animal, { category: option.category, value: option.value })) {
        yesCount++;
      }
    }
    const noCount = candidateAnimals.length - yesCount;
    // Skip questions that don't eliminate anything
    if (yesCount === 0 || noCount === 0) continue;

    // Ideal split has balance = 0 (exact 50/50 split)
    const imbalance = Math.abs(yesCount - noCount);
    scoredOptions.push({
      question: { category: option.category, value: option.value },
      score: imbalance,
      yesCount,
      noCount,
    });
  }

  // If no distinguishing question remains, guess from remaining candidates
  if (scoredOptions.length === 0) {
    const pick = candidateIds[Math.floor(Math.random() * candidateIds.length)];
    return { type: 'guess', guessAnimalId: pick };
  }

  scoredOptions.sort((a, b) => a.score - b.score);

  if (difficulty === 'smart') {
    // Pick among the top-tied optimal questions for natural variety
    const bestScore = scoredOptions[0].score;
    const tiedBest = scoredOptions.filter((s) => s.score <= bestScore + 1);
    const chosen = tiedBest[Math.floor(Math.random() * tiedBest.length)];
    return { type: 'question', question: chosen.question };
  } else {
    // Casual mode picks randomly among top 6 useful traits
    const pool = scoredOptions.slice(0, Math.min(6, scoredOptions.length));
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return { type: 'question', question: chosen.question };
  }
}
