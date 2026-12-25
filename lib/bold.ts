import type { CSSProperties } from "react";
/** Everything that grows with boldness, for any value from 1 to 10.
    GROUND, DISC and GOLD are also baked into the pictures: change them in tools/bottle.py too, then render again. */
export const GROUND = ["#cfcfcc", "#a6a6a3", "#777775", "#2b2b2a", "#161616", "#000000", "#000000", "#000000", "#000000", "#000000"];
export const DISC = [0.165, 0.2, 0.25, 0.31, 0.38, 0.46, 0.56, 0.7, 0.95, 3]; // radius of the gold disc, in bottle heights
const at = (list: number[], v: number) => { const i = Math.min(8, Math.floor(v) - 1); return list[i] + (list[i + 1] - list[i]) * (v - 1 - i); };
const RGB = [0, 1, 2].map((c) => GROUND.map((h) => parseInt(h.slice(1 + c * 2, 3 + c * 2), 16)));

export const boldVars = (v: number) => ({
  "--bg": `rgb(${RGB.map((c) => Math.round(at(c, v))).join(" ")})`,
  "--r": at(DISC, v).toFixed(3),
  "--w": Math.round(100 + ((v - 1) / 9) * 800),
  "--wd": Math.round(100 - ((v - 1) / 9) * 50),
  "--ink": v < 3.5 || v > 9.4 ? "#000" : "#fff",
}) as CSSProperties;

/** Four quiz answers worth 1 to 4 points each become a score from 1 to 10. */
export const score = (points: number[]) => Math.round(1 + ((points.reduce((a, b) => a + b, 0) - points.length) / (points.length * 3)) * 9);
