import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { AppError } from "../utils/app-error.js";

export function renderDocx(templateBuffer, data) {
  try {
    const zip = new PizZip(templateBuffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: {
        start: "{{",
        end: "}}"
      },
      // Missing placeholders are reported instead of silently becoming blank.
      nullGetter(part) {
        throw new Error(`Missing template value: ${part.value}`);
      }
    });

    doc.render(data);
    return doc.getZip().generate({
      type: "nodebuffer",
      compression: "DEFLATE"
    });
  } catch (error) {
    throw new AppError(`Could not populate Word template: ${error.message}`, 422);
  }
}
