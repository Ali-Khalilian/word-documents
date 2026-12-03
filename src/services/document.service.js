import { renderDocx } from "./template.service.js";
import { AppError } from "../utils/app-error.js";
import JSZip from "jszip";

export async function generateDocx(request) {
  // بررسی اینکه فرم (template) موجود است
  if (!request.template || !(request.template instanceof Buffer)) {
    throw new AppError("Template must be a Buffer (uploaded Word file)", 400);
  }

  if (!request.forms || request.forms.length === 0) {
    throw new AppError("Forms array is required.", 400);
  }

  if (!request.data || typeof request.data !== "object") {
    throw new AppError("Data object is required.", 400);
  }

  const formName = request.forms[0];
  
  try {
    const docxBuffer = renderDocx(request.template, request.data);
    
    return {
      buffer: docxBuffer,
      filename: `${formName}.docx`
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Could not process form: ${error.message}`, 500);
  }
}

export async function generateMultipleDocx(request) {
  // بررسی اینکه فرم‌ها (templates) موجود است
  if (!request.templates || !Array.isArray(request.templates) || request.templates.length === 0) {
    throw new AppError("Templates must be an array of Buffers (uploaded Word files)", 400);
  }

  if (!request.forms || request.forms.length === 0) {
    throw new AppError("Forms array is required.", 400);
  }

  if (!request.data || typeof request.data !== "object") {
    throw new AppError("Data object is required.", 400);
  }

  console.log("📋 Request Details:");
  console.log(`   Templates: ${request.templates.length}`);
  console.log(`   Forms: ${request.forms.join(", ")}`);
  console.log(`   Data keys: ${Object.keys(request.data).join(", ")}`);

  try {
    const zip = new JSZip();

    // برای هر template و form - باید ترتیب match کنه
    let fileIndex = 1;
    
    for (let i = 0; i < request.templates.length; i++) {
      const template = request.templates[i];
      const form = request.forms[i] || `form_${i}`;
      
      console.log(`📄 Processing: ${i} -> template[${i}] with form name: ${form}`);
      
      const docxBuffer = renderDocx(template, request.data);
      
      let fileName = `${form}.docx`;
      if (request.templates.length > 1 || request.forms.length > 1) {
        fileName = `${form}_${fileIndex}.docx`;
      }
      
      console.log(`💾 Saving as: ${fileName}`);
      
      zip.file(fileName, docxBuffer);
      fileIndex++;
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    
    return {
      buffer: zipBuffer,
      filename: `documents-${Date.now()}.zip`
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(`Could not generate ZIP: ${error.message}`, 500);
  }
}
