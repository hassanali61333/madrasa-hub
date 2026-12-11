import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { connectDB } from "./db";
import { User, Madrasa } from "@/models";

const COOKIE = "mh_session";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET must be at least 32 characters");
  return new TextEncoder().encode(s);
}

export async function createSession(userId, req) {
  const token = await new SignJWT({ uid: String(userId) })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(secret());
  const https =
    req.headers.get("x-forwarded-proto") === "https" || new URL(req.url).protocol === "https:";
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

// Har request par database se check hota hai, is liye disable foran lagu hota hai
export async function getSessionUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  let uid;
  try {
    uid = (await jwtVerify(token, secret(), { algorithms: ["HS256"] })).payload.uid;
  } catch {
    return null;
  }
  await connectDB();
  const user = await User.findById(uid).lean();
  if (!user || !user.enabled) return null;
  let madrasa = null;
  if (user.role !== "superadmin") {
    madrasa = await Madrasa.findById(user.madrasa).lean();
    if (!madrasa || !madrasa.enabled) return null;
  }
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    madrasaId: madrasa ? String(madrasa._id) : null,
    madrasaName: madrasa?.name || null,
  };
}

export async function ensureSuperAdmin() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password || password.length < 8) return;
  if (await User.exists({ role: "superadmin" })) return;
  await User.create({
    name: "Super Admin",
    phone: "-",
    email,
    password: await bcrypt.hash(password, 12),
    role: "superadmin",
  });
}
