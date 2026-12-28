import type { CSSProperties } from 'react';

const TONES = 6;
const normalize = (subject: string) => subject.trim().toLowerCase();

/** Unique subjects in the order they first appear, ignoring capitals. */
export function uniqueSubjects(subjects: string[]): string[] {
  return [...new Set(subjects.map(normalize))];
}

/**
 * Sets `--tone` for the `.subject-fill` and `.subject-dot` classes. Colours go
 * by position in `order`, so the first six subjects never share one and adding
 * a subject does not repaint the others. An unknown subject stays grey.
 */
export function subjectStyle(subject: string, order: string[]): CSSProperties {
  const index = order.indexOf(normalize(subject));
  const tone = index === -1 ? 'rgb(var(--line-strong))' : `var(--subject-${(index % TONES) + 1})`;
  return { '--tone': tone } as CSSProperties;
}
