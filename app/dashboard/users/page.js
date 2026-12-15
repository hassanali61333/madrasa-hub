"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { Form, Table, Badge, Loading } from "@/components/ui";
import { useService } from "@/hooks/mydone.js";
import { userService } from "@/services/apiservice";

const MAX_IMAGE = 5 * 1024 * 1024; // 5MB

function Avatar({ src, name, size = "h-10 w-10" }) {
  return src ? (
    <img
      src={src}
      alt={name || ""}
      className={`${size} shrink-0 rounded-full border border-gray-200 object-cover`}
    />
  ) : (
    <span
      className={`${size} flex shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700`}
    >
      {(name || "?").trim().charAt(0)}
    </span>
  );
}

// Photo chunne + preview wala chhota component
function PhotoPicker({ file, current, onChange }) {
  const ref = useRef(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      if (ref.current) ref.current.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(e) {
    const f = e.target.files?.[0];
    setError("");
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Sirf image file chunein (JPG, PNG, WEBP)");
      e.target.value = "";
      return;
    }
    if (f.size > MAX_IMAGE) {
      setError("Image 5MB se choti honi chahiye");
      e.target.value = "";
      return;
    }
    onChange(f);
  }

  return (
    <div className="mb-5 flex items-center gap-4">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-300 bg-gray-100">
        {preview || current ? (
          <img src={preview || current} alt="Teacher" className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-gray-400">📷</span>
        )}
      </div>
      <div className="space-y-2">
        <label htmlFor="teacherImage" className="block text-sm font-medium text-gray-700">
          Photo / تصویر (Optional)
        </label>
        <input
          ref={ref}
          id="teacherImage"
          type="file"
          accept="image/*"
          onChange={pick}
          className="block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:px-3 file:py-2 file:text-white hover:file:bg-emerald-700"
        />
        {file && (
          <button type="button" className="btn ghost" onClick={() => onChange(null)}>
            Remove / ہٹائیں
          </button>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}

export default function Users() {
  const { t } = useLang();
  const { data, error, reload } = useService(() => userService.list());
  const [actionError, setActionError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [editing, setEditing] = useState(null); // null = naya teacher
  if (!data) return <Loading error={error} />;

  function openModal() {
    setEditing(null);
    setImageFile(null);
    setShowModal(true);
  }

  function openEdit(u) {
    setEditing(u);
    setImageFile(null);
    setActionError("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditing(null);
    setImageFile(null);
  }

  async function toggle(u) {
    try {
      await userService.update(u.id, { enabled: !u.enabled });
      setActionError("");
      await reload();
    } catch (e) {
      setActionError(e.message);
    }
  }

  async function saveTeacher(v) {
    const fd = new FormData();
    Object.entries(v).forEach(([k, val]) => fd.append(k, val ?? ""));
    if (imageFile) fd.append("image", imageFile);

    // error aaye to Form khud dikhayega
    if (editing) await userService.update(editing.id, fd);
    else await userService.create(fd);

    await reload();
    closeModal();
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Teachers</h2>

        <button
          onClick={openModal}
          className="rounded-lg bg-orange-500 p-2"
        >
          + Add Teacher
        </button>
      </div>

      {/* Error */}
      {(actionError || error) && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {actionError || error}
        </p>
      )}

      {/* Table */}
      <Table
        heads={["photo", "name", "phone", "email", "salary", "status", "actions"]}
        rows={data.users.map((u) => ({
          key: u.id,
          cells: [
            <Avatar key="img" src={u.image} name={u.name} />,
            u.name,
            <bdi key="p" dir="ltr">{u.phone}</bdi>,
            u.email,
            <bdi key="s" dir="ltr">Rs {(u.salary || 0).toLocaleString("en-PK")}</bdi>,
            <Badge key="b" on={u.enabled} />,
            <div className="row" key="a">
              <button className="border-orange-600 border p-2 text-orange-500 rounded-xl" onClick={() => openEdit(u)}>
                {t("edit")}
              </button>
              <button
                className={"p-2 rounded-xl " + (u.enabled ? "bg-orange-500" : "")}
                onClick={() => toggle(u)}
              >
                {t(u.enabled ? "disable" : "enable")}
              </button>
            </div>,
          ],
        }))}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">
                {editing ? "Edit Teacher" : "Add Teacher"}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="text-2xl text-gray-500 hover:text-red-500"
              >
                &times;
              </button>
            </div>

            <PhotoPicker file={imageFile} current={editing?.image} onChange={setImageFile} />

            <Form
              key={editing?.id || "new"}
              initial={
                editing
                  ? {
                      name: editing.name,
                      phone: editing.phone,
                      email: editing.email,
                      salary: editing.salary,
                    }
                  : {}
              }
              submitLabel="save"
              onSubmit={saveTeacher}
              fields={[
                { name: "name", label: "name" },
                { name: "phone", label: "phone", type: "tel", ltr: true },
                { name: "email", label: "email", type: "email", ltr: true },
                { name: "salary", label: "salary", type: "number", ltr: true },
                // password sirf naya teacher banate waqt
                ...(editing
                  ? []
                  : [
                      { name: "password", label: "password", type: "password", min: 8, ltr: true },
                      { name: "confirmPassword", label: "confirmPassword", type: "password", min: 8, ltr: true },
                    ]),
              ]}
            />

          </div>
        </div>
      )}

    </div>
  );
}