export async function createIcoFromCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return reject(new Error('Canvas to Blob failed'));
      try {
        const arrayBuffer = await blob.arrayBuffer();
        const pngBytes = new Uint8Array(arrayBuffer);
        const pngSize = pngBytes.length;

        // An ICO file starts with a 6-byte header, followed by a 16-byte directory entry per image.
        // We only embed one 256x256 image here.
        const buffer = new ArrayBuffer(22 + pngSize);
        const view = new DataView(buffer);

        // ICONDIR (6 bytes)
        view.setUint16(0, 0, true); // Reserved, typically 0
        view.setUint16(2, 1, true); // Type (1 for ICO)
        view.setUint16(4, 1, true); // Number of images (1)

        // ICONDIRENTRY (16 bytes)
        // For width/height: 256 is represented as 0
        const width = canvas.width === 256 ? 0 : canvas.width;
        const height = canvas.height === 256 ? 0 : canvas.height;
        
        view.setUint8(6, width); // Width
        view.setUint8(7, height); // Height
        view.setUint8(8, 0); // Colors in color palette (0 = no palette)
        view.setUint8(9, 0); // Reserved
        view.setUint16(10, 1, true); // Color planes (1)
        view.setUint16(12, 32, true); // Bits per pixel (32, RGBA)
        view.setUint32(14, pngSize, true); // Image data size in bytes
        view.setUint32(18, 22, true); // Image data offset (22 bytes from start)

        // Append PNG byte data starting at offset 22
        const resultBytes = new Uint8Array(buffer);
        resultBytes.set(pngBytes, 22);

        resolve(new Blob([buffer], { type: 'image/x-icon' }));
      } catch (err) {
        reject(err);
      }
    }, 'image/png');
  });
}
