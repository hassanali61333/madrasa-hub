import { GoogleGenAI } from "@google/genai";
import { connectDB } from "@/lib/db";
import { AdmissionProgram } from "@/models/index.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Saada limit: poori app par 1 minute mein 10 sawal
let hits = [];

export async function POST(req) {
  const now = Date.now();
  hits = hits.filter((t) => now - t < 60_000);
  if (hits.length >= 10) {
    return Response.json({ answer: "Thori der baad poochein." }, { status: 429 });
  }
  hits.push(now);

  try {
    const { question } = await req.json();
    if (typeof question !== "string" || !question.trim() || question.length > 300) {
      return Response.json({ answer: "Mukhtasar sawal likhein." }, { status: 400 });
    }

    await connectDB();
    const programs = await AdmissionProgram.find({ isActive: true })
      .select("-_id -__v -createdAt -updatedAt")
      .lean();

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });

    const res = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: question,
      config: {
        systemInstruction: `Tum Madrassa Hub ke admission assistant ho.
Sirf neeche diye data se jawab do, apni taraf se kuch na banao.
Jawab data mein na ho to kaho: "Yeh maloomat mojood nahi, office se rabta karein."
User jis zaban aur script mein pooche, usi mein mukhtasar jawab do.
Aaj ki tareekh: ${today}. Last date guzar chuki ho to batao ke admission band hai.
Data: ${JSON.stringify(programs)}`,
      },
    });

    return Response.json({ answer: res.text });
  } catch (err) {
    console.error(err);
    return Response.json({ answer: "Abhi jawab nahi mil saka." }, { status: 500 });
  }
}