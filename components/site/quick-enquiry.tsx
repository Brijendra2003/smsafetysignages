"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { whatsappLink } from "@/lib/site";

/** Newsletter-style box from the reference footer; sends the visitor's requirement to WhatsApp. */
export function QuickEnquiry({ whatsapp }: { whatsapp: string }) {
  const [text, setText] = useState("");
  return (
    <form
      className="mt-4 flex overflow-hidden rounded-md border border-sand-300 bg-white focus-within:border-clay-500"
      onSubmit={(e) => {
        e.preventDefault();
        const msg = text.trim() ? `Hi SM Safety, I need: ${text.trim()}` : undefined;
        window.open(whatsappLink(whatsapp, msg), "_blank", "noopener,noreferrer");
      }}
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. 50 exit signs for Pune"
        aria-label="What do you need?"
        className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-brand-900 outline-none placeholder:text-ink-400"
      />
      <button className="grid h-11 w-12 shrink-0 place-items-center bg-clay-600 text-white transition hover:bg-clay-700" aria-label="Send on WhatsApp">
        <Send className="size-4" />
      </button>
    </form>
  );
}
