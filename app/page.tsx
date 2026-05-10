"use client";

import { useRef, useState } from "react";
import Header from "@/components/Header";
import InputCard from "@/components/InputCard";
import OutputArea from "@/components/OutputArea";
import type { GenerateRequest, GenerateResponse } from "@/lib/types";

export default function Home() {
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastRequest = useRef<GenerateRequest | null>(null);

  const runGenerate = async (data: GenerateRequest) => {
    lastRequest.current = data;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Something went wrong. Please try again.");
        return;
      }

      setResult(json as GenerateResponse);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastRequest.current) runGenerate(lastRequest.current);
  };

  return (
    <main className="flex flex-col items-center pb-20">
      <Header />

      <InputCard onGenerate={runGenerate} loading={loading} />

      {loading && (
        <div className="mt-10 flex items-center gap-3 text-gray-400 text-sm">
          <span className="inline-block w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
          Generating your variants…
        </div>
      )}

      {error && !loading && (
        <div className="mt-6 w-full max-w-[720px] px-4">
          <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={handleRetry}
              className="ml-6 shrink-0 text-sm font-medium text-red-700 underline underline-offset-2 hover:no-underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {result && !loading && <OutputArea result={result} />}
    </main>
  );
}
