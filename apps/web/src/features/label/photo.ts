/** The longest side a photo is shrunk to before it's sent. Enough to tell rice from bulgur. */
const LONGEST = 1600;

/** A photo from the camera or the library as a JPEG, base64 without the `data:` prefix. */
export async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, LONGEST / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL('image/jpeg', 0.82).split(',')[1] ?? '';
}
