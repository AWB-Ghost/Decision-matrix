import { describe, expect, it } from 'vitest';
import { DIMENSIONS, QUESTIONS, focusAreas, levelFor, scoreAnswers } from '@/lib/assessment';

const all = (pick: (q: (typeof QUESTIONS)[number]) => number) => Object.fromEntries(QUESTIONS.map((q) => [q.id, pick(q)]));
const byScore = (s: number) => all((q) => q.options.findIndex((o) => o.score === s));

describe('assessment', () => {
  it('has 18 questions, three per skill, four options scored 0–3 each', () => {
    expect(QUESTIONS).toHaveLength(18);
    for (const d of DIMENSIONS) expect(QUESTIONS.filter((q) => q.dimension === d.id)).toHaveLength(3);
    for (const q of QUESTIONS) expect(q.options.map((o) => o.score).sort()).toEqual([0, 1, 2, 3]);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(18);
  });
  it('scores best and worst answers 100 and 0', () => {
    expect(scoreAnswers(byScore(3))?.overall).toBe(100);
    expect(scoreAnswers(byScore(0))?.overall).toBe(0);
  });
  it('refuses incomplete answers', () => {
    const a = byScore(2);
    delete a[QUESTIONS[4].id];
    expect(scoreAnswers(a)).toBeNull();
  });
  it('finds the lowest skills to focus on', () => {
    const a = byScore(3);
    for (const q of QUESTIONS.filter((x) => x.dimension === 'measure' || x.dimension === 'invest')) a[q.id] = q.options.findIndex((o) => o.score === 0);
    const r = scoreAnswers(a)!;
    expect(focusAreas(r.scores).map((d) => d.id).sort()).toEqual(['invest', 'measure']);
  });
  it('levels', () => {
    expect(levelFor(20).id).toBe('start');
    expect(levelFor(55).id).toBe('build');
    expect(levelFor(80).id).toBe('strong');
  });
});
