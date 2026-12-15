import "server-only";
import path from "path";
import sharp from "sharp";
import { deleteFile, saveFile, UploadFolderError } from "@/lib/storage";
import { MAX_REVIEW_PHOTO_BYTES, MAX_REVIEW_PHOTOS, REVIEW_PHOTO_EDGE, REVIEW_PHOTO_TYPES } from "./photo-limits";

/** Review photo files are named "review-…", so removing a review photo can never delete any other photo of the shop. */
const REVIEW_FILE_PREFIX = "review-";

export type SavedReviewPhoto = { url: string; width: number | null; height: number | null };

/** A problem with a customer's photo, worded for the customer. */
export class ReviewPhotoError extends Error {}

/**
 * Every customer photo is re-encoded (never saved as sent): turned the right way up, shrunk to
 * REVIEW_PHOTO_EDGE, saved as WebP. Re-encoding also drops everything hidden in the file, such as the
 * phone's GPS location and camera details, so a photo taken at home never reveals where the customer lives.
 */
async function prepare(input: Buffer): Promise<{ buffer: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(input, { failOn: "error" })
    .rotate()
    .resize({ width: REVIEW_PHOTO_EDGE, height: REVIEW_PHOTO_EDGE, fit: "inside", withoutEnlargement: true })
    .toColorspace("srgb")
    .webp({ quality: 86, effort: 4 })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, width: info.width, height: info.height };
}

/** Checks the customer's photos before anything is saved. Returns a message for the customer, or null. */
export function checkReviewPhotos(files: File[]): string | null {
  if (files.length > MAX_REVIEW_PHOTOS) return `Please add up to ${MAX_REVIEW_PHOTOS} photos.`;
  for (const f of files) {
    if (f.size === 0) return "One of the photos is empty. Please choose it again.";
    if (f.size > MAX_REVIEW_PHOTO_BYTES) return `Each photo can be up to ${MAX_REVIEW_PHOTO_BYTES / 1024 / 1024} MB.`;
    if (f.type && !REVIEW_PHOTO_TYPES.includes(f.type)) return "Please add photos as JPG, PNG or WebP.";
  }
  return null;
}

/** Re-encodes and saves the photos. All or nothing: if one can't be read or saved, none are kept. */
export async function saveReviewPhotos(files: File[]): Promise<SavedReviewPhoto[]> {
  const prepared: { buffer: Buffer; width: number; height: number }[] = [];
  for (const f of files) {
    try {
      prepared.push(await prepare(Buffer.from(await f.arrayBuffer())));
    } catch {
      throw new ReviewPhotoError("We couldn't read one of the photos. Please try a JPG or PNG photo.");
    }
  }
  const saved: SavedReviewPhoto[] = [];
  try {
    for (const p of prepared) {
      const file = await saveFile(p.buffer, "photo.webp", { prefix: REVIEW_FILE_PREFIX });
      saved.push({ url: file.url, width: p.width, height: p.height });
    }
  } catch (err) {
    await deleteReviewPhotoFiles(saved.map((s) => s.url));
    console.error("[reviews] Saving review photos failed.", err);
    throw new ReviewPhotoError(
      err instanceof UploadFolderError ? "Photos can't be added at the moment. Please send your review without them." : "We couldn't save your photos. Please try again.",
    );
  }
  return saved;
}

/** Deletes review photo files ("/uploads/review-…" only) from the photos folder. Never throws. */
export async function deleteReviewPhotoFiles(urls: string[]): Promise<void> {
  for (const url of urls) {
    const m = /^\/uploads\/([\w.-]+)$/.exec(url);
    if (!m || path.basename(m[1]) !== m[1] || !m[1].startsWith(REVIEW_FILE_PREFIX)) continue;
    await deleteFile(m[1]).catch((err) => console.error("[reviews] Couldn't delete a review photo file.", err));
  }
}
