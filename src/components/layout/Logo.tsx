import { cn } from "@/lib/utils";

/** The brand's burgundy (sampled from the logo artwork). */
export const LOGO_COLOUR = "#4d1020";

/**
 * The "urban lane" wordmark. The artwork is a transparent mask (public/images/brand), painted with the
 * text colour, so the same file shows burgundy on white and white over dark banners. Set the size with a
 * height class; the width follows. A replaced logo needs a new file name (-v2…): /images is cached 30 days.
 */
export function Logo({ className }: { className?: string }) {
  const mask = "url(/images/brand/urban-lane-logo-v2.png) center / contain no-repeat";
  return (
    <span
      aria-hidden
      className={cn("block aspect-[720/134] bg-current", className)}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
