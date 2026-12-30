import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";

// Temporary directory for document processing
const uploadDir = path.resolve(process.cwd(), "uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      crypto.randomUUID() +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

const allowedTypes = [
  "application/pdf",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  "application/vnd.openxmlformats-officedocument.presentationml.presentation",

  "image/png",
  "image/jpeg",
];

export const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only PDF, DOCX, XLSX, PPTX, JPG and PNG files are allowed"
        )
      );
    }
  },
});