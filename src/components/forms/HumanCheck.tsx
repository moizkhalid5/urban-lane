"use client";

import { useEffect, useRef, useState } from "react";

import { getHumanCheck } from "@/app/actions/human-check";

// Must match HUMAN_FIELDS in lib/bot-check (that file is server-only, so the names are repeated here).
const FIELDS = { token: "hc_token", nonce: "hc_nonce", trap: "hc_website" } as const;

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
]);
const W = new Uint32Array(64);

/** First 32 bits of SHA-256 of a short ASCII string (≤ 55 bytes, so one block). Enough to count leading zeros. */
function sha256Head(text: string): number {
  W.fill(0);
  for (let i = 0; i < text.length; i++) W[i >> 2] |= text.charCodeAt(i) << (24 - (i % 4) * 8);
  W[text.length >> 2] |= 0x80 << (24 - (text.length % 4) * 8);
  W[15] = text.length * 8;
  for (let i = 16; i < 64; i++) {
    const a = W[i - 15], b = W[i - 2];
    const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
    const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
    W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
  }
  let a = 0x6a09e667, b = 0xbb67ae85, c = 0x3c6ef372, d = 0xa54ff53a;
  let e = 0x510e527f, f = 0x9b05688c, g = 0x1f83d9ab, h = 0x5be0cd19;
  for (let i = 0; i < 64; i++) {
    const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
    const t1 = (h + S1 + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
    const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
    const t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
    h = g; g = f; f = e; e = (d + t1) | 0;
    d = c; c = b; b = a; a = (t1 + t2) | 0;
  }
  return (0x6a09e667 + a) >>> 0;
}

/**
 * The invisible "are you a person?" check (see lib/bot-check). Put it inside a public form; it adds
 * hidden fields only. `resetKey`: pass the form's result state so every new submission gets a new puzzle.
 *
 * Nothing happens until someone starts using the form (focus, tap or key press), so pages with a form
 * in the footer don't make an extra request or do any work for visitors who never touch it.
 */
export function HumanCheck({ resetKey }: { resetKey?: unknown }) {
  const [token, setToken] = useState("");
  const [nonce, setNonce] = useState("");
  const [active, setActive] = useState(false);
  const [held, setHeld] = useState(0);
  const anchor = useRef<HTMLInputElement>(null);
  // Mirrors of the state for the submit listener, plus the button of a submission waiting for the check.
  const ready = useRef({ nonce: "", at: Infinity });
  const waiting = useRef<HTMLElement | null | undefined>(undefined);

  // Start on first use of the form.
  useEffect(() => {
    const form = anchor.current?.form;
    if (!form || active) return;
    const start = () => setActive(true);
    const events = ["focusin", "pointerdown", "keydown"] as const;
    for (const e of events) form.addEventListener(e, start, { once: true });
    return () => {
      for (const e of events) form.removeEventListener(e, start);
    };
  }, [active]);

  // Someone who fills the form very fast (or with autofill) doesn't get an error: the submission waits
  // until the check is ready and then goes through by itself.
  useEffect(() => {
    const form = anchor.current?.form;
    if (!form) return;
    const onSubmit = (e: SubmitEvent) => {
      if (ready.current.nonce && Date.now() >= ready.current.at) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      waiting.current = e.submitter;
      setActive(true);
      setHeld((n) => n + 1);
    };
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, []);

  useEffect(() => {
    if (waiting.current === undefined || !nonce) return;
    const timer = setTimeout(() => {
      const button = waiting.current;
      waiting.current = undefined;
      anchor.current?.form?.requestSubmit(button instanceof HTMLButtonElement ? button : undefined);
    }, Math.max(0, ready.current.at - Date.now()));
    return () => clearTimeout(timer);
  }, [nonce, held]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    setNonce("");
    ready.current = { nonce: "", at: Infinity };
    getHumanCheck()
      .then((t) => {
        if (cancelled || !t) return;
        // The server refuses answers sooner than 1.5 s after the puzzle was made.
        const at = Date.now() + 1600;
        setToken(t);
        const [salt, , bitsRaw] = t.split(".");
        const bits = Number(bitsRaw);
        let n = 0;
        // Solve in small slices so typing never stutters.
        const step = () => {
          if (cancelled) return;
          const stop = n + 4000;
          for (; n < stop; n++) {
            if (Math.clz32(sha256Head(`${salt}:${n}`)) >= bits) {
              ready.current = { nonce: String(n), at };
              setNonce(String(n));
              return;
            }
          }
          setTimeout(step, 0);
        };
        step();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [active, resetKey]);

  return (
    <>
      <input ref={anchor} type="hidden" name={FIELDS.token} value={token} />
      <input type="hidden" name={FIELDS.nonce} value={nonce} />
      {/* Trap for form-filling bots: people never see or reach this field. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this empty
          <input type="text" name={FIELDS.trap} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}
