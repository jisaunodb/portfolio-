import { v2 as cloudinary } from 'cloudinary';

function cleanEnv(val?: string): string {
  return (val || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    cleanEnv(process.env.CLOUDINARY_CLOUD_NAME) &&
      cleanEnv(process.env.CLOUDINARY_API_KEY) &&
      cleanEnv(process.env.CLOUDINARY_API_SECRET),
  );
}

export function configureCloudinary(): boolean {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: cleanEnv(process.env.CLOUDINARY_CLOUD_NAME),
    api_key: cleanEnv(process.env.CLOUDINARY_API_KEY),
    api_secret: cleanEnv(process.env.CLOUDINARY_API_SECRET),
    secure: true,
  });

  return true;
}

export async function uploadImageBuffer(
  buffer: Buffer,
  folder: string,
): Promise<{ url: string; publicId: string }> {
  if (!configureCloudinary()) {
    throw new Error('Cloudinary is not configured in backend environment variables.');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `foyzur-portfolio/${folder}`,
        resource_type: 'image',
        timeout: 25000,
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          const message =
            error instanceof Error
              ? error.message
              : typeof (error as { message?: unknown })?.message === 'string'
                ? String((error as { message?: string }).message)
                : 'Cloudinary upload failed.';
          return reject(new Error(message));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryAsset(publicId?: string | null): Promise<void> {
  if (!publicId || !configureCloudinary()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch {
    // Non-fatal cleanup error
  }
}
