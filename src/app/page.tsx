"use client";

import { useState, useCallback } from "react";
import { compile } from "@/lib/compiler/engine";
import { kernels, getKernel } from "@/lib/kernels";
import { downloadZip } from "@/lib/export";
import {
  canBuild,
  incrementBuilds,
  buildsRemaining,
  isPro,
} from "@/lib/freeTier";

// ─── Only free kernels shown to free users ──────────────────────────────────
const FREE_KERNEL_IDS = [
  "sql-to-ts",
  "prisma-to-ts",
  "json-schema-to-ts",
  "graphql-to-ts",
  "openapi-to-client",
];

export default function Home() {
  const [selectedKernelId, setSelectedKernelId] = useState(FREE_KERNEL_IDS[0]);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [filename, setFilename] = useState("output.ts");
  const [error, setError] = useState("");
  const [compiling, setCompiling] = useState(false);
  const [buildCount, setBuildCount] = useState(0);

  const pro = isPro();
  const kernel = getKernel(selectedKernelId)!;
  const availableKernels = pro
    ? kernels
    : kernels.filter((k) => FREE_KERNEL_IDS.includes(k.id));

  const handleKernelChange = useCallback((id: string) => {
    const k = getKernel(id);
    if (k) {
      setSelectedKernelId(id);
      setInput(k.exampleInput);
      setOutput("");
      setError("");
    }
  }, []);

  const handleCompile = useCallback(() => {
    if (!canBuild()) return;
    setCompiling(true);
    setError("");
    try {
      const result = compile(kernel.graph, input);
      setOutput(result.code);
      setFilename(result.filename);
      incrementBuilds();
      setBuildCount((c) => c + 1);
    } catch (e: unknown) {
      setError((e as { message: string }).message || "Compilation failed");
      setOutput("");
    } finally {
      setCompiling(false);
    }
  }, [kernel, input]);

  const handleDownload = useCallback(() => {
    if (!output) return;
    downloadZip(
      [
        {
          filename,
          content: output,
          language: filename.split(".").pop() || "ts",
        },
      ],
      "valoric-build",
    );
  }, [output, filename]);

  const remaining = buildsRemaining();

  return (
    <main className="min-h-screen bg-white">
      {/* Minimal header */}
      <header className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">Valoric</h1>
        {pro ? (
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
            Pro
          </span>
        ) : (
          <a
            href="/api/checkout"
            className="text-xs font-medium text-indigo-600 hover:underline"
          >
            Upgrade to Pro →
          </a>
        )}
      </header>

      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 pt-12 pb-6 text-center">
        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
          {pro ? "All kernels unlocked" : "SQL → TypeScript in seconds"}
        </h2>
        <p className="mt-2 text-gray-500">
          {pro
            ? "Unlimited builds, all languages, ZIP export."
            : "Paste your schema. Get typed code. Free builds: " +
              remaining +
              " left."}
        </p>
      </div>

      {/* Tool */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        {/* Kernel selector */}
        <div className="flex flex-wrap gap-2 mb-4">
          {availableKernels.map((k) => (
            <button
              key={k.id}
              onClick={() => handleKernelChange(k.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                selectedKernelId === k.id
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {k.name}
              {!k.free && !pro && (
                <span className="ml-1 text-amber-500">★</span>
              )}
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-400 mb-4">{kernel.description}</p>

        {/* Input + Output */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Input */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Input
              </span>
              <button
                onClick={() => setInput(kernel.exampleInput)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Reset example
              </button>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 min-h-[300px] w-full rounded-lg border border-gray-200 bg-gray-50 p-4 font-mono text-xs text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-200"
              placeholder={kernel.inputHint}
              spellCheck={false}
            />
          </div>

          {/* Output */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                Output
              </span>
              {output && (
                <button
                  onClick={handleDownload}
                  className="text-xs text-indigo-600 hover:underline"
                >
                  Download ZIP
                </button>
              )}
            </div>
            <div className="flex-1 min-h-[300px] w-full rounded-lg border border-gray-200 bg-gray-50 p-4 font-mono text-xs overflow-auto">
              {error ? (
                <span className="text-red-600">{error}</span>
              ) : output ? (
                <pre className="whitespace-pre text-gray-800">{output}</pre>
              ) : (
                <span className="text-gray-400">
                  Generated code will appear here
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Compile button */}
        <div className="mt-6 flex items-center justify-center gap-4">
          {canBuild() ? (
            <button
              onClick={handleCompile}
              disabled={compiling || !input.trim()}
              className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {compiling ? "Compiling..." : "Generate"}
            </button>
          ) : (
            <a
              href="/api/checkout"
              className="px-6 py-2.5 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors"
            >
              Upgrade to Pro — $29/mo
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
