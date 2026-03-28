import { deleteObject, getDownloadURL, ref as sRef, uploadBytes } from "firebase/storage";
import { storage } from "./config";

export const uploadFile = async (file) => {
  const fileLink = `images/${file.name}`;
  let downloadURL = "";
  let isSuccessful = false;
  const imageReference = sRef(storage, fileLink);

  try {
    await uploadBytes(imageReference, file);
    downloadURL = await getDownloadURL(imageReference);
    isSuccessful = true;
  } catch (_err) {
    // upload failed
  }

  return [isSuccessful, downloadURL];
};

export const deleteFile = async (url) => {
  const fileRef = sRef(storage, url);
  try {
    await deleteObject(fileRef);
  } catch (_error) {
    // file deletion failed
  }
};

export const getImageLinkOfExistingImage = async (imageFileName) => {
  const fileLink = `images/${imageFileName}`;
  let imageLink = "";
  const imageReference = sRef(storage, fileLink);
  try {
    imageLink = await getDownloadURL(imageReference);
  } catch (_err) {
    // failed to get image link
  }
  return imageLink;
};
