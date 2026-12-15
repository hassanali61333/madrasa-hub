import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "./db";
import { getSessionUser } from "./auth";

export class ApiError extends Error {
  constructor(code, status = 400) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export const ok = (data = {}) => NextResponse.json(data);

export function handler(roles, fn) {
  return async (req, ctx) => {
    try {
      await connectDB();
      let user = null;
      if (roles) {
        user = await getSessionUser();
        if (!user) throw new ApiError("unauthorized", 401);
        if (!roles.includes(user.role)) throw new ApiError("forbidden", 403);
      }
      const params = ctx?.params ? await ctx.params : {};
      return await fn({ req, user, params });
    } catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.code }, { status: e.status });
      if (e?.code === 11000) {
        const key = e.keyPattern || {};
        const error = key.rollNo ? "duplicateRoll" : key.email ? "emailTaken" : key.name ? "duplicateClass" : "duplicate";
        return NextResponse.json({ error }, { status: 409 });
      }
      if (e?.name === "ValidationError" || e?.name === "CastError")
        return NextResponse.json({ error: "invalid" }, { status: 400 });
      console.error(e);
      return NextResponse.json({ error: "server" }, { status: 500 });
    }
  };
}

export async function body(req) {
  if (!req.headers.get("content-type")?.includes("application/json")) throw new ApiError("invalid");
  try {
    return (await req.json()) || {};
  } catch {
    throw new ApiError("invalid");
  }
}

// Sirf string qabool hoti hai (query injection se bachao)
export function str(value, { required = true, max = 120 } = {}) {
  const s = typeof value === "string" ? value.trim() : "";
  if (required && !s) throw new ApiError("required");
  if (s.length > max) throw new ApiError("tooLong");
  return s;
}

export function email(value) {
  const s = str(value).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new ApiError("badEmail");
  return s;
}

export function newPassword(value) {
  if (typeof value !== "string" || value.length < 8) throw new ApiError("shortPassword");
  if (value.length > 72) throw new ApiError("tooLong");
  return value;
}

export function id(value) {
  if (typeof value !== "string" || !mongoose.isValidObjectId(value)) throw new ApiError("notFound", 404);
  return value;
}
