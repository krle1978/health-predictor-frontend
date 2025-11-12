"use client"

import { useState } from "react"

export default function PredictionOfMelanoma() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError("Please select an image file first.")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    const formData = new FormData()
    formData.append("file", file) // ⚠️ MORA biti "file" (backend ga očekuje)

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/predict/melanoma`, {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const msg = await res.text()
        throw new Error(msg || "Prediction failed")
      }

      const data = await res.json()
      setResult(data)
    } catch (err: any) {
      console.error("❌ Prediction error:", err)
      setError(err.message || "Server error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid gap-3">
      <h2 className="text-2xl font-semibold text-brandBlue mb-4">
        Prediction of Melanoma
      </h2>

      <form onSubmit={handleSubmit} className="grid gap-3">
        <input
          type="file"
          accept="image/*"
          aria-label="Upload skin mole photo"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="border rounded-lg px-3 py-2"
        />

        <button
          type="submit"
          disabled={!file || loading}
          className="bg-brandCyan text-white px-4 py-2 rounded-lg hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Predict"}
        </button>
      </form>

      <details className="mt-4 text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
        <summary className="cursor-pointer font-semibold text-brandBlue">
          🛈 Instructions (click to expand)
        </summary>
        <ul className="mt-2 list-disc pl-6 space-y-1">
          <li>Upload a <b>clear, well-lit photo</b> of the mole or skin lesion.</li>
          <li>Accepted formats: <b>.jpg</b>, <b>.jpeg</b>, or <b>.png</b>.</li>
          <li>Ensure the mole is centered and occupies most of the frame.</li>
          <li>Prediction will classify it into <b>8 possible lesion types</b>.</li>
        </ul>
      </details>

      {error && <p className="text-red-600 mt-2">Error: {error}</p>}

      {result && !result.error && (
        <div className="bg-gray-50 rounded-lg p-4 mt-4 shadow-sm">
          <p className="font-semibold text-lg text-brandBlue mb-2">🧠 Result</p>
          <p>
            Predicted Class:{" "}
            <b className="text-brandCyan">
              {result.predicted_class_name || result.predicted_class}
            </b>
          </p>
          {typeof result.confidence === "number" && (
            <p>Confidence: {(result.confidence * 100).toFixed(2)}%</p>
          )}
        </div>
      )}
    </div>
  )
}
