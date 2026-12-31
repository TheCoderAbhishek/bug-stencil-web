export type ScreenshotProblem = 'rejectedBody' | 'tooManyPixels' | 'unreadable';

export const maxScreenshotBytes = 5 * 1024 * 1024;
const maxPixels = 12_000_000;

export interface Screenshot {
  file: File;
  type: 'PNG' | 'JPEG';
  /** Object URL for the preview. Release it when the picture goes away. */
  previewUrl: string;
}

/** Looks at the first bytes, because a file name can say anything. */
async function readType(file: File): Promise<Screenshot['type'] | null> {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const startsWith = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'PNG';
  return startsWith(0xff, 0xd8, 0xff) ? 'JPEG' : null;
}

/** Finds a picture that the service would refuse before the person sends the form. */
export async function readScreenshot(
  file: File,
): Promise<{ screenshot: Screenshot } | { problem: ScreenshotProblem }> {
  if (file.size === 0 || file.size > maxScreenshotBytes) return { problem: 'rejectedBody' };
  try {
    const type = await readType(file);
    if (type === null) return { problem: 'rejectedBody' };
    const image = await createImageBitmap(file);
    const pixels = image.width * image.height;
    image.close();
    if (pixels > maxPixels) return { problem: 'tooManyPixels' };
    return { screenshot: { file, type, previewUrl: URL.createObjectURL(file) } };
  } catch {
    return { problem: 'unreadable' };
  }
}

export function fromServiceCode(code: string): ScreenshotProblem | null {
  switch (code) {
    case 'screenshot_too_large':
    case 'request_too_large':
    case 'screenshot_type_unsupported':
      return 'rejectedBody';
    case 'screenshot_dimensions_too_large':
      return 'tooManyPixels';
    case 'screenshot_unreadable':
      return 'unreadable';
    default:
      return null;
  }
}
