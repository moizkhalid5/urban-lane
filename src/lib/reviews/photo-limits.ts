/** Limits for photos customers add to a review (shared by the review form and the server). */
export const MAX_REVIEW_PHOTOS = 4;
/** Largest photo the server accepts. The form shrinks photos before sending, so they are usually well under 1 MB. */
export const MAX_REVIEW_PHOTO_BYTES = 12 * 1024 * 1024;
/** Longest side, in px, of a review photo as stored (and as the form shrinks it before sending). */
export const REVIEW_PHOTO_EDGE = 1600;
/** Photo types the form offers and the server accepts. */
export const REVIEW_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
