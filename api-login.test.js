/** @jest-environment node */
import bcrypt from "bcryptjs";
import { POST } from "@/app/api/auth/login/route";
import { ApiError } from "@/lib/api";
import { createSession, ensureSuperAdmin } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";
import { User, Madrasa } from "@/models";

jest.mock("bcryptjs", () => ({
  __esModule: true,
  default: { compare: jest.fn() },
}));

jest.mock("@/lib/api", () => {
  class ApiError extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }
  return {
    ApiError,
    handler: (_perm, fn) => (req) => fn({ req }),
    ok: (data) => ({ ok: true, ...data }),
    body: async (req) => req.body,
    email: (e) => String(e).trim().toLowerCase(),
  };
});

jest.mock("@/lib/auth", () => ({
  createSession: jest.fn(),
  ensureSuperAdmin: jest.fn(),
}));

jest.mock("@/lib/rateLimit", () => ({ rateLimit: jest.fn() }));

jest.mock("@/models", () => ({
  User: { findOne: jest.fn() },
  Madrasa: { findById: jest.fn() },
}));

const makeReq = (data) => ({ body: data });
const mockUser = (user) =>
  User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });

beforeEach(() => jest.clearAllMocks());

test("sahi login par session ban jata hai aur role milta hai", async () => {
  mockUser({ _id: "u1", role: "teacher", enabled: true, madrasa: "m1", password: "hash" });
  bcrypt.compare.mockResolvedValue(true);
  Madrasa.findById.mockResolvedValue({ enabled: true });

  const res = await POST(makeReq({ email: "A@B.com", password: "123456" }));

  expect(res).toEqual({ ok: true, role: "teacher" });
  expect(createSession).toHaveBeenCalledWith("u1", expect.anything());
  expect(ensureSuperAdmin).toHaveBeenCalled();
});

test("email lowercase hoti hai aur rate limit lagti hai", async () => {
  mockUser(null);
  await expect(POST(makeReq({ email: "A@B.com", password: "x" }))).rejects.toThrow();
  expect(rateLimit).toHaveBeenCalledWith("login:a@b.com");
});

test("user na mile to 401 badLogin", async () => {
  mockUser(null);
  await expect(POST(makeReq({ email: "a@b.com", password: "x" })))
    .rejects.toMatchObject({ message: "badLogin", status: 401 });
  expect(createSession).not.toHaveBeenCalled();
});

test("galat password par 401 badLogin", async () => {
  mockUser({ _id: "u1", role: "teacher", enabled: true, password: "hash" });
  bcrypt.compare.mockResolvedValue(false);
  await expect(POST(makeReq({ email: "a@b.com", password: "wrong" })))
    .rejects.toMatchObject({ message: "badLogin", status: 401 });
  expect(createSession).not.toHaveBeenCalled();
});

test("disabled user par 403", async () => {
  mockUser({ _id: "u1", role: "teacher", enabled: false, password: "hash" });
  bcrypt.compare.mockResolvedValue(true);
  await expect(POST(makeReq({ email: "a@b.com", password: "123456" })))
    .rejects.toMatchObject({ message: "disabled", status: 403 });
});

test("madrasa disabled ho to 403", async () => {
  mockUser({ _id: "u1", role: "teacher", enabled: true, madrasa: "m1", password: "hash" });
  bcrypt.compare.mockResolvedValue(true);
  Madrasa.findById.mockResolvedValue({ enabled: false });
  await expect(POST(makeReq({ email: "a@b.com", password: "123456" })))
    .rejects.toMatchObject({ message: "disabled", status: 403 });
});

test("superadmin ke liye madrasa check nahi hota", async () => {
  mockUser({ _id: "u1", role: "superadmin", enabled: true, password: "hash" });
  bcrypt.compare.mockResolvedValue(true);
  const res = await POST(makeReq({ email: "a@b.com", password: "123456" }));
  expect(res).toEqual({ ok: true, role: "superadmin" });
  expect(Madrasa.findById).not.toHaveBeenCalled();
});