import { connectDB } from "../../../lib/db";
// app/api/programs/route.js
import { AdmissionProgram } from "@/models/index.js";

export const dynamic = "force-dynamic";

// GET /api/programs?q=hifz  (public, sirf parhne ke liye)
export async function GET(req) {
  try {
    await connectDB();
    const q = (new URL(req.url).searchParams.get("q") || "").slice(0, 50);
    const filter = { isActive: true };

    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: rx }, { category: rx }];
    }

    const programs = await AdmissionProgram.find(filter)
      .select("-__v -createdAt -updatedAt")
      .sort({ name: 1 })
      .lean();

    return Response.json({ programs });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Data load nahi ho saka" }, { status: 500 });
  }
}