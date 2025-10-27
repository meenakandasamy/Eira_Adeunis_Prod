function convertFileToBase64(file: File): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        const base64String = result.split("base64,")[1] || null;
        resolve(base64String);
      } else {
        resolve(null);
      }
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });
}
