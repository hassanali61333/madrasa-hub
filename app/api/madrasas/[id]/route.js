import { handler, ok, body, id, ApiError } from "@/lib/api";
import { Madrasa, ClassRoom, Student } from "@/models";

export const GET = handler(["superadmin"], async ({ params }) => {
  const madrasa = await Madrasa.findById(id(params.id)).lean();
  if (!madrasa) throw new ApiError("notFound", 404);
  const classes = await ClassRoom.find({ madrasa: madrasa._id }).sort({ name: 1 }).lean();
  const counts = await Student.aggregate([
    { $match: { madrasa: madrasa._id } },
    { $group: { _id: "$classRoom", n: { $sum: 1 } } },
  ]);
  const n = new Map(counts.map((r) => [String(r._id), r.n]));
  return ok({
    name: madrasa.name,
    classes: classes.map((c) => ({
      id: String(c._id), name: c.name, teacherName: c.teacherName, students: n.get(String(c._id)) || 0,
    })),
  });
});

export const PATCH = handler(["superadmin"], async ({ req, params }) => {
  const b = await body(req);
  if (typeof b.enabled !== "boolean") throw new ApiError("invalid");
  const m = await Madrasa.findByIdAndUpdate(id(params.id), { enabled: b.enabled });
  if (!m) throw new ApiError("notFound", 404);
  return ok();
});
