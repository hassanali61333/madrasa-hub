import { ApiError } from "./api";

export function monthValue(value) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value || "")) throw new ApiError("badMonth");
  return value;
}

export function dateValue(value) {
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(value || "") && !Number.isNaN(Date.parse(value));
  // ek din ki gunjaish timezone ke liye
  if (!ok || Date.parse(value) > Date.now() + 86400000) throw new ApiError("badDate");
  return value;
}

export function amountValue(value, { min = 0, max = 100000000 } = {}) {
  const n = Number(value);
  if (value === "" || value === null || value === undefined || !Number.isInteger(n) || n < min || n > max)
    throw new ApiError("badAmount");
  return n;
}
