export function formatDate(dateString: string, format: string): string {
  const dateObject = new Date(dateString);

  const day = String(dateObject.getDate()).padStart(2, '0');
  const month = String(dateObject.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const year = dateObject.getFullYear();

  const hours = String(dateObject.getHours()).padStart(2, '0');
  const minutes = String(dateObject.getMinutes()).padStart(2, '0');

  switch (format) {
    case 'dd-mm-yyyy':
      return `${day}-${month}-${year}`;
    case 'dd-mm-yyyy hh:mm':
      return `${day}-${month}-${year} ${hours}:${minutes}`;
    case 'mm/dd/yyyy':
    case 'yyyy-mm-dd':
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    case 'yyyy-mm-dd hh:mm':
      return `${year}-${month}-${day} ${hours}:${minutes}`;
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}
