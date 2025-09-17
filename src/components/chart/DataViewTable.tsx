import type { EChartsOption, SeriesOption } from 'echarts'
import {
  Table,
} from '@/components/ui/table'

interface ShadcnDataViewProps {
  option: EChartsOption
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
export function DataViewTable({ option }: ShadcnDataViewProps) {
  const series = option.series as Array<SeriesOption>
  const xAxisData = (option.xAxis as Array<any>)[0].data as Array<any>
  const xAxisName = (option.xAxis as Array<any>)[0].name || 'Category'

  return (
    <div className="max-h-full overflow-y-auto bg-white dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700">
      <Table>
        <thead className="bg-gray-100 dark:bg-gray-800">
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
                <td
                  key={s.name}
                  className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300"
                >
                  {(s.data as Array<any>)[index]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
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


