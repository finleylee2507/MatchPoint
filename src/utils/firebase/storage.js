import { deleteObject, getDownloadURL, ref as sRef, uploadBytes } from "firebase/storage";
import { storage } from "./config";

export const uploadFile = async (file) => {
  const fileLink = `images/${file.name}`;
  const imageReference = sRef(storage, fileLink);

  try {
    await uploadBytes(imageReference, file);
    const downloadURL = await getDownloadURL(imageReference);
    return [true, downloadURL];
  } catch (_err) {
    return [false, ""];
  }
};

export const deleteFile = async (url) => {
  const fileRef = sRef(storage, url);
  try {
    await deleteObject(fileRef);
  } catch (_error) {
    // file deletion failed
  }
};

export const getImageUrl = async (imageFileName) => {
  const fileLink = `images/${imageFileName}`;
  const imageReference = sRef(storage, fileLink);
  try {
    return await getDownloadURL(imageReference);
  } catch (_err) {
    return "";
  }
};
