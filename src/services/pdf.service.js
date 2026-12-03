import { convert } from "docx2pdf-converter";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { AppError } from "../utils/app-error.js";

export async function convertDocxToPdf(docxBuffer) {
  let tempDocxPath = null;
  let tempPdfPath = null;

  try {
    if (!docxBuffer || !(docxBuffer instanceof Buffer)) {
      throw new AppError("Invalid DOCX buffer", 400);
    }

    console.log(`📄 Converting DOCX to PDF... (${docxBuffer.length} bytes)`);
    
    // Create temporary file paths
    const tempDir = os.tmpdir();
    const timestamp = Date.now();
    tempDocxPath = path.join(tempDir, `temp-${timestamp}.docx`);
    tempPdfPath = path.join(tempDir, `temp-${timestamp}.pdf`);

    // Write DOCX buffer to temporary file
    await fs.writeFile(tempDocxPath, docxBuffer);
    console.log(`📝 Temporary DOCX created: ${tempDocxPath}`);

    // Convert DOCX to PDF using docx2pdf-converter
    await new Promise((resolve, reject) => {
      try {
        convert(tempDocxPath, tempPdfPath);
        // Give it a moment to complete the conversion
        setTimeout(resolve, 1000);
      } catch (err) {
        reject(err);
      }
    });

    // Read the generated PDF file
    const pdfBuffer = await fs.readFile(tempPdfPath);
    console.log(`✅ PDF conversion successful (${pdfBuffer.length} bytes)`);
    
    // Clean up temporary files
    await fs.unlink(tempDocxPath).catch(() => {});
    await fs.unlink(tempPdfPath).catch(() => {});
    
    return pdfBuffer;
  } catch (error) {
    console.error("❌ PDF conversion error:", error.message);
    
    // Clean up on error
    if (tempDocxPath) await fs.unlink(tempDocxPath).catch(() => {});
    if (tempPdfPath) await fs.unlink(tempPdfPath).catch(() => {});
    
    throw new AppError(`Could not convert DOCX to PDF: ${error.message}`, 500);
  }
}
