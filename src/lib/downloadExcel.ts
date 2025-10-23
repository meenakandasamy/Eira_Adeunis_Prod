import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';



export const exportToExcel = async (data: Array<any>, fileName = 'data') => {
  console.log(data,"data");
  
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');

  if (data.length > 0) {
    // Define columns dynamically
    worksheet.columns = Object.keys(data[0]).map((key) => ({
      header: key,
      key: key,
      width: 20,
    }));

    // Process each item
    data.forEach((item) => {
      const formattedItem: Record<string, any> = {};

      Object.entries(item).forEach(([key, value]) => {
        // If the key ends with "Date" and value is a valid number, format it
        if (key.toLowerCase().endsWith('date') && typeof value === 'number' && !isNaN(value)) {
          formattedItem[key] = formatDate(value);
        } else {
          formattedItem[key] = value;
        }
      });

      worksheet.addRow(formattedItem);
    });
  }

  // Generate the Excel file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const year = today.getFullYear();
  const formattedDate = `${day}-${month}-${year}`;
  saveAs(blob, `${fileName}_${formattedDate}.xlsx`);
};

// Helper: convert timestamp to yyyy-MM-dd HH:mm
const formatDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};


export const exportToCSV = async (data: Array<any>, fileName = 'data') => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Sheet1');

  if (data.length > 0) {
    worksheet.columns = Object.keys(data[0]).map((key) => ({
      header: key,
      key: key,
      width: 20,
    }));

    data.forEach((item) => {
      worksheet.addRow(item);
    });
  }

  const buffer = await workbook.csv.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'text/csv;charset=utf-8;',
  });

  saveAs(blob, `${fileName}.csv`);
};
