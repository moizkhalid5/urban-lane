import Link from "next/link";

/**
 * A line of guide text: "[words](/path)" becomes a link (shop pages only), and {flat} / {freeOver} are
 * replaced with the delivery charge and free-delivery threshold from Admin → Settings.
 */
export function GuideText({ text, flat, freeOver }: { text: string; flat: string; freeOver: string }) {
  const filled = text.replace(/\{flat\}/g, flat).replace(/\{freeOver\}/g, freeOver);
  const parts = filled.split(/(\[[^\]]+\]\(\/[^)\s]*\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
        return m ? (
          <Link key={i} href={m[2]}>
            {m[1]}
          </Link>
        ) : (
          part
        );
      })}
    </>
  );
}

/** The same text without link markup, for structured data and plain-text copies. */
export function plainGuideText(text: string, flat: string, freeOver: string) {
  return text
    .replace(/\{flat\}/g, flat)
    .replace(/\{freeOver\}/g, freeOver)
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, "$1");
}
