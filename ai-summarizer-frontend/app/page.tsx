"use client";
import { useState } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    if (!text) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("text", text);

    const res = await fetch("http://127.0.0.1:8000/summarize/", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setSummary(data.summary);
    setLoading(false);
  };

  const handleFileUpload = async () => {
    if (!file) return;
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://127.0.0.1:8000/summarize-pdf/", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setSummary(data.summary);
    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-slate-900 to-black text-white px-6 py-10">

      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          AI Summarizer
        </h1>
        <p className="text-gray-400 mt-3 text-lg">
          Transform long content into clear insights instantly
        </p>
      </div>

      {/* MAIN GRID */}
      <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">

        {/* INPUT CARD */}
        <div className="backdrop-blur-lg bg-white/10 border border-white/10 rounded-2xl p-6 shadow-xl">

          <h2 className="text-xl font-semibold mb-4">Input</h2>

          <textarea
            className="w-full p-4 rounded-xl bg-black/30 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={8}
            placeholder="Paste your text here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <div className="flex flex-col gap-3 mt-4">

            <button
              onClick={handleSummarize}
              className="bg-gradient-to-r from-blue-500 to-purple-600 py-2 rounded-xl hover:scale-105 transition"
            >
               Summarize Text
            </button>

            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm text-gray-300"
            />

            <button
              onClick={handleFileUpload}
              className="bg-gradient-to-r from-green-400 to-emerald-600 py-2 rounded-xl hover:scale-105 transition"
            >
               Summarize PDF
            </button>

          </div>
        </div>

        {/* OUTPUT CARD */}
        <div className="backdrop-blur-lg bg-white/10 border border-white/10 rounded-2xl p-6 shadow-xl flex flex-col">

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Summary</h2>

            {summary && (
              <button
                onClick={copyToClipboard}
                className="text-sm bg-white/10 px-3 py-1 rounded-lg hover:bg-white/20 transition"
              >
                Copy
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-blue-400">
              <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
              Generating summary...
            </div>
          ) : (
            <p className="text-gray-300 whitespace-pre-line leading-relaxed">
              {summary || "Your AI-generated summary will appear here..."}
            </p>
          )}

        </div>
      </div>

      {/* FOOTER */}
      <p className="text-center mt-10 text-gray-500 text-sm">
        Built by Krish Mevada
      </p>
    </div>
  );
}