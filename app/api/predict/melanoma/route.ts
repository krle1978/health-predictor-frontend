//export const runtime = "nodejs"
//
//export async function POST(req: Request) {
//  const base = process.env.NEXT_PUBLIC_API_BASE!
//  const form = await req.formData()
//  const res = await fetch(`${base}/predict/melanoma`, { method: "POST", body: form, cache: "no-store" })
//  const data = await res.json()
//  return new Response(JSON.stringify(data), { status: res.status, headers: { "Content-Type": "application/json" } })
//}

import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const image = formData.get("image")

    if (!(image instanceof Blob)) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    const backendUrl = `${process.env.NEXT_PUBLIC_API_BASE}/predict/melanoma`
    const backendForm = new FormData()
    backendForm.append("image", image)

    const res = await fetch(backendUrl, {
      method: "POST",
      body: backendForm,
    })

    const text = await res.text()
    try {
      const data = JSON.parse(text)
      return NextResponse.json(data, { status: res.status })
    } catch {
      // ako Flask vrati plain text umesto JSON-a
      return NextResponse.json({ error: text || "Invalid JSON from backend" }, { status: 500 })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
