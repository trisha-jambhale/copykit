"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import type { Variant } from "@/lib/types";

export default function VariantCard({ variant }: { variant: Variant }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(variant.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-[#e5e5e5] rounded-xl p-4 flex flex-col justify-between gap-4 min-h-[100px]">
      <p className="text-sm text-gray-900 leading-relaxed">{variant.text}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{variant.char_count} chars</span>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${
            copied
              ? "bg-green-50 text-green-600"
              : "bg-gray-100 hover:bg-gray-200 text-gray-600"
          }`}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
