/** Four quiz answers worth 1 to 4 points each become a score from 1 to 10. */
export const score = (points: number[]) => Math.round(1 + ((points.reduce((a, b) => a + b, 0) - points.length) / (points.length * 3)) * 9);
