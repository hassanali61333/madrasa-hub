import { connectDB } from "@/lib/db";
import { AdmissionProgram } from "@/models/index.js";

export async function POST(req) {
  const key = process.env.ADMIN_KEY;
  if (!key || req.headers.get("x-admin-key") !== key) {
    return Response.json({ error: "Password ghalat hai" }, { status: 401 });
  }

  try {
    await connectDB();
    const data = await req.json();
    await AdmissionProgram.create(data);
    return Response.json({ ok: true }, { status: 201 });
  } catch (err) {
    const error = err.code === 11000 ? "Yeh course pehle se mojood hai" : err.message;
    return Response.json({ error }, { status: 400 });
  }
}