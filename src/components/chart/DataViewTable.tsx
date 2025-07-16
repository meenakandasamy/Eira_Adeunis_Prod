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
