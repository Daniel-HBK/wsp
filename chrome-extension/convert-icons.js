// Convert SVG to PNG using sharp
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function convertIcon(size) {
  const svgPath = path.join(__dirname, 'icons', `icon${size}.svg`);
  const pngPath = path.join(__dirname, 'icons', `icon${size}.png`);
  
  await sharp(svgPath)
    .resize(size, size)
    .png()
    .toFile(pngPath);
    
  console.log(`✓ Converted icon${size}.png`);
}

(async () => {
  console.log('🔄 Converting SVG icons to PNG...\n');
  await convertIcon(16);
  await convertIcon(48);
  await convertIcon(128);
  console.log('\n✅ All icons converted successfully!');
})();
