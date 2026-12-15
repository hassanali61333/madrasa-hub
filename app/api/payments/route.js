import { handler, ok, body, id, ApiError } from "@/lib/api";
import { monthValue } from "@/lib/validate";
import { Payment, Student, User } from "@/models";

const kindValue = (kind) => {
  if (kind !== "fee" && kind !== "salary") throw new ApiError("invalid");
  return kind;
};

// Jin se fee leni hai (students) ya jin ko salary deni hai (teachers)
async function people(kind, madrasa, month, classId) {
  const [year, m] = month.split("-").map(Number);
  const nextMonth = new Date(Date.UTC(year, m, 1));

  if (kind === "fee") {
    const filter = { madrasa, dateOfAdmission: { $lt: nextMonth } };
    if (classId) filter.classRoom = id(classId);
    const list = await Student.find(filter).populate("classRoom", "name").sort({ rollNo: 1 }).lean();
    return list.map((s) => ({
      personId: String(s._id),
      name: s.name,
      detail: [s.classRoom?.name, `#${s.rollNo}`].filter(Boolean).join(" · "),
      amount: s.monthlyFee || 0,
    }));
  }

  const list = await User.find({ madrasa, role: { $in: ["user", "teacher"] }, createdAt: { $lt: nextMonth } })
    .sort({ name: 1 })
    .lean();
  return list.map((u) => ({ personId: String(u._id), name: u.name, detail: u.phone, amount: u.salary || 0 }));
}

export const GET = handler(["admin"], async ({ req, user }) => {
  const q = new URL(req.url).searchParams;
  const kind = kindValue(q.get("kind"));
  const month = monthValue(q.get("month"));

  const [list, payments] = await Promise.all([
    people(kind, user.madrasaId, month, q.get("classId")),
    Payment.find({ madrasa: user.madrasaId, kind, month }).lean(),
  ]);
  const paid = new Map(payments.map((p) => [String(p.person), p]));

  const rows = list.map((person) => {
    const p = paid.get(person.personId);
    return {
      ...person,
      amount: p ? p.amount : person.amount,
      paymentId: p ? String(p._id) : "",
      paidOn: p ? p.createdAt : null,
    };
  });

  const sum = (items) => items.reduce((n, r) => n + r.amount, 0);
  const total = sum(rows);
  const collected = sum(rows.filter((r) => r.paymentId));
  return ok({ kind, month, rows, total, collected, pending: total - collected });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const b = await body(req);
  const kind = kindValue(b.kind);
  const month = monthValue(b.month);

  const filter = { _id: id(b.personId), madrasa: user.madrasaId };
  const person =
    kind === "fee"
      ? await Student.findOne(filter).lean()
      : await User.findOne({ ...filter, role: { $in: ["user", "teacher"] } }).lean();
  if (!person) throw new ApiError("notFound", 404);

  const amount = kind === "fee" ? person.monthlyFee : person.salary;
  if (!amount) throw new ApiError("noAmount");

  await Payment.init();
  await Payment.create({
    madrasa: user.madrasaId,
    kind,
    person: person._id,
    personName: person.name,
    month,
    amount,
  });
  return ok();
});
