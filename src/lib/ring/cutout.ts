/**
 * In-browser cut-out for the homepage ring (no image editing needed): the photo's plain white background is made
 * transparent, and the figure is framed the same way in every photo, so sizes don't jump as the ring turns.
 * Browser-only (canvas). The photo must come from the shop's own domain, or the canvas can't read its pixels.
 */

/** Frame: a 4:5 portrait, the figure at most 80% of the width and 84% of the height, feet on the same line. */
export const FRAME = { ratio: 4 / 5, width: 0.8, height: 0.84, feet: 0.96 };

/** Plain-white background pixel: r, g and b above 238 and almost no colour (max − min under 14). */
const isNearWhite = (d: Uint8ClampedArray, o: number) => {
  const r = d[o], g = d[o + 1], b = d[o + 2];
  return r > 238 && g > 238 && b > 238 && Math.max(r, g, b) - Math.min(r, g, b) < 14;
};

export type CutOut = {
  /** webp (or png where the browser can't make webp) blob URL; revoke it when it's no longer shown. */
  url: string;
  /** Share of the photo's edge that is plain white (0–1). Under about 0.9 the photo isn't on white. */
  whiteEdge: number;
};

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Couldn't load ${src}`));
    img.src = src;
  });
}

/**
 * Cuts the figure out of a photo on white. Throws when the photo can't be read or isn't on a plain white
 * background (then the caller shows the original photo instead).
 */
export async function cutOutFigure(src: string): Promise<CutOut> {
  const img = await load(src);
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) throw new Error("Empty photo");
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No canvas");
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h); // throws if the photo came from another site without CORS
  const d = data.data;

  // Flood fill from every edge pixel through near-white pixels. White inside the product (logos, stripes)
  // isn't reached, because it doesn't connect to the edge.
  const removed = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0, edgeWhite = 0, edgeCount = 0;
  const seed = (x: number, y: number) => {
    const i = y * w + x;
    edgeCount++;
    if (isNearWhite(d, i * 4)) {
      edgeWhite++;
      if (!removed[i]) {
        removed[i] = 1;
        stack[top++] = i;
      }
    }
  };
  for (let x = 0; x < w; x++) {
    seed(x, 0);
    seed(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    seed(0, y);
    seed(w - 1, y);
  }
  const whiteEdge = edgeCount ? edgeWhite / edgeCount : 0;
  if (whiteEdge < 0.6) throw new Error("Not on a white background");
  while (top > 0) {
    const i = stack[--top];
    const x = i % w;
    const nbrs = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
    for (const n of nbrs) {
      if (n < 0 || n >= w * h || removed[n]) continue;
      if (isNearWhite(d, n * 4)) {
        removed[n] = 1;
        stack[top++] = n;
      }
    }
  }

  // Background fully transparent; on the outline, bright pixels fade by (255 − brightness) / 65, so there's no
  // white halo. Measure the figure as we go.
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4;
      if (removed[i]) {
        d[o + 3] = 0;
        continue;
      }
      const edge =
        (x > 0 && removed[i - 1]) || (x < w - 1 && removed[i + 1]) || (y > 0 && removed[i - w]) || (y < h - 1 && removed[i + w]) ||
        (x > 0 && y > 0 && removed[i - w - 1]) || (x < w - 1 && y > 0 && removed[i - w + 1]) ||
        (x > 0 && y < h - 1 && removed[i + w - 1]) || (x < w - 1 && y < h - 1 && removed[i + w + 1]);
      if (edge) {
        const brightness = (d[o] + d[o + 1] + d[o + 2]) / 3;
        if (brightness > 190) d[o + 3] = Math.round(d[o + 3] * Math.max(0, Math.min(1, (255 - brightness) / 65)));
      }
      if (d[o + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < x0 || y1 < y0) throw new Error("Nothing left after the cut-out");
  ctx.putImageData(data, 0, 0);

  // Frame it: 4:5, figure scaled to fit 80% × 84%, centred, feet on the same line.
  const fw = x1 - x0 + 1, fh = y1 - y0 + 1;
  const outH = Math.min(1100, Math.max(400, Math.round(fh / FRAME.height)));
  const outW = Math.round(outH * FRAME.ratio);
  const scale = Math.min((FRAME.width * outW) / fw, (FRAME.height * outH) / fh);
  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const octx = out.getContext("2d");
  if (!octx) throw new Error("No canvas");
  octx.imageSmoothingQuality = "high";
  octx.drawImage(canvas, x0, y0, fw, fh, (outW - fw * scale) / 2, outH * FRAME.feet - fh * scale, fw * scale, fh * scale);

  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/webp", 0.92));
  if (!blob) throw new Error("Couldn't save the cut-out");
  return { url: URL.createObjectURL(blob), whiteEdge };
}

/** Runs `job` when the browser is idle (or soon, where requestIdleCallback doesn't exist). */
export function whenIdle(job: () => void): () => void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(job, { timeout: 1500 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(job, 60);
  return () => window.clearTimeout(id);
}

/** The photo at about the size the ring shows it (750 px wide; 640 on phones), through the site's image resizer. */
export const ringPhotoSrc = (url: string, width: 640 | 750) => `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=90`;
