import { handler, ok, body } from "@/lib/api";
import { classFields } from "@/lib/queries";
import { ClassRoom, Student } from "@/models";
import mongoose from "mongoose";

export const GET = handler(["admin", "user"], async ({ user }) => {
  const madrasa = new mongoose.Types.ObjectId(user.madrasaId);
  const [classes, counts] = await Promise.all([
    ClassRoom.find({ madrasa }).sort({ name: 1 }).lean(),
    Student.aggregate([{ $match: { madrasa } }, { $group: { _id: "$classRoom", n: { $sum: 1 } } }]),
  ]);
  const n = new Map(counts.map((r) => [String(r._id), r.n]));
  return ok({
    classes: classes.map((c) => ({
      id: String(c._id), name: c.name, teacherName: c.teacherName, students: n.get(String(c._id)) || 0,
    })),
  });
});

export const POST = handler(["admin"], async ({ req, user }) => {
  const fields = classFields(await body(req));
  await ClassRoom.init(); // unique index tayyar hone ka intezar
  await ClassRoom.create({ ...fields, madrasa: user.madrasaId });
  return ok();
});
