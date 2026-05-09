export type IconStyle = 'square' | 'rounded' | 'circle';

export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
  styling: IconStyle
): Promise<HTMLCanvasElement> {
  const image = new Image();
  image.src = imageSrc;
  
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
  });

  const canvas = document.createElement('canvas');
  // 256x256 is the standard high-resolution icon size for Windows 10
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error('No 2d context available');

  ctx.clearRect(0, 0, 256, 256);

  if (styling === 'circle') {
    ctx.beginPath();
    ctx.arc(128, 128, 128, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
  } else if (styling === 'rounded') {
    // Squircle/rounded rect corners
    const radius = 48; // Smooth 48px rounding
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(256 - radius, 0);
    ctx.quadraticCurveTo(256, 0, 256, radius);
    ctx.lineTo(256, 256 - radius);
    ctx.quadraticCurveTo(256, 256, 256 - radius, 256);
    ctx.lineTo(radius, 256);
    ctx.quadraticCurveTo(0, 256, 0, 256 - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.clip();
  }
  // 'square' doesn't need specific clipping.

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    256,
    256
  );

  return canvas;
}
