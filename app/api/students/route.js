import { handler, ok, body, id, ApiError } from "@/lib/api";
import { Student, ClassRoom } from "@/models";
import { uploadImage } from "@/lib/cloudinary";
// Yeh fields form se nahi liye jate
const skip = ["_id", "__v", "madrasa", "classRoom", "createdAt", "updatedAt"];


async function ownClass(user, classId) {
  const c = await ClassRoom.findOne({ _id: id(classId), madrasa: user.madrasaId });
  if (!c) throw new ApiError("notFound", 404);
  return c;
}

function studentFields(b) {
  const data = {};
  for (const key of Object.keys(Student.schema.paths)) {
    if (skip.includes(key)) continue;
    const v = b[key];
    if (v === undefined || v === null || v === "") continue;
    data[key] = v;
  }
  if (!data.dateOfAdmission) delete data.dateOfAdmission;
  return data;
}

// GET: students ki list (class ke hisab se filter bhi)
export const GET = handler(["admin", "user"], async ({ req, user }) => {
  const filter = { madrasa: user.madrasaId };
  const classId = new URL(req.url).searchParams.get("classId");
  if (classId) filter.classRoom = (await ownClass(user, classId))._id;

  const docs = await Student.find(filter)
    .populate("classRoom", "name teacherName")
    .sort({ rollNo: 1 })
    .lean();

  const students = docs.map(({ _id, __v, madrasa, classRoom, ...s }) => ({
    ...s,
    id: String(_id),
    classId: String(classRoom?._id ?? ""),
    className: classRoom?.name ?? "",
    teacherName: classRoom?.teacherName ?? "",
  }));

  return ok({ students });
});

// POST: naya student add karna


export const POST = handler(["admin"], async ({ req, user }) => {
  const form = await req.formData();

  // file ko alag nikalo, baaki fields ko object bana lo
  const file = form.get("image");
  form.delete("image");
  const b = Object.fromEntries(form);

  const c = await ownClass(user, b.classId);

  let image = "";
  let imageId = "";
  if (file && typeof file !== "string" && file.size > 0) {
    if (!file.type.startsWith("image/")) {
      return Response.json({ message: "Sirf image allowed hai" }, { status: 400 });
    }
    if (file.size > 5 * 1024 * 1024) {
      return Response.json({ message: "Image 5MB se choti honi chahiye" }, { status: 400 });
    }

    try {
        const result = await uploadImage(file, "students");
    image = result.secure_url;
    imageId = result.public_id;
    }
    catch (err) {
      console.error(err);
      return Response.json({ message: "Image upload failed" }, { status: 500 });
    }

  
  }

  await Student.init();
  await Student.create({
    ...studentFields(b),
    image,
    imageId,
    classRoom: c._id,
    madrasa: user.madrasaId,
  });

  return ok();
});