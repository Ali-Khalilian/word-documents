import { generateDocx, generateMultipleDocx } from "../services/document.service.js";
import { AppError } from "../utils/app-error.js";

export async function generateDocuments(req, res, next) {
  try {
    // بررسی فایل‌ها
    if (!req.files || req.files.length === 0) {
      throw new AppError("No Word files uploaded. Please send template files.", 400);
    }

    // پارس کردن JSON data از body
    let data = {};
    if (req.body.data) {
      try {
        data = typeof req.body.data === "string" ? JSON.parse(req.body.data) : req.body.data;
      } catch (e) {
        throw new AppError("Invalid JSON in data field.", 400);
      }
    }

    // ساخت request
    const request = {
      psp: req.body.psp?.trim(),
      forms: Array.isArray(req.body.forms) ? req.body.forms : (req.body.forms?.trim().split(",").map(f => f.trim()) || []),
      templates: req.files.map(f => f.buffer),
      data: data,
      convertToPdf: req.body.convertToPdf === "true" || req.body.convertToPdf === true
    };

    // بررسی فیلدهای مورد نیاز
    if (!request.psp || request.psp.length === 0) {
      throw new AppError("PSP is required.", 400);
    }
    if (!request.forms || request.forms.length === 0) {
      throw new AppError("Forms array is required.", 400);
    }

    // اگر یک فرم و یک فایل بود، فقط آن فایل برگردان
    if (request.forms.length === 1 && request.templates.length === 1) {
      const { buffer, filename } = await generateDocx({
        psp: request.psp,
        forms: request.forms,
        template: request.templates[0],
        data: request.data,
        convertToPdf: request.convertToPdf
      });

      const contentType = request.convertToPdf 
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

      res.status(200);
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Length", buffer.length);

      res.end(buffer);
    } else {
      // بقیه موارد: ZIP برگردان
      const { buffer, filename } = await generateMultipleDocx({
        psp: request.psp,
        forms: request.forms,
        templates: request.templates,
        data: request.data,
        convertToPdf: request.convertToPdf
      });

      res.status(200);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Length", buffer.length);

      res.end(buffer);
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    next(error);
  }
}

export async function generateAndDisplay(req, res, next) {
  try {
    // بررسی فایل‌ها
    if (!req.files || req.files.length === 0) {
      throw new AppError("No Word files uploaded. Please send template files.", 400);
    }

    // پارس کردن JSON data از body
    let data = {};
    if (req.body.data) {
      try {
        data = typeof req.body.data === "string" ? JSON.parse(req.body.data) : req.body.data;
      } catch (e) {
        throw new AppError("Invalid JSON in data field.", 400);
      }
    }

    // ساخت request
    const request = {
      psp: req.body.psp?.trim(),
      forms: Array.isArray(req.body.forms) ? req.body.forms : (req.body.forms?.trim().split(",").map(f => f.trim()) || []),
      templates: req.files.map(f => f.buffer),
      data: data,
      convertToPdf: req.body.convertToPdf === "true" || req.body.convertToPdf === true
    };

    // بررسی فیلدهای مورد نیاز
    if (!request.psp || request.psp.length === 0) {
      throw new AppError("PSP is required.", 400);
    }
    if (!request.forms || request.forms.length === 0) {
      throw new AppError("Forms array is required.", 400);
    }

    // اگر یک فرم و یک فایل بود، فقط آن فایل برگردان
    if (request.forms.length === 1 && request.templates.length === 1) {
      const { buffer, filename } = await generateDocx({
        psp: request.psp,
        forms: request.forms,
        template: request.templates[0],
        data: request.data,
        convertToPdf: request.convertToPdf
      });

      const contentType = request.convertToPdf 
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

      res.status(200);
      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Length", buffer.length);

      res.end(buffer);
    } else {
      // بقیه موارد: ZIP برگردان
      const { buffer, filename } = await generateMultipleDocx({
        psp: request.psp,
        forms: request.forms,
        templates: request.templates,
        data: request.data,
        convertToPdf: request.convertToPdf
      });

      res.status(200);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Content-Length", buffer.length);

      res.end(buffer);
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    next(error);
  }
}
