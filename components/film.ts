const NEAR = 7;
/** A strip of numbered pictures drawn on a canvas, for things that turn or open under a finger.
    Files are kept packed. Only those near the one on screen are unpacked, in the background, so drawing never holds up a finger and a phone holds about 15 at a time. */
export class Film {
  private files: (Blob | null)[] = [];
  private pics = new Map<number, ImageBitmap | null>();
  private want: number[] = [];
  private busy = 0;
  private g: CanvasRenderingContext2D;
  /** `onLoad` runs whenever a better picture may be ready: draw again if something is waiting for it. */
  constructor(canvas: HTMLCanvasElement, private dir: string, private count: number, private onLoad: () => void) { this.g = canvas.getContext("2d")!; }
  /** Fetches these pictures in this order, ten at a time. A new call goes first and drops what the last one had not started. */
  load(ns: number[]) { this.want = ns; this.next(); }
  private next() {
    while (this.busy < 10 && this.want.length) {
      const n = this.want.shift()!; if (n < 0 || n >= this.count || n in this.files) continue;
      this.files[n] = null; this.busy++;
      fetch(`/b/${this.dir}/${n}.webp`).then((r) => r.ok ? r.blob() : Promise.reject()).then((b) => { this.files[n] = b; this.onLoad(); }).catch(() => { delete this.files[n]; }) // may be asked for again
        .then(() => { this.busy--; this.next(); });
    }
  }
  private unpack(n: number) {
    const file = this.files[n]; if (!file || this.pics.has(n)) return;
    this.pics.set(n, null);
    createImageBitmap(file).then((p) => { if (!this.pics.has(n)) return p.close(); this.pics.set(n, p); this.onLoad(); }, () => { this.pics.delete(n); });
  }
  /** Draws picture `n`, or the nearest one that is ready. False: nothing to show yet. */
  draw(n: number) {
    for (let d = 0; d <= NEAR; d++) { this.unpack(n - d); this.unpack(n + d); }
    let best = -1;
    for (const [i, p] of this.pics) if (p && (best < 0 || Math.abs(i - n) < Math.abs(best - n))) best = i;
    for (const [i, p] of this.pics) if (i !== best && Math.abs(i - n) > NEAR) { p?.close(); this.pics.delete(i); }
    if (best < 0) return false;
    this.g.drawImage(this.pics.get(best)!, 0, 0, this.g.canvas.width, this.g.canvas.height);
    return true;
  }
}
export const LARGE = "(min-width:900px)";
