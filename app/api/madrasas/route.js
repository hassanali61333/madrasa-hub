import { handler, ok } from "@/lib/api";
import { Madrasa, User, ClassRoom, Student } from "@/models";

export const GET = handler(["superadmin"], async () => {
  const [list, admins, classes, students] = await Promise.all([
    Madrasa.find().sort({ createdAt: -1 }).lean(),
    User.find({ role: "admin" }).lean(),
    ClassRoom.aggregate([{ $group: { _id: "$madrasa", n: { $sum: 1 } } }]),
    Student.aggregate([{ $group: { _id: "$madrasa", n: { $sum: 1 } } }]),
  ]);
  const count = (rows) => new Map(rows.map((r) => [String(r._id), r.n]));
  const c = count(classes);
  const s = count(students);
  const a = new Map(admins.map((u) => [String(u.madrasa), u]));
  return ok({
    madrasas: list.map((m) => {
      const key = String(m._id);
      const admin = a.get(key);
      return {
        id: key,
        name: m.name,
        enabled: m.enabled,
        adminName: admin?.name || "",
        phone: admin?.phone || "",
        email: admin?.email || "",
        classes: c.get(key) || 0,
        students: s.get(key) || 0,
      };
    }),
  });
});
