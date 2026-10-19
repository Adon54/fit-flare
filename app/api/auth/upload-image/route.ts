import { NextResponse } from 'next/server';
import imageSize from 'image-size';

import cloudinary from '../../../../services/cloudinary';
import { catchHandler } from '../../../../services/wrapper';
import { adminAuth, adminDB } from '../../../../services/firebaseAdmin';

export const POST = catchHandler(async (req: Request) => {
  const uid = req.headers.get('x-auth-user-id');

  const formData = await req.formData();

  const image = formData.get('image');

  // Ensure an image was uploaded
  if (!(image instanceof File)) {
    console.log('not a file');
    return NextResponse.json(
      { error: 'No image file was found.' },
      { status: 400 },
    );
  }

  // Only allow image files
  if (!image.type.startsWith('image/')) {
    console.log('not an image');
    return NextResponse.json(
      { error: 'Only image files are allowed.' },
      { status: 400 },
    );
  }

  // Maximum file size: 2 MB
  const MAX_FILE_SIZE = 2 * 1024 * 1024;

  if (image.size > MAX_FILE_SIZE) {
    console.log('more than 5mb');
    return NextResponse.json(
      { error: 'Image size must not exceed 5 MB.' },
      { status: 400 },
    );
  }

  // Convert File -> Buffer
  const bytes = await image.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Read image dimensions
  const { width, height } = imageSize(buffer);

  if (!width || !height) {
    return NextResponse.json(
      { error: 'Unable to determine image dimensions.' },
      { status: 400 },
    );
  }

  if (width > 500 || height > 500) {
    return NextResponse.json(
      { error: 'Image dimensions must not exceed 500 × 500 pixels' },
      { status: 400 },
    );
  }

  const doc = await adminDB.collection('users').doc(uid).get();
  const user = doc.data();
  const oldPublicId = user.publicId;

  // Delete old photo of user
  if (oldPublicId) {
    await cloudinary.uploader.destroy(oldPublicId);
  }

  // Upload to Cloudinary
  const result = await new Promise<{
    secure_url: string;
    public_id: string;
  }>((resolve, reject) =>
    cloudinary.uploader
      .upload_stream({ folder: 'profile-images' }, (error, result) => {
        if (error || !result) {
          reject(error);
          return;
        }

        resolve(result);
      })
      .end(buffer),
  );

  // update users's photo url and public id
  await adminAuth.updateUser(uid, {
    photoURL: result.secure_url,
  });

  await adminDB.collection('users').doc(uid).update({
    photoPublicId: result.public_id,
  });

  // Image uploading done
  return NextResponse.json({
    message: 'Image uploaded successfully.',
    photo: result.secure_url,
  });
});
