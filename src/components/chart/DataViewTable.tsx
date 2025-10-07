import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { format } from 'date-fns'
import { Button } from '../ui/button'
import type { EChartsOption, SeriesOption } from 'echarts'
import {
  Table,
} from '@/components/ui/table'

interface ShadcnDataViewProps {
  option: EChartsOption
  height?: string
  enableDownload?: boolean
  enableConvertToFullDateTimes?: boolean
  exportName?: string
  isTimeSeries?: boolean
  closeDrawer?: () => void
}

function convertToFullDateTimes(input: Array<string>): Array<string> {
  const result: Array<string> = [];
  let currentDate: string | null = null;

  for (const item of input) {
    if (item.includes('-')) {
      // Full datetime format
      const [date, time] = item.split(' ');
      currentDate = date;
      result.push(`${date} ${time}`);
    } else if (currentDate) {
      // Only time, use the latest date
      result.push(`${currentDate} ${item}`);
    } else {
      // Time appears before any full date — invalid
      throw new Error("Time provided before any full date.");
    }
  }

  return result;
}


/**
 * DataViewTable is a component that renders a table from the given echarts option.
 *
 * The component takes in an echarts option object as a prop and renders a table
 * with the following structure.
 *
 * The first row of the table is a header row with the category name in the first
 * column and the names of the series in the subsequent columns.
 *
 * The subsequent rows of the table contain the data for each category, with the
 * category name in the first column and the values for each series in the
 * subsequent columns.
 *
 * @param {ShadcnDataViewProps} props The props object with the echarts option.
 * @returns {React.ReactElement} The rendered table component.
 */
export function DataViewTable({
  option,
  height,
  enableConvertToFullDateTimes = false,
  enableDownload = false,
  exportName = 'Chart Data',
  isTimeSeries = false,
  closeDrawer,
}: ShadcnDataViewProps) {
  const series = option.series as Array<SeriesOption>;
  let xAxisData: Array<any> = [];
  let xAxisName = 'Category';

  if (isTimeSeries) {
    xAxisData = (series[0].data as Array<any>).map((item) => {
      const timestamp = item?.value?.[0];
      const date = new Date(timestamp);
      return format(date, 'dd-MM-yyyy HH:mm');
    });
    xAxisName = 'Time';
  } else {
    if (Array.isArray(option.xAxis)) {
      xAxisData = (option.xAxis[0] as any).data ?? [];
      xAxisName = option.xAxis[0]?.name ?? 'Category';
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    } else if (typeof option.xAxis === 'object' && option.xAxis !== null) {
      xAxisData = (option.xAxis as any).data ?? [];
      xAxisName = option.xAxis.name ?? 'Category';
    }

    if (enableConvertToFullDateTimes) {
      xAxisData = convertToFullDateTimes(xAxisData);
    }
  }


  const handleDownload = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Chart Data');

    // Add header row
    const headers = [xAxisName, ...series.map((s) => s.name)];
    worksheet.addRow(headers);

    // Add data rows
    xAxisData.forEach((category, index) => {
      const row = [
        category,
        ...series.map((s) => {
          const val = isTimeSeries
            ? (s.data as Array<any>)[index]?.value?.[1] ?? ''
            : (s.data as Array<any>)[index] ?? '';
          return typeof val === 'object' && val !== null ? JSON.stringify(val) : val;
        }),

      ];
      worksheet.addRow(row);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(blob, `${exportName}-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className={`max-h-full overflow-y-auto bg-white dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700 ${enableDownload ? 'p-4' : ''}`}>
      <div className=" flex justify-between">
        {/* Top Controls */}
        {enableDownload && (
          <>
            {/* Title */}
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Data Table
            </h2>

            <div className="flex justify-end mb-4 gap-2">
              <Button
                onClick={handleDownload}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
              >
                Download
              </Button>
              {closeDrawer && (
                <Button
                  onClick={closeDrawer}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-900 px-4 py-2 rounded text-sm"
                >
                  Close
                </Button>
              )}
            </div>
          </>
        )}
      </div>
      {/* Data Table */}
      <Table height={height ?? '45dvh'}>
        <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0 z-10">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">
              {xAxisName}
            </th>
            {series.map((s) => (
              <th
                key={s.name}
                className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100"
              >
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {xAxisData.map((category, index) => (
            <tr
              key={index}
              className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
            >
              <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{category}</td>
              {series.map((s) => (
                <td key={s.name} className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                  {isTimeSeries
                    ? (s.data as Array<any>)[index]?.value?.[1] ?? ''
                    : (s.data as Array<any>)[index] ?? ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}




export interface RaceChartData {
  timeStamp: string;
  equipmentName: string;
  specificYield: number;
}

interface RaceDataViewProps {
  data: Array<RaceChartData>;
}


/**
 * RaceChartDataViewTable is a component that renders a table from the given
 * RaceChartData array.
 *
 * The component takes in an array of RaceChartData objects as a prop and renders
 * a table with the following structure.
 *
 * The first row of the table is a header row with the column names 'Timestamp',
 * 'Equipment Name', and 'Specific Yield'.
 *
 * The subsequent rows of the table contain the data for each timestamp, with the
 * timestamp in the first column, the equipment name in the second column, and
 * the specific yield in the third column.
 *
 * The rows are sorted by timestamp in ascending order and by specific yield in
 * descending order.
 *
 * @param {RaceDataViewProps} props The props object with the RaceChartData array.
 * @returns {React.ReactElement} The rendered table component.
 */
export function RaceChartDataViewTable({ data }: RaceDataViewProps) {
  const grouped = data.reduce<Record<string, Array<RaceChartData>>>((acc, item) => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (!acc[item.timeStamp]) acc[item.timeStamp] = [];
    acc[item.timeStamp].push(item);
    return acc;
  }, {});

  const timestamps = Object.keys(grouped).sort();

  return (
    <div className="max-h-full overflow-y-auto bg-white dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700">
      <Table>
        <thead className="bg-gray-100 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">
              Timestamp
            </th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">
              Equipment Name
            </th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">
              Specific Yield
            </th>
          </tr>
        </thead>
        <tbody>
          {timestamps.map((ts) =>
            grouped[ts]
              .sort((a, b) => b.specificYield - a.specificYield)
              .map((item, idx) => (
                <tr
                  key={`${ts}-${idx}`}
                  className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-200 dark:border-gray-700"
                >
                  <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{ts}</td>
                  <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{item.equipmentName}</td>
                  <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">{item.specificYield}</td>
                </tr>
              ))
          )}
        </tbody>
      </Table>
    </div>
  );
}


