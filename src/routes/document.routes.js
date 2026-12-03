import { Router } from "express";
import multer from "multer";
import { generateDocuments, generateAndDisplay } from "../controllers/document.controller.js";

const router = Router();

// Multipart middleware برای فایل‌های Word
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    // فقط فایل‌های Word را قبول کن
    const allowedMimes = [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "application/vnd.ms-word.document.macroEnabled.12"
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only Word documents (.docx, .doc) are allowed"));
    }
  }
});

router.post("/generate", upload.array("files"), generateDocuments);
router.post("/display", upload.array("files"), generateAndDisplay);

export default router;
