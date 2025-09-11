import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from './cloudinary.config';

export const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    return {
      folder: 'user-profile',
      allow_format: ['jpg', 'jpeg', 'png'],
    };
  },
});

export default cloudinary;
