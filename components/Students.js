"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "./LangProvider";
import { useUser } from "./Shell";
import { api, useData } from "./client";
import { Table, Loading, ErrorBox } from "./ui";

// ---------- Fields (schema ki keys), sections mein ----------
const f = (name, label, type = "text", extra = {}) => ({ name, label, type, ...extra });
const req = { required: true };

const MAX_IMAGE = 5 * 1024 * 1024; // 5MB

const sections = [
  {
    title: "Student / طالب علم",
    fields: [
      f("classId", "Class / درجہ", "class", req),
      f("rollNo", "Roll no / رول نمبر", "number", req),
      f("name", "Student name / طالب علم کا نام", "name", req),
      f("fatherName", "Father name / والد کا نام", "name", req),
      f("dateOfBirth", "Date of birth / تاریخ پیدائش", "date", req),
      f("dateOfAdmission", "Admission date / تاریخ داخلہ", "date", req),
      f("contactNumber", "Phone / فون نمبر", "phone", req),
      f("bformNumber", "B-Form number / ب فارم نمبر", "cnic", req),
      f("nationality", "Nationality / شہریت", "text", req),
      f("currentCompleteAddress", "Current address / موجودہ پتہ", "area", req),
      f("permanentCompleteAddress", "Permanent address / مستقل پتہ", "area", req),
    ],
  },
  {
    title: "Guardian / سرپرست",
    fields: [
      f("guardiansName", "Name / نام", "name", req),
      f("relationofGuardian", "Relation / رشتہ", "text", req),
      f("guardianOccupation", "Occupation / پیشہ", "text", req),
      f("guardianCnic", "CNIC / شناختی کارڈ", "cnic", req),
      f("guardianWhatsapp", "WhatsApp / واٹس ایپ", "phone", req),
      f("guardianPostalAddress", "Postal address / ڈاک پتہ", "area", req),
    ],
  },
  {
    title: "Local Relative / قریبی رشتہ دار (Optional)",
    fields: [
      f("localRelativeName", "Name / نام", "name"),
      f("localRelativeRelation", "Relation / رشتہ"),
      f("localRelativeOccupation", "Occupation / پیشہ"),
      f("localRelativeCnic", "CNIC / شناختی کارڈ", "cnic"),
      f("localRelativeWhatsapp", "WhatsApp / واٹس ایپ", "phone"),
      f("localRelativePostalAddress", "Postal address / ڈاک پتہ", "area"),
    ],
  },
  {
    title: "Education / تعلیم",
    fields: [
      f("educationQuranStudy", "Quran study / قرآن مجید", "select", {
        ...req,
        options: [
          ["hifz", "Hifz / حفظ"],
          ["nazra", "Nazra / ناظرہ"],
        ],
      }),
      f("lastEducation", "Last education / آخری تعلیم", "text", req),
      f("nameofschool", "School name / سکول کا نام", "text", req),
    ],
  },
  {
    title: "Admission condition / داخلہ شرط",
    fields: [
      f("conditional", "Condition / شرط", "select", {
        ...req,
        options: [
          ["conditional", "Conditional / مشروط"],
          ["unconditional", "Unconditional / غیر مشروط"],
        ],
      }),
      f("conditionDetails", "Condition details / شرط کی تفصیل", "area"),
    ],
  },
  {
    title: "Fees / فیس",
    fields: [
      f("admissionFee", "Admission fee / داخلہ فیس", "number", req),
      f("monthlyFee", "Monthly fee / ماہانہ فیس", "number", req),
    ],
  },
];

const allFields = sections.flatMap((s) => s.fields);

// ---------- Helpers ----------
const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

// 13 digits -> 12345-1234567-1
function formatCnic(v) {
  const d = v.replace(/\D/g, "").slice(0, 13);
  return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join("-");
}

function toValues(student, classId) {
  const values = {};
  for (const { name, type } of allFields) {
    const v = String(student?.[name] ?? "");
    values[name] = type === "date" ? v.slice(0, 10) : v;
  }
  values.classId = classId || "";
  if (!student) values.dateOfAdmission = today();
  return values;
}

function validate(v) {
  const errors = {};
  for (const { name, type, required } of allFields) {
    const value = v[name].trim();
    if (!value) {
      if (required) errors[name] = "Ye field zaroori hai";
      continue;
    }
    if (type === "name" && !/^[\p{L}\p{M}\s.'-]{2,120}$/u.test(value))
      errors[name] = "Sirf huroof likhein (kam az kam 2)";
    if (type === "phone" && !/^(\+92|0092|0)3\d{9}$/.test(value.replace(/[\s-]/g, "")))
      errors[name] = "Sahi mobile number likhein, jaise 03001234567";
    if (type === "cnic" && !/^\d{5}-\d{7}-\d$/.test(value))
      errors[name] = "13 hindse likhein: 12345-1234567-1";
    // number: allow 0+ (fees ke liye)
    if (type === "number" && !/^\d+$/.test(value))
      errors[name] = "0 ya us se bara number likhein";
    if (type === "date" && value > today())
      errors[name] = "Aane wali tareekh nahi ho sakti";
  }
  if (!errors.dateOfAdmission && v.dateOfAdmission && v.dateOfAdmission < v.dateOfBirth)
    errors.dateOfAdmission = "Dakhla tareekh paidaish se pehle nahi ho sakti";
  if (v.conditional === "conditional" && !v.conditionDetails.trim())
    errors.conditionDetails = "Shart ki tafseel likhein";
  return errors;
}

// FormData (file ke saath) server ko bhejne ke liye.
// JSON wala api() file nahi bhej sakta, isliye yeh alag helper hai.
async function sendForm(url, method, formData) {
  const res = await fetch(url, { method, body: formData }); // Content-Type browser khud lagata hai
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || data.code || "server_error");
  return data;
}

function StudentForm({ student, classId, classOptions, error, onSubmit, onCancel }) {
  const { t } = useLang();
  const [values, setValues] = useState(() => toValues(student, classId));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // ---------- Photo ----------
  const fileRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(student?.image || "");
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function pickImage(e) {
    const file = e.target.files?.[0];
    setImageError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Sirf image file chunein (JPG, PNG, WEBP)");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE) {
      setImageError("Image 5MB se choti honi chahiye");
      e.target.value = "";
      return;
    }
    setImageFile(file);
  }

  function clearImage() {
    setImageFile(null);
    setImageError("");
    setPreview(student?.image || "");
    if (fileRef.current) fileRef.current.value = "";
  }

  function change(field, raw) {
    let value = raw;
    if (field.type === "cnic") value = formatCnic(raw);
    if (field.type === "phone") value = raw.replace(/[^\d+\s-]/g, "").slice(0, 16);
    setValues((old) => ({ ...old, [field.name]: value }));
    setErrors((old) => ({ ...old, [field.name]: undefined }));
  }

  async function submit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = allFields.find((x) => found[x.name]);
    if (first) {
      document.getElementById(first.name)?.focus();
      return;
    }
    setSaving(true);
    try {
      const clean = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
      await onSubmit(clean, imageFile);
    } catch {
      setSaving(false); // error parent dikhata hai
    }
  }

  function input(field) {
    const { name, type, required } = field;
    const common = {
      id: name,
      value: values[name],
      onChange: (e) => change(field, e.target.value),
      "aria-invalid": Boolean(errors[name]),
      "aria-required": Boolean(required),
      className: `w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 ${
        errors[name] ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-emerald-200"
      }`,
    };
    if (type === "class" || type === "select") {
      const options = type === "class"
        ? classOptions
        : field.options.map(([value, label]) => ({ value, label }));
      return (
        <select {...common}>
          <option value="">— Select —</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      );
    }
    if (type === "area") return <textarea {...common} rows={2} dir="auto" />;
    const html = { date: "date", number: "number", phone: "tel" }[type] || "text";
    const ltr = ["date", "number", "phone", "cnic"].includes(type);
    return (
      <input
        {...common}
        type={html}
        dir={ltr ? "ltr" : "auto"}
        min={type === "number" ? 0 : undefined}
        max={type === "date" ? today() : undefined}
        inputMode={type === "cnic" ? "numeric" : undefined}
        placeholder={type === "phone" ? "03001234567" : type === "cnic" ? "12345-1234567-1" : ""}
      />
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {/* Photo */}
      <section className="overflow-hidden rounded-xl border border-gray-200">
        <h4 className="flex items-center gap-2 border-b-2 border-emerald-600 bg-emerald-50 px-4 py-3 font-bold text-emerald-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">
            📷
          </span>
          Photo / تصویر (Optional)
        </h4>
        <div className="flex flex-wrap items-center gap-4 p-4">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-300 bg-gray-100">
            {preview ? (
              <img src={preview} alt="Student" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs text-gray-400">No photo</span>
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={fileRef}
              id="image"
              type="file"
              accept="image/*"
              onChange={pickImage}
              className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-white hover:file:bg-emerald-700"
            />
            <p className="text-xs text-gray-500">JPG / PNG / WEBP, 5MB tak</p>
            {imageFile && (
              <button type="button" className="btn ghost" onClick={clearImage}>
                Remove / ہٹائیں
              </button>
            )}
            {imageError && <p className="text-sm text-red-600">{imageError}</p>}
          </div>
        </div>
      </section>

      {sections.map((section, i) => (
        <section key={section.title} className="overflow-hidden rounded-xl border border-gray-200">
          <h4 className="flex items-center gap-2 border-b-2 border-emerald-600 bg-emerald-50 px-4 py-3 font-bold text-emerald-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-sm text-white">
              {i + 1}
            </span>
            {section.title}
          </h4>
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            {section.fields.map((field) => (
              <div key={field.name} className={field.type === "area" ? "sm:col-span-2" : ""}>
                <label htmlFor={field.name} className="mb-1 block text-sm font-medium text-gray-700">
                  {field.label}
                  {field.required && <span className="text-red-600"> *</span>}
                </label>
                {input(field)}
                {errors[field.name] && (
                  <p className="mt-1 text-sm text-red-600">{errors[field.name]}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      <ErrorBox code={error} />

      <div className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white py-3">
        <button type="button" className="btn ghost" onClick={onCancel}>{t("cancel")}</button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "..." : t("save")}
        </button>
      </div>
    </form>
  );
}

// ---------- Students page ----------
export default function Students({ fixedClassId }) {
  const { t } = useLang();
  const isAdmin = useUser().role === "admin";

  const [selected, setSelected] = useState(fixedClassId || "");
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [actionError, setActionError] = useState("");

  const classes = useData("/api/classes");
  const students = useData(
    "/api/students" + (selected ? `?classId=${encodeURIComponent(selected)}` : "")
  );

  if (!classes.data || !students.data)
    return <Loading error={classes.error || students.error} />;

  const list = classes.data.classes;
  const current = list.find((c) => c.id === selected);
  const options = list.map((c) => ({ value: c.id, label: `${c.name} — ${c.teacherName}` }));

  const q = search.trim().toLowerCase();
  const shown = students.data.students.filter((s) =>
    [s.name, s.fatherName, s.rollNo].some((v) =>
      String(v ?? "").toLowerCase().includes(q)
    )
  );

  const refresh = () => Promise.all([students.reload(), classes.reload()]);

  function openAdd() {
    setActionError("");
    setEditing(null);
    setShowModal(true);
  }

  // Edit par poora purana record server se lao
  async function openEdit(row) {
    try {
      const { student } = await api(`/api/students/${row.id}`, "GET");
      const classId = row.classId || student.classRoom?._id || student.classRoom?.id;
      setActionError("");
      setEditing({ ...student, id: row.id, classId });
      setShowModal(true);
    } catch (e) {
      setActionError(e.message);
    }
  }

  function closeModal() {
    setShowModal(false);
    setEditing(null);
  }

  async function save(values, imageFile) {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, v));
    if (imageFile) fd.append("image", imageFile);

    try {
      await sendForm(
        editing ? `/api/students/${editing.id}` : "/api/students",
        editing ? "PATCH" : "POST",
        fd
      );
      closeModal();
      setActionError("");
      await refresh();
    } catch (e) {
      setActionError(e.message);
      throw e;
    }
  }

  async function remove(s) {
    if (!window.confirm(`${t("confirmDelete")} (${s.name})`)) return;
    try {
      await api(`/api/students/${s.id}`, "DELETE");
      setActionError("");
      await refresh();
    } catch (e) {
      setActionError(e.message);
    }
  }

  return (
    <div className="space-y-5">
      {/* Class Information */}
      <section className="card banner">
        <h2>
          {current ? (
            <>
              {t("class")}: <bdi>{current.name}</bdi>
            </>
          ) : (
            t("allClasses")
          )}
        </h2>
        {current && (
          <p>
            {t("teacher")}: <strong><bdi>{current.teacherName}</bdi></strong>
          </p>
        )}
        <p className="muted">
          {t("students")}: {students.data.students.length}
        </p>
      </section>

      {/* Search and Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="row">
          {!fixedClassId && (
            <select
              value={selected}
              onChange={(e) => {
                setSelected(e.target.value);
                closeModal();
              }}
            >
              <option value="">{t("allClasses")}</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          <input
            placeholder={t("search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            dir="auto"
          />
        </div>
        {isAdmin && (
          <button className="btn" onClick={openAdd}>
            + {t("addStudent")}
          </button>
        )}
      </div>

      <ErrorBox code={actionError || students.error} />

      {/* Students Table */}
      <Table
        heads={[
          "photo",
          "rollNo",
          "studentName",
          "fatherName",
          "class",
          "teacher",
          "phone",
       
          "monthlyFee",
          ...(isAdmin ? ["actions"] : []),
        ]}
        rows={shown.map((s) => ({
          key: s.id,
          cells: [
            s.image ? (
              <img
                key="img"
                src={s.image}
                alt={s.name}
                className="h-10 w-10 rounded-full border border-gray-200 object-cover"
              />
            ) : (
              <span
                key="img"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700"
              >
                {(s.name || "?").trim().charAt(0)}
              </span>
            ),
            s.rollNo,
            s.name,
            s.fatherName,
            s.className,
            s.teacherName,
            <bdi key="p" dir="ltr">{s.contactNumber || "—"}</bdi>,
          
            <bdi key="mf" dir="ltr">{s.monthlyFee ?? "—"}</bdi>,
            ...(isAdmin
              ? [
                  <div className="row" key="a">
                    <button className="btn ghost" onClick={() => openEdit(s)}>
                      {t("edit")}
                    </button>
                    <button className="btn danger" onClick={() => remove(s)}>
                      {t("delete")}
                    </button>
                  </div>,
                ]
              : []),
          ],
        }))}
      />

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-3 border-b border-gray-200 pb-4">
              <h3 className="text-xl font-bold">{t(editing ? "edit" : "addStudent")}</h3>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100 hover:text-red-600"
              >
                &times;
              </button>
            </div>

            {list.length === 0 ? (
              <p className="muted">{t("needClass")}</p>
            ) : (
              <StudentForm
                key={editing?.id || "new"}
                student={editing}
                classId={editing ? editing.classId : selected}
                classOptions={options}
                error={actionError}
                onSubmit={save}
                onCancel={closeModal}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}