import Image from "next/image";
import Link from "next/link";
import type { GuidePhoto } from "@/lib/guides/photos";
import { readMinutes, type GuideArticle } from "@/lib/guides/articles";
import { PHOTO_QUALITY } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Pieces of the journal (/guides): photos with their credits, article cards and share links. Headings use
 * the serif .journal-serif (globals.css), so the page wrapper must add the Playfair font's variable class.
 */

/** Small spaced capitals above headings ("The short answer", "Sizing · 3 min read"). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted", className)}>{children}</p>;
}

const creditLink = "underline decoration-ink/25 underline-offset-2 transition-colors hover:text-ink hover:decoration-ink";

/** "Photo: name / library", linked to the photo's own page, with the licence where it asks for credit. */
export function PhotoCredit({ photo }: { photo: GuidePhoto }) {
  const c = photo.credit;
  return (
    <span>
      Photo:{" "}
      <a href={c.sourceUrl} target="_blank" rel="noopener nofollow" className={creditLink}>
        {c.name}
      </a>{" "}
      / {c.source}
      {c.licenseUrl && (
        <>
          ,{" "}
          <a href={c.licenseUrl} target="_blank" rel="license noopener nofollow" className={creditLink}>
            {c.license}
          </a>
        </>
      )}
    </span>
  );
}

/**
 * A photo with its caption and credit. With `frame` (aspect-ratio classes) the photo fills that shape,
 * cropped around `photo.position`; without it the whole photo shows at its own shape.
 */
export function GuideFigure({
  photo,
  sizes,
  frame,
  priority,
  className,
}: {
  photo: GuidePhoto;
  sizes: string;
  frame?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <figure className={className}>
      {frame ? (
        <div className={cn("relative overflow-hidden rounded-2xl bg-line-soft", frame)}>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={sizes}
            quality={PHOTO_QUALITY}
            priority={priority}
            className="object-cover"
            style={photo.position ? { objectPosition: photo.position } : undefined}
          />
        </div>
      ) : (
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={sizes}
          quality={PHOTO_QUALITY}
          priority={priority}
          className="h-auto w-full rounded-2xl bg-line-soft"
        />
      )}
      <figcaption className="mt-3 text-[13px] leading-relaxed text-ink-muted">
        {photo.caption && <span className="text-ink-soft">{photo.caption} </span>}
        <PhotoCredit photo={photo} />
      </figcaption>
    </figure>
  );
}

/** An article's card: cover photo, topic and reading time, title and the short answer. */
export function GuideCard({
  guide,
  summary,
  sizes,
  className,
}: {
  guide: GuideArticle;
  summary: string;
  sizes: string;
  className?: string;
}) {
  return (
    <Link href={`/guides/${guide.slug}`} className={cn("group block", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line-soft">
        <Image
          src={guide.cover.src}
          alt=""
          fill
          sizes={sizes}
          quality={PHOTO_QUALITY}
          className="object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.04]"
          style={guide.cover.position ? { objectPosition: guide.cover.position } : undefined}
        />
      </div>
      <Eyebrow className="mt-4">
        {guide.topic} <span aria-hidden>·</span> {readMinutes(guide)} min read
      </Eyebrow>
      <h3 className="journal-serif mt-2 text-[22px] leading-snug text-ink decoration-1 underline-offset-[5px] group-hover:underline">
        {guide.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{summary}</p>
    </Link>
  );
}

const shareButton =
  "inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[13px] font-medium text-ink transition-colors hover:border-ink";

/** Share an article on WhatsApp or Facebook (plain links: nothing loads until they're tapped). */
export function ShareLinks({ title, url, className }: { title: string; url: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="mr-1 text-[13px] text-ink-muted">Share</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={shareButton}>
        {/* WhatsApp glyph (Simple Icons, CC0) */}
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
        WhatsApp
      </a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className={shareButton}>
        {/* Facebook glyph (Simple Icons, CC0) */}
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
        </svg>
        Facebook
      </a>
    </div>
  );
}
