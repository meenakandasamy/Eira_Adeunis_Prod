// utils/fileToBase64.ts
export const fileToBase64 = (file: File): Promise<string | null> => {
  return new Promise((resolve, reject) => {
    if (!(file instanceof File)) {
      resolve(null);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      const base64String = reader.result
        ? (reader.result as string).split('base64,')[1]
        : null;
      resolve(base64String);
    };

    reader.onerror = (error) => {
      console.error('Error converting file to Base64:', error);
      reject(error);
    };
  });
};
