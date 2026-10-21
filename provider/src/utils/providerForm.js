// buildProviderFormData turns the contact form into the multipart body the API expects.
// fields is the text values. imageFile is the chosen photo, or null. removeImage tells the API to delete the current photo.
export const buildProviderFormData = ({ fields, imageFile, removeImage = false }) => {
  // formData is the body of the create or update request. It can hold both text and the image file.
  const formData = new FormData();

  Object.entries(fields).forEach(([key, value]) => {
    // Skip missing values so the request does not send the word "null" or "undefined".
    if (value === undefined || value === null) {
      return;
    }
    // normalized is a trimmed string, or the original value when the field is not text.
    const normalized = typeof value === 'string' ? value.trim() : value;
    // The local organization name is still sent when it is blank so the API can clear that field.
    if (key === 'organizationNameLocal') {
      formData.append(key, typeof normalized === 'string' ? normalized : '');
      return;
    }
    // Other empty strings are left out. The API then keeps its own default for that field.
    if (normalized === '') {
      return;
    }
    formData.append(key, normalized);
  });

  // The file input's name on the server is "image".
  if (imageFile) {
    formData.append('image', imageFile);
  }

  // removeImage is the string "true" because FormData only sends text and files.
  if (removeImage) {
    formData.append('removeImage', 'true');
  }

  return formData;
};
