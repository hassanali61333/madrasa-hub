import mongoose from "mongoose";
const { Schema, model, models } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true, index: true });
const text = { type: String, trim: true, default: "", maxlength: 200 };
const must = { type: String, trim: true, required: true, maxlength: 120 };

// Dakhla form ke helpers
const optionalText = { type: String, trim: true, maxlength: 300 };
const amount = { type: Number, min: 0 };
const choice = (...values) => ({ type: String, enum: values });

const madrasaSchema = new Schema(
  { name: must, enabled: { type: Boolean, default: true } },
  { timestamps: true }
);

const userSchema = new Schema(
  {
    name: must,
    phone: must,
    email: { ...must, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["superadmin", "admin", "user"], required: true },
    madrasa: { type: Schema.Types.ObjectId, ref: "Madrasa", default: null, index: true },
    salary: { type: Number, default: 0, min: 0 }, // nayi line
    image: { type: String, default: "" },
    imageId: { type: String, default: "" },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const classSchema = new Schema(
  { madrasa: ref("Madrasa"), name: must, teacherName: must },
  { timestamps: true }
);
classSchema.index({ madrasa: 1, name: 1 }, { unique: true });

// Sarparast aur qareebi rishtedar
const contactSchema = new Schema(
  {
    name: optionalText,
    relation: optionalText,
    occupation: optionalText,
    postalAddress: optionalText,
    cnic: optionalText,
    whatsapp: optionalText,
  },
  { _id: false }
);

const admissionSchema = new Schema(
  {
    // Form
    formNumber: optionalText,
    formIssueDate: Date,
    requiredClass: optionalText,
    sessionHijri: optionalText,
    sessionGregorian: optionalText,
    photoUrl: optionalText,

    // Talib-e-ilm
    maritalStatus: choice("single", "married"),
    dateOfBirth: Date,
    permanentAddress: optionalText,
    studentWhatsapp: optionalText,
    homeMobile: optionalText,
    cnic: optionalText,
    nationality: optionalText,

    // Sarparast aur fees
    guardian: contactSchema,
    admissionFee: amount,
    monthlyFee: amount,
    studentType: choice("old", "new"),
    residence: choice("resident", "nonResident"),
    support: choice("aided", "nonAided"),

    // Rawalpindi / Islamabad mein rishtedar
    localRelative: contactSchema,

    // Taleemi kawaif
    education: {
      quranStudy: choice("hifz", "nazra"),
      quranMarks: optionalText,
      schoolEducation: optionalText,
      schoolGrade: optionalText,
      previousMadrasa: optionalText,
      previousMarks: optionalText,
    },

    // Daftari istemal
    office: {
      examinerName: optionalText,
      examinerRemarks: optionalText,
      academicAbility: optionalText,
      residence: choice("resident", "nonResident"),
      support: choice("aided", "nonAided"),
      condition: choice("conditional", "unconditional"),
      conditionDetails: optionalText,
      conditionDuration: optionalText,
    },
  },
  { _id: false }
);

const studentSchema = new Schema(
  {
    image: { type: String, default: "" },
imageId: { type: String, default: "" },
   admissionFee: { type: Number, min: 0, required: true },
monthlyFee:   { type: Number, min: 0, required: true },
    madrasa: ref("Madrasa"),
    classRoom: ref("ClassRoom"),
    dateOfAdmission: { type: Date, default: Date.now },
    name: must,
    rollNo: { type: Number, min: 1, required: true },
    fatherName: must,

   
    dateOfBirth: { type: Date, required: true },
    currentCompleteAddress: optionalText,
    permanentCompleteAddress: optionalText,
    contactNumber: optionalText,
    bformNumber: optionalText,
    nationality: optionalText,
    guardiansName: optionalText,
    relationofGuardian: optionalText,
    guardianOccupation: optionalText,
    guardianPostalAddress: optionalText,
    guardianCnic: optionalText,
    guardianWhatsapp: optionalText,
    localRelativeName: optionalText,
    localRelativeRelation: optionalText,
    localRelativeOccupation: optionalText,
    localRelativePostalAddress: optionalText,
    localRelativeCnic: optionalText,
    localRelativeWhatsapp: optionalText,
    educationQuranStudy: choice("hifz", "nazra"),
    lastEducation: optionalText,
    nameofschool: optionalText,
    conditional: choice("conditional", "unconditional"),
    conditionDetails: optionalText,
  },
  { timestamps: true }
);
studentSchema.index({ classRoom: 1, rollNo: 1 }, { unique: true });

export const Madrasa = models.Madrasa || model("Madrasa", madrasaSchema);
export const User = models.User || model("User", userSchema);
export const ClassRoom = models.ClassRoom || model("ClassRoom", classSchema);
export const Student = models.Student || model("Student", studentSchema);