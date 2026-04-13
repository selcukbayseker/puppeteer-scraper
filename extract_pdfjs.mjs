import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { readFileSync } from 'fs';
import path from 'path';

// Use NodeCanvasFactory approach for Node.js
const workerPath = new URL('./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs', import.meta.url);
pdfjsLib.GlobalWorkerOptions.workerSrc = workerPath.href;

const filePath = path.resolve('../website_info/PioT_Presentation_eng_04_2026.pdf');
const data = new Uint8Array(readFileSync(filePath));

const doc = await pdfjsLib.getDocument({ data }).promise;
console.log(`Total pages: ${doc.numPages}`);

for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const content = await page.getTextContent();
  const text = content.items.map(item => item.str).join(' ');
  console.log(`\n=== PAGE ${i} ===`);
  console.log(text);
}
