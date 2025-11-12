"use client"

import { useState, useEffect } from "react"

export default function PredictionOfStroke() {
  const [form, setForm] = useState({
    Age: "",
    Hypertension: "",
    HeartDisease: "",
    AvgGlucoseLevel: "",
    Height: "",
    Weight: ""
  })

  const [bmi, setBmi] = useState<number | null>(null)
  const [result, setResult] = useState<{ prediction?: string; confidence?: number; error?: string } | null>(null)
  const [loading, setLoading] = useState(false)

  // 🧮 Izračunavanje BMI
  useEffect(() => {
    const h = parseFloat(form.Height)
    const w = parseFloat(form.Weight)
    if (h > 0 && w > 0) {
      setBmi(Number((w / Math.pow(h / 100, 2)).toFixed(1)))
    } else {
      setBmi(null)
    }
  }, [form.Height, form.Weight])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const payload = {
        Age: form.Age,
        Hypertension: form.Hypertension,
        HeartDisease: form.HeartDisease,
        AvgGlucoseLevel: form.AvgGlucoseLevel,
        BMI: bmi ?? 0
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/predict/stroke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Prediction failed")
      setResult(data)
    } catch (error: any) {
      setResult({ error: error.message })
    } finally {
      setLoading(false)
    }
  }

  const bmiColor =
    !bmi ? "text-gray-500" :
    bmi < 18.5 ? "text-blue-500" :
    bmi < 25 ? "text-green-600" :
    bmi < 30 ? "text-yellow-600" :
    "text-red-600"

  return (
    <div className="relative w-full flex flex-col justify-center items-center">
      <div className="w-full bg-white rounded-2xl shadow-lg p-8 border border-brandCyan/40">
        <h2 className="text-2xl font-semibold text-brandBlue mb-6">Prediction of Stroke</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <input
              name="Age"
              type="number"
              placeholder="Age (years)"
              value={form.Age}
              onChange={handleChange}
              className="input"
            />

            <select name="Hypertension" value={form.Hypertension} onChange={handleChange} className="input">
              <option value="">Hypertension?</option>
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>

            <select name="HeartDisease" value={form.HeartDisease} onChange={handleChange} className="input">
              <option value="">Heart Disease?</option>
              <option value="0">No</option>
              <option value="1">Yes</option>
            </select>

            <input
              name="AvgGlucoseLevel"
              type="number"
              placeholder="Avg Glucose Level (mg/dL)"
              value={form.AvgGlucoseLevel}
              onChange={handleChange}
              className="input"
            />

            <input
              name="Height"
              type="number"
              placeholder="Height (cm)"
              value={form.Height}
              onChange={handleChange}
              className="input"
            />
            <input
              name="Weight"
              type="number"
              placeholder="Weight (kg)"
              value={form.Weight}
              onChange={handleChange}
              className="input"
            />
          </div>

          {bmi && (
            <p className={`font-semibold text-lg ${bmiColor}`}>
              BMI: {bmi}{" "}
              <span className="text-gray-600">
                ({bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese"})
              </span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-brandCyan hover:bg-brandCyan/90 text-white font-semibold rounded-lg transition-all"
          >
            {loading ? "Checking..." : "Predict"}
          </button>
        </form>

        <details className="mt-6 text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
          <summary className="cursor-pointer font-semibold text-brandBlue">
            🛈 Instructions (click to expand)
          </summary>
          <ul className="mt-2 list-disc pl-6 space-y-1">
            <li><b>Age:</b> Patient’s age in years.</li>
            <li><b>Hypertension:</b> 0 = No, 1 = Yes — High blood pressure history.</li>
            <li><b>Heart Disease:</b> 0 = No, 1 = Yes — Any heart-related condition.</li>
            <li><b>AvgGlucoseLevel:</b> Average blood glucose level (mg/dL).</li>
            <li><b>BMI:</b> Calculated automatically from height and weight.</li>
          </ul>
        </details>

        {result?.error && <p className="text-red-600 mt-4">Error: {result.error}</p>}
        {result?.prediction && (
          <div
            className={`mt-6 p-4 rounded-xl text-center font-semibold ${
              result.prediction === "Positive"
                ? "bg-red-100 text-red-700 border border-red-300"
                : "bg-green-100 text-green-700 border border-green-300"
            }`}
          >
            <p className="text-xl">
              {result.prediction === "Positive"
                ? "⚠️ Stroke Risk Detected"
                : "✅ No Stroke Risk"}
            </p>
            <p className="text-2xl font-bold mt-2">
              Confidence: {(result.confidence! * 100).toFixed(1)}%
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
