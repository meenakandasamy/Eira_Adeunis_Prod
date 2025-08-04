import type { EChartsOption, SeriesOption } from 'echarts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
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
    <div style={{ maxHeight: '100%', overflowY: 'auto' }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{xAxisName}</TableHead>
            {series.map((s) => (
              <TableHead key={s.name}>{s.name}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {xAxisData.map((category, index) => (
            <TableRow key={index}>
              <TableCell>{category}</TableCell>
              {series.map((s) => (
                <TableCell key={s.name}>{(s.data as Array<any>)[index]}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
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
    <div style={{ maxHeight: '100%', overflowY: 'auto' }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Timestamp</TableHead>
            <TableHead>Equipment Name</TableHead>
            <TableHead>Specific Yield</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {timestamps.map(ts => (
            grouped[ts]
              .sort((a, b) => b.specificYield - a.specificYield)
              .map((item, idx) => (
                <TableRow key={`${ts}-${idx}`}>
                  <TableCell>{ts}</TableCell>
                  <TableCell>{item.equipmentName}</TableCell>
                  <TableCell>{item.specificYield}</TableCell>
                </TableRow>
              ))
          ))}
        </TableBody>
      </Table>
    </div>
  );
}