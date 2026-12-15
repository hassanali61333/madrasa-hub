import mongoose from "mongoose";
import { handler, ok, body, str, ApiError } from "@/lib/api";
import { amountValue, dateValue, monthValue } from "@/lib/validate";
import { Entry, Payment } from "@/models";

export const GET = handler(["admin"], async ({ req, user }) => {
  const month = monthValue(new URL(req.url).searchParams.get("month"));
  const madrasa = new mongoose.Types.ObjectId(user.madrasaId);

  const [entries, payments, zakat] = await Promise.all([
    Entry.find({ madrasa, date: { $regex: `^${month}` } }).sort({ date: -1, createdAt: -1 }).lean(),
    Payment.aggregate([{ $match: { madrasa, month } }, { $group: { _id: "$kind", n: { $sum: "$amount" } } }]),
    Entry.aggregate([{ $match: { madrasa, fund: "zakat" } }, { $group: { _id: "$type", n: { $sum: "$amount" } } }]),
  ]);

  const byKind = Object.fromEntries(payments.map((p) => [p._id, p.n]));
  const zakatBy = Object.fromEntries(zakat.map((z) => [z._id, z.n]));
  const general = (type) =>
    entries.filter((e) => e.type === type && e.fund === "general").reduce((n, e) => n + e.amount, 0);

  const summary = {
    fees: byKind.fee || 0,
    donations: general("donation"),
    salaries: byKind.salary || 0,
    expenses: general("expense"),
    zakatBalance: (zakatBy.donation || 0) - (zakatBy.expense || 0), // shuru se ab tak
  };
  summary.balance = summary.fees + summary.donations - summary.salaries - summary.expenses;

  return ok({
    month,
    summary,
    entries: entries.map(({ _id, type, fund, title, amount, date }) => ({
      id: String(_id), type, fund, title, amount, date,
    })),
  });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const b = await body(req);
  if (!["donation", "expense"].includes(b.type) || !["general", "zakat"].includes(b.fund))
    throw new ApiError("invalid");
  await Entry.create({
    madrasa: user.madrasaId,
    type: b.type,
    fund: b.fund,
    title: str(b.title),
    amount: amountValue(b.amount, { min: 1 }),
    date: dateValue(b.date),
  });
  return ok();
});
