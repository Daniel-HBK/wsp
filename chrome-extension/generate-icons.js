#!/usr/bin/env node

/**
 * Icon Generator for Chrome Extension
 *
 * This script generates placeholder icons for the extension.
 * For production, replace these with proper branded icons.
 *
 * Usage: node generate-icons.js
 */

const fs = require("fs");
const path = require("path");

// Create icons directory if it doesn't exist
const iconsDir = path.join(__dirname, "icons");
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Function to generate SVG placeholder icon
function generateSVGIcon(size) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  ${svgContent}
  <!-- Letters WSP -->
  <text x="${size / 2}" y="${size / 2 + size / 8}" 
        font-family="Arial, sans-serif" 
        font-size="${size / 4}" 
        font-weight="bold" 
        fill="white" 
</svg>`;
}

// Function to convert SVG to PNG (requires canvas or sharp library)
// For simplicity, we'll just create SVG files and instructions to convert
function createIcon(size) {
  const svg = generateSVGIcon(size);
  const svgPath = path.join(iconsDir, `icon${size}.svg`);
  fs.writeFileSync(svgPath, svg);
  console.log(`✓ Created ${svgPath}`);
}

// Generate icons
console.log("🎨 Generating Chrome Extension Icons...\n");

createIcon(16);
createIcon(48);
createIcon(128);

console.log("\n📝 SVG icons created successfully!");
console.log("\n⚠️  Note: Chrome extensions require PNG files.");
console.log(
  "Please convert the SVG files to PNG using one of these methods:\n"
);
console.log("Method 1 - Online Converter:");
console.log("  1. Visit https://cloudconvert.com/svg-to-png");
console.log("  2. Upload each SVG file");
console.log("  3. Download the PNG versions\n");
console.log("Method 2 - ImageMagick (if installed):");
console.log("  convert icons/icon16.svg icons/icon16.png");
console.log("  convert icons/icon48.svg icons/icon48.png");
console.log("  convert icons/icon128.svg icons/icon128.png\n");
console.log("Method 3 - Inkscape (if installed):");
console.log("  inkscape icons/icon16.svg --export-filename=icons/icon16.png");
console.log("  inkscape icons/icon48.svg --export-filename=icons/icon48.png");
console.log(
  "  inkscape icons/icon128.svg --export-filename=icons/icon128.png\n"
);
console.log("Method 4 - Node.js with sharp:");
console.log("  npm install sharp");
console.log("  Then run: node convert-icons.js\n");

// Create a helper script for sharp conversion
const sharpScript = `// Convert SVG to PNG using sharp
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function convertIcon(size) {
  const svgPath = path.join(__dirname, 'icons', \`icon\${size}.svg\`);
  const pngPath = path.join(__dirname, 'icons', \`icon\${size}.png\`);
  
  await sharp(svgPath)
    .resize(size, size)
    .png()
    .toFile(pngPath);
    
  console.log(\`✓ Converted icon\${size}.png\`);
}

(async () => {
  console.log('🔄 Converting SVG icons to PNG...\\n');
  await convertIcon(16);
  await convertIcon(48);
  await convertIcon(128);
  console.log('\\n✅ All icons converted successfully!');
})();
`;

fs.writeFileSync(path.join(__dirname, "convert-icons.js"), sharpScript);
console.log("💡 Helper script created: convert-icons.js");
console.log("   Run after installing sharp: node convert-icons.js\n");

console.log("✨ Done! Icons are in the icons/ directory.");
