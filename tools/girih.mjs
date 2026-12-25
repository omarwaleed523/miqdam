// Draws the star pattern of the MIQDAM label as public/girih.svg, one repeat = 922 x 922. Usage: node tools/girih.mjs
// Geometry measured on the printed label: 12-petal rosettes on a square grid, all lines at multiples of 15 degrees.
import { writeFileSync } from "node:fs";
const A = 461, R = A * Math.cos(Math.PI / 6), E = 38, S = 33;                       // half repeat, strap distance, petal corner, strap width
const rad = (d) => (d * Math.PI) / 180, on = (n, o) => [R * Math.cos(rad(n)) - o * Math.sin(rad(n)), R * Math.sin(rad(n)) + o * Math.cos(rad(n))]; // point on the line with normal n
const W = Math.hypot(R, E) * Math.sin(rad(15) - Math.atan(E / R)), pol = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))];
const straps = [];
for (let n = 0; n < 360; n += 30) for (const d of [1, -1]) {
  const far = n + 30 * d, side = (((far % 360) + 360) % 360) % 90, level = n % 180 === 90;
  let tail;                                                                         // where the strap goes after leaving the rosette
  if (side === 0) tail = [on(n, d * A / 2)];                                        // straight into the neighbour
  else if (n % 180 === 0) tail = [on(n, d * (A - 29)), on(n, d * (A - 29)).map((v, i) => (i ? v + Math.sign(v) * 16.5 : Math.sign(v) * A))];
  else if (level) { const c = on(n, d * (A - 166)), s = Math.sign(c[0]), v = Math.sign(c[1]); tail = [c, [s * (A - 32), v * (A + 170)], [s * A, v * (A + 161)]]; }
  else { const p = on(n, d * A / 2), s = Math.sign(p[0]), v = Math.sign(p[1]); tail = [n % 180 === 60 || n % 180 === 120 ? [s * A, v * (Math.abs(p[1]) - (A - Math.abs(p[0])) / Math.sqrt(3))] : [s * (Math.abs(p[0]) - (A - Math.abs(p[1])) / Math.sqrt(3)), v * A]]; }
  const a = n + 15 * d;                                                             // the petal this strap closes
  straps.push([pol(2 * W, a - 30 * d), on(n, d * E), ...tail]);
}
const path = (p, x = 0, y = 0) => "M" + p.map(([a, b]) => `${(a + A + x).toFixed(1)} ${(b + A + y).toFixed(1)}`).join("L");
// Straps that leave the tile come back on the other side.
const all = straps.flatMap((p) => [-2 * A, 0, 2 * A].flatMap((y) => (p.some(([, b]) => Math.abs(b + y) < A + S) ? [path(p, 0, y)] : [])));
const uses = all.map((d) => `<path d="${d}" stroke="#000" stroke-width="${S + 12}"/><path d="${d}" stroke="#fff" stroke-width="${S}"/>`).join("");
// White straps on nothing: pages and the label use it as a mask, so the colour is chosen there.
writeFileSync(new URL("../public/girih.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${2 * A} ${2 * A}" width="${2 * A}" height="${2 * A}"><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${2 * A}" height="${2 * A}"><g fill="none" stroke-linejoin="miter">${uses}</g></mask><path mask="url(#m)" fill="#fff" d="M0 0h${2 * A}v${2 * A}H0z"/></svg>`);
