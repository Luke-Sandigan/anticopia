export type CategoryKey = 'quiz1' | 'quiz2' | 'midterm' | 'final'
export type ScoreCell = { kind: 'score'; value: number } | { kind: 'missing' } | { kind: 'excused' }
export type GradeWeights = Record<CategoryKey, number>
export type GradeScores = Record<CategoryKey, ScoreCell>

const categoryKeys: CategoryKey[] = ['quiz1', 'quiz2', 'midterm', 'final']

export function computeWeighted(scores: GradeScores, weights: GradeWeights): number | null {
  let weightedTotal = 0
  let countedWeight = 0

  for (const category of categoryKeys) {
    const cell = scores[category]
    if (cell.kind !== 'score') continue
    weightedTotal += cell.value * weights[category]
    countedWeight += weights[category]
  }

  if (countedWeight === 0) return null
  return Math.round(weightedTotal / countedWeight)
}
