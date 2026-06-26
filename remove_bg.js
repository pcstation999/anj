const { Jimp } = require('jimp');

async function removeWhiteBackground() {
  console.log('Reading image...');
  // Use the original artifact image just to be safe it hasn't been corrupted
  const image = await Jimp.read('C:\\Users\\SBS\\.gemini\\antigravity\\brain\\3ea54256-88e5-4f54-a0a0-c6fb81bc7007\\media__1782435878000.png');
  
  console.log('Processing pixels...');
  // Scan all pixels
  image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
    const r = this.bitmap.data[idx + 0];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    
    // Calculate brightness / average to detect white
    // Typical JPEG white artifacting might drop down to 200, but the logo is dark blue/orange.
    // Dark blue is roughly r<100, g<100, b>100
    // Orange is roughly r>200, g>100, b<100
    // White background is usually r>230, g>230, b>230
    
    if (r > 220 && g > 220 && b > 220) {
      this.bitmap.data[idx + 0] = 255;
      this.bitmap.data[idx + 1] = 255;
      this.bitmap.data[idx + 2] = 255;
      this.bitmap.data[idx + 3] = 0; // Transparent
    }
  });

  console.log('Saving as logo_transparent.png...');
  await image.write('public/logo_transparent.png');
  console.log('Success!');
}

removeWhiteBackground().catch(err => {
  console.error(err);
  process.exit(1);
});
