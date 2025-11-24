import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { renderToString } from 'react-dom/server';
import { RaceChartDataViewTable } from './DataViewTable';
import type { EChartsOption } from 'echarts';

export interface RaceChartData {
    timeStamp: string;
    equipmentName: string;
    specificYield: number;
}

function getResponsiveTitleFontSize(): number {
    if (typeof window === 'undefined') return 16 // default for SSR or unknown env

    const width = window.innerWidth;

    if (width < 480) return 12;       // Small mobile devices
    if (width < 768) return 14;       // Tablets or large phones
    return 16;                        // Desktop
}


/**
 * Generates a bar chart race option for ECharts with built-in Excel export.
 */
export function generateRaceChartOption(data?: Array<RaceChartData>): EChartsOption {
    if (!data || data.length === 0) {
        return {
            title: { text: 'No Data Available' },
            series: [],
        };
    }

const timestamps = Array.from(new Set(data.map(d => d.timeStamp)))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    async function exportToExcel() {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Inverter yield ranking');

        const header = ['Timestamp', 'Equipment Name', 'Specific Yield'];
        sheet.addRow(header);

        for (const ts of timestamps) {
            const frameData = data!
                .filter(d => d.timeStamp === ts)
                .sort((a, b) => b.specificYield - a.specificYield);

            frameData.forEach(item => {
                sheet.addRow([ts, item.equipmentName, item.specificYield]);
            });
        }

        const buffer = await workbook.xlsx.writeBuffer();
        const titleText = 'Inverter yield ranking';
        const locale = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const filename = `${titleText}-${locale}.xlsx`;

        saveAs(new Blob([buffer]), filename);
    }

    return {
        baseOption: {
            timeline: {
                axisType: 'category',
                autoPlay: true,
                playInterval: 2000,
                loop: false,
                data: timestamps,
            },
            title: { text: 'Inverter yield ranking', textStyle: { fontSize: getResponsiveTitleFontSize() }, },
            grid: {
                top: 80,
                containLabel: true,
            },
            xAxis: {
                name: 'Specific Yield',
                type: 'value',
                max: 'dataMax',
                axisLabel: { formatter: '{value}' },
                nameLocation: 'middle',
                nameGap: 35,
            },
            aria: {
                enabled: true
            },
            yAxis: {
                name: 'Equipment Name',
                type: 'category',
                inverse: true,
                axisLabel: { show: true },
                nameLocation: 'middle',
                nameGap: 55,
            },

            series: [
                {
                    type: 'bar',
                    realtimeSort: true,
                    label: {
                        show: true,
                        position: 'right',
                        valueAnimation: true,
                    },
                    itemStyle: {
                        color: '#5470C6',
                    },
                },
            ],
            animationDuration: 1000,
            animationDurationUpdate: 1000,
            animationEasing: 'linear',
            visualMap: undefined,
        },

        options: timestamps.map(ts => {
            const frameData = data
                .filter(d => d.timeStamp === ts)
                .sort((a, b) => b.specificYield - a.specificYield);

            return {
                title: { text: `Inverter yield ranking`, subtext: `${ts}`, textStyle: { fontSize: getResponsiveTitleFontSize() }, subtextStyle: { fontSize: getResponsiveTitleFontSize() }, },
                grid: {
                    top: 80,
                    containLabel: true,
                },
                xAxis: {
                    name: 'Specific Yield',
                    type: 'value',
                    max: 'dataMax',
                    axisLabel: { formatter: '{value}' },
                    nameLocation: 'middle',
                    nameGap: 35,
                },
                yAxis: {
                    data: frameData.map(d => d.equipmentName),
                },
                series: [
                    {
                        data: frameData.map(d => d.specificYield),
                    },
                ],
                toolbox: {
                    feature: {
                        dataZoom: { yAxisIndex: 'none', },
                        dataView: {
                            readOnly: false,
                            optionToContent: () => {
                                return renderToString(<RaceChartDataViewTable data={data} />);
                            },
                        },
                        saveAsImage: {},
                        myExportExcel: {
                            show: true,
                            title: 'Export to Excel',
                            icon: 'path://M10 1v2h4V1h2v2h4V1h2v6H8V1h2zm-1 8h18v13H9V9zm2 2v9h14v-9H11z',
                            onclick: exportToExcel,
                        },
                    },
                    right: 10,
                },
            };
        }),
    };
}
