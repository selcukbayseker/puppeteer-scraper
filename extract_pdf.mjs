import { PDFParse } from 'pdf-parse';
import { readFileSync } from 'fs';
import { pathToFileURL } from 'url';
import path from 'path';
const filePath = path.resolve('../website_info/PioT_Presentation_eng_04_2026.pdf');
const fileUrl = pathToFileURL(filePath).href;
const parser = new PDFParse({});
await parser.load(fileUrl);
const info = await parser.getInfo();
console.log('Info:', JSON.stringify(info, null, 2));
const numPages = info.numPages || 20;
for (let i = 1; i <= Math.min(numPages, 25); i++) {
  try {
    const text = await parser.getPageText(i);
    console.log(`\n=== PAGE ${i} ===`);
    console.log(text);
  } catch(e) {
    console.log(`Page ${i} error:`, e.message);
    break;
  }
}
