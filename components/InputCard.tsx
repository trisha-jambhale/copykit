"use client";

import { useState, useRef, useCallback } from "react";
import { Upload, X } from "lucide-react";
import type { GenerateRequest } from "@/lib/types";

const UI_ELEMENTS = [
  { value: "auto-detect", label: "Auto-detect" },
  { value: "button-label", label: "Button label" },
  { value: "confirmation-dialog", label: "Confirmation dialog" },
  { value: "tooltip", label: "Tooltip" },
  { value: "error-message", label: "Error message" },
  { value: "empty-state", label: "Empty state" },
];

const TONES = [
  { value: "Direct", label: "Direct" },
  { value: "Friendly", label: "Friendly" },
  { value: "Professional", label: "Professional" },
  { value: "Reassuring", label: "Reassuring" },
  { value: "Playful", label: "Playful" },
];

interface Props {
  onGenerate: (data: GenerateRequest) => void;
  loading: boolean;
}

export default function InputCard({ onGenerate, loading }: Props) {
  const [image, setImage] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [uiElement, setUiElement] = useState("auto-detect");
  const [tone, setTone] = useState("Direct");
  const [maxChars, setMaxChars] = useState(40);
  const [productContext, setProductContext] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => setImage(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      const imageItem = Array.from(e.clipboardData.items).find((item) =>
        item.type.startsWith("image/")
      );
      if (!imageItem) return;
      e.preventDefault();
      const file = imageItem.getAsFile();
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleMaxChars = (raw: string) => {
    const n = parseInt(raw, 10);
    if (isNaN(n)) return;
    setMaxChars(Math.min(200, Math.max(5, n)));
  };

  const handleGenerate = () => {
    if (!description.trim() && !image) {
      setValidationError("Add a screenshot or describe the element to continue.");
      return;
    }
    setValidationError(null);
    onGenerate({ uiElement, description, tone, maxChars, productContext, image });
  };

  return (
    <div className="w-full max-w-[720px] px-4" onPaste={handlePaste}>
      <div className="bg-white border border-[#e5e5e5] rounded-xl p-6 space-y-5">
        <p className="text-sm text-gray-400">
          Upload a screenshot, describe the element, or both.
        </p>

        {/* Image upload + textarea */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Upload zone */}
          <div>
            {image ? (
              <div className="relative h-36 rounded-lg overflow-hidden border border-[#e5e5e5] bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt="Uploaded screenshot"
                  className="w-full h-full object-contain"
                />
                <button
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
                  aria-label="Remove image"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <label
                className={`flex flex-col items-center justify-center h-36 border-2 border-dashed rounded-lg cursor-pointer transition-colors select-none ${
                  isDragging
                    ? "border-gray-400 bg-gray-50"
                    : "border-[#e5e5e5] hover:border-gray-300 hover:bg-gray-50"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <Upload size={20} className="text-gray-300 mb-2" />
                <span className="text-xs text-gray-400 text-center leading-relaxed">
                  Click, drag &amp; drop,
                  <br />
                  or paste
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) processFile(file);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>

          {/* Description textarea */}
          <div className="flex flex-col">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Or describe the element
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="e.g. A button that saves the user's draft and returns to the project overview"
              className="flex-1 px-3 py-2 text-sm border border-[#e5e5e5] rounded-[6px] resize-none focus:outline-none focus:border-gray-400 placeholder:text-gray-300 h-full"
            />
          </div>
        </div>

        {/* UI element / Tone / Max chars */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_90px] gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              UI element
            </label>
            <select
              value={uiElement}
              onChange={(e) => setUiElement(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#e5e5e5] rounded-[6px] bg-white focus:outline-none focus:border-gray-400"
            >
              {UI_ELEMENTS.map((el) => (
                <option key={el.value} value={el.value}>
                  {el.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#e5e5e5] rounded-[6px] bg-white focus:outline-none focus:border-gray-400"
            >
              {TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Max chars
            </label>
            <input
              type="number"
              value={maxChars}
              onChange={(e) => handleMaxChars(e.target.value)}
              min={5}
              max={200}
              className="w-full px-3 py-2 text-sm border border-[#e5e5e5] rounded-[6px] focus:outline-none focus:border-gray-400"
            />
          </div>
        </div>

        {/* Product context */}
        <input
          type="text"
          value={productContext}
          onChange={(e) => setProductContext(e.target.value)}
          placeholder="Product context (optional) — e.g. B2B SaaS for logistics teams, friendly brand voice"
          className="w-full px-3 py-2 text-sm border border-[#e5e5e5] rounded-[6px] focus:outline-none focus:border-gray-400 placeholder:text-gray-300"
        />

        {validationError && (
          <p className="text-red-500 text-sm">{validationError}</p>
        )}

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-3 bg-black text-white text-sm font-medium rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Generating…" : "Generate variants"}
        </button>
      </div>
    </div>
  );
}
