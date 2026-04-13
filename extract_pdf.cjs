const pdf = require('pdf-parse');
const fs = require('fs');
const data = fs.readFileSync('../website_info/PioT_Presentation_eng_04_2026.pdf');
pdf(data).then(result => {
  console.log(result.text);
}).catch(e => {
  console.error('Error:', e.message);
  // Try alternative
  const mod = require('pdf-parse');
  console.log('Module keys:', Object.keys(mod));
});
