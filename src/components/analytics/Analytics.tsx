import { useState } from 'react';
import { BarChart2, LineChart, Loader, SendHorizonal } from 'lucide-react';
import { DateRangeController } from '../common/DateRangerController';
import { IToggleGroup } from '../common/IToggleGroup';
import { Button } from '../ui/button';
import { ChartWrapper } from '../chart/ChartWrapper';
import { MetricsTabs } from './MetricsTabs';
import type { ToggleItem } from '../common/IToggleGroup';
import type { DateRange } from 'react-day-picker';
import { Card, CardContent } from '@/components/ui/card';

enum ChartType {
    Bar = "bar",
    Line = "line",
}

const dummyData = [
    {
        "irradiation": 0,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:30:00"
    },
    {
        "irradiation": 0,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:35:00"
    },
    {
        "irradiation": 0,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:40:00"
    },
    {
        "irradiation": 0,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:45:00"
    },
    {
        "irradiation": 0,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:50:00"
    },
    {
        "irradiation": 0.33,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 05:55:00"
    },
    {
        "irradiation": 2.52,
        "totalActivePower": 0,
        "timeStamp": "2025-07-11 06:00:00"
    },
    {
        "irradiation": 6.78,
        "totalActivePower": 16.85,
        "timeStamp": "2025-07-11 06:05:00"
    },
    {
        "irradiation": 12.04,
        "totalActivePower": 38.54,
        "timeStamp": "2025-07-11 06:10:00"
    },
    {
        "irradiation": 18.94,
        "totalActivePower": 154.6,
        "timeStamp": "2025-07-11 06:15:00"
    },
    {
        "irradiation": 27.32,
        "totalActivePower": 240.37,
        "timeStamp": "2025-07-11 06:20:00"
    },
    {
        "irradiation": 37,
        "totalActivePower": 193.77,
        "timeStamp": "2025-07-11 06:25:00"
    },
    {
        "irradiation": 44.84,
        "totalActivePower": 239.14,
        "timeStamp": "2025-07-11 06:30:00"
    },
    {
        "irradiation": 51.11,
        "totalActivePower": 270.79,
        "timeStamp": "2025-07-11 06:35:00"
    },
    {
        "irradiation": 56.73,
        "totalActivePower": 583.75,
        "timeStamp": "2025-07-11 06:40:00"
    },
    {
        "irradiation": 63.62,
        "totalActivePower": 626.08,
        "timeStamp": "2025-07-11 06:45:00"
    },
    {
        "irradiation": 70.49,
        "totalActivePower": 368.2,
        "timeStamp": "2025-07-11 06:50:00"
    },
    {
        "irradiation": 79.57,
        "totalActivePower": 801.31,
        "timeStamp": "2025-07-11 06:55:00"
    },
    {
        "irradiation": 101.31,
        "totalActivePower": 940.55,
        "timeStamp": "2025-07-11 07:00:00"
    },
    {
        "irradiation": 121.84,
        "totalActivePower": 1141.11,
        "timeStamp": "2025-07-11 07:05:00"
    },
    {
        "irradiation": 133.74,
        "totalActivePower": 1271.08,
        "timeStamp": "2025-07-11 07:10:00"
    },
    {
        "irradiation": 147.9,
        "totalActivePower": 1302.69,
        "timeStamp": "2025-07-11 07:15:00"
    },
    {
        "irradiation": 160.3,
        "totalActivePower": 808.57,
        "timeStamp": "2025-07-11 07:20:00"
    },
    {
        "irradiation": 170.53,
        "totalActivePower": 851.66,
        "timeStamp": "2025-07-11 07:25:00"
    },
    {
        "irradiation": 182.63,
        "totalActivePower": 1660.43,
        "timeStamp": "2025-07-11 07:30:00"
    },
    {
        "irradiation": 178.37,
        "totalActivePower": 1750.97,
        "timeStamp": "2025-07-11 07:35:00"
    },
    {
        "irradiation": 195.31,
        "totalActivePower": 1819.65,
        "timeStamp": "2025-07-11 07:40:00"
    },
    {
        "irradiation": 238.39,
        "totalActivePower": 2146.42,
        "timeStamp": "2025-07-11 07:45:00"
    },
    {
        "irradiation": 265.13,
        "totalActivePower": 2614.24,
        "timeStamp": "2025-07-11 07:50:00"
    },
    {
        "irradiation": 257.99,
        "totalActivePower": 2658.73,
        "timeStamp": "2025-07-11 07:55:00"
    },
    {
        "irradiation": 295.99,
        "totalActivePower": 2983.92,
        "timeStamp": "2025-07-11 08:00:00"
    },
    {
        "irradiation": 305.96,
        "totalActivePower": 3229.48,
        "timeStamp": "2025-07-11 08:05:00"
    },
    {
        "irradiation": 350.66,
        "totalActivePower": 3515.9,
        "timeStamp": "2025-07-11 08:10:00"
    },
    {
        "irradiation": 374.62,
        "totalActivePower": 3811.19,
        "timeStamp": "2025-07-11 08:15:00"
    },
    {
        "irradiation": 369.53,
        "totalActivePower": 4004,
        "timeStamp": "2025-07-11 08:20:00"
    },
    {
        "irradiation": 406.41,
        "totalActivePower": 4150.91,
        "timeStamp": "2025-07-11 08:25:00"
    },
    {
        "irradiation": 406.97,
        "totalActivePower": 2233.7,
        "timeStamp": "2025-07-11 08:30:00"
    },
    {
        "irradiation": 399.77,
        "totalActivePower": 2159.99,
        "timeStamp": "2025-07-11 08:35:00"
    },
    {
        "irradiation": 481.18,
        "totalActivePower": 2627.61,
        "timeStamp": "2025-07-11 08:40:00"
    },
    {
        "irradiation": 520.97,
        "totalActivePower": 2864.93,
        "timeStamp": "2025-07-11 08:45:00"
    },
    {
        "irradiation": 543.28,
        "totalActivePower": 5819.47,
        "timeStamp": "2025-07-11 08:50:00"
    },
    {
        "irradiation": 537.61,
        "totalActivePower": 5829.41,
        "timeStamp": "2025-07-11 08:55:00"
    },
    {
        "irradiation": 555.04,
        "totalActivePower": 3087.23,
        "timeStamp": "2025-07-11 09:00:00"
    },
    {
        "irradiation": 535.61,
        "totalActivePower": 2889.27,
        "timeStamp": "2025-07-11 09:05:00"
    },
    {
        "irradiation": 485.92,
        "totalActivePower": 2472.59,
        "timeStamp": "2025-07-11 09:10:00"
    },
    {
        "irradiation": 579.87,
        "totalActivePower": 3219.69,
        "timeStamp": "2025-07-11 09:15:00"
    },
    {
        "irradiation": 560.46,
        "totalActivePower": 3469.98,
        "timeStamp": "2025-07-11 09:20:00"
    },
    {
        "irradiation": 627.46,
        "totalActivePower": 7118.73,
        "timeStamp": "2025-07-11 09:25:00"
    },
    {
        "irradiation": 611.42,
        "totalActivePower": 2963.55,
        "timeStamp": "2025-07-11 09:30:00"
    },
    {
        "irradiation": 550.56,
        "totalActivePower": 3396.97,
        "timeStamp": "2025-07-11 09:35:00"
    },
    {
        "irradiation": 531.8,
        "totalActivePower": 3661.04,
        "timeStamp": "2025-07-11 09:40:00"
    },
    {
        "irradiation": 579.09,
        "totalActivePower": 3941.4,
        "timeStamp": "2025-07-11 09:45:00"
    },
    {
        "irradiation": 725.7,
        "totalActivePower": 4022.91,
        "timeStamp": "2025-07-11 09:50:00"
    },
    {
        "irradiation": 394.1,
        "totalActivePower": 3744.96,
        "timeStamp": "2025-07-11 09:55:00"
    },
    {
        "irradiation": 700.25,
        "totalActivePower": 3364.8,
        "timeStamp": "2025-07-11 10:00:00"
    },
    {
        "irradiation": 861.41,
        "totalActivePower": 8887.12,
        "timeStamp": "2025-07-11 10:05:00"
    },
    {
        "irradiation": 299.58,
        "totalActivePower": 3662.99,
        "timeStamp": "2025-07-11 10:10:00"
    },
    {
        "irradiation": 417.2,
        "totalActivePower": 7262.84,
        "timeStamp": "2025-07-11 10:15:00"
    },
    {
        "irradiation": 423.66,
        "totalActivePower": 4828.35,
        "timeStamp": "2025-07-11 10:20:00"
    },
    {
        "irradiation": 933.22,
        "totalActivePower": 5416.11,
        "timeStamp": "2025-07-11 10:25:00"
    },
    {
        "irradiation": 744.43,
        "totalActivePower": 6455.72,
        "timeStamp": "2025-07-11 10:30:00"
    },
    {
        "irradiation": 872.52,
        "totalActivePower": 6395.55,
        "timeStamp": "2025-07-11 10:35:00"
    },
    {
        "irradiation": 870.41,
        "totalActivePower": 6353.8,
        "timeStamp": "2025-07-11 10:40:00"
    },
    {
        "irradiation": 391.51,
        "totalActivePower": 7168.84,
        "timeStamp": "2025-07-11 10:45:00"
    },
    {
        "irradiation": 340.62,
        "totalActivePower": 3855.13,
        "timeStamp": "2025-07-11 10:50:00"
    },
    {
        "irradiation": 510.17,
        "totalActivePower": 5198.49,
        "timeStamp": "2025-07-11 10:55:00"
    },
    {
        "irradiation": 415.21,
        "totalActivePower": 4657.85,
        "timeStamp": "2025-07-11 11:00:00"
    },
    {
        "irradiation": 468.7,
        "totalActivePower": 5884.66,
        "timeStamp": "2025-07-11 11:05:00"
    },
    {
        "irradiation": 324.61,
        "totalActivePower": 4300.79,
        "timeStamp": "2025-07-11 11:10:00"
    },
    {
        "irradiation": 985.59,
        "totalActivePower": 8731.67,
        "timeStamp": "2025-07-11 11:15:00"
    },
    {
        "irradiation": 347.87,
        "totalActivePower": 4593.51,
        "timeStamp": "2025-07-11 11:20:00"
    },
    {
        "irradiation": 1068,
        "totalActivePower": 6437.87,
        "timeStamp": "2025-07-11 11:25:00"
    },
    {
        "irradiation": 363.17,
        "totalActivePower": 6312.57,
        "timeStamp": "2025-07-11 11:30:00"
    },
    {
        "irradiation": 326.71,
        "totalActivePower": 3796.04,
        "timeStamp": "2025-07-11 11:35:00"
    },
    {
        "irradiation": 1068.22,
        "totalActivePower": 7328.43,
        "timeStamp": "2025-07-11 11:40:00"
    },
    {
        "irradiation": 1061.16,
        "totalActivePower": 7902.63,
        "timeStamp": "2025-07-11 11:45:00"
    },
    {
        "irradiation": 418.01,
        "totalActivePower": 5646.61,
        "timeStamp": "2025-07-11 11:50:00"
    },
    {
        "irradiation": 1070.02,
        "totalActivePower": 9384.94,
        "timeStamp": "2025-07-11 11:55:00"
    },
    {
        "irradiation": 1080.63,
        "totalActivePower": 10007.27,
        "timeStamp": "2025-07-11 12:00:00"
    },
    {
        "irradiation": 553.85,
        "totalActivePower": 5586.01,
        "timeStamp": "2025-07-11 12:05:00"
    },
    {
        "irradiation": 1115.6,
        "totalActivePower": 10191.86,
        "timeStamp": "2025-07-11 12:10:00"
    },
    {
        "irradiation": 302.7,
        "totalActivePower": 4231.27,
        "timeStamp": "2025-07-11 12:15:00"
    },
    {
        "irradiation": 255.7,
        "totalActivePower": 2761.6,
        "timeStamp": "2025-07-11 12:20:00"
    },
    {
        "irradiation": 500.61,
        "totalActivePower": 4601.95,
        "timeStamp": "2025-07-11 12:25:00"
    },
    {
        "irradiation": 1185.78,
        "totalActivePower": 6779.14,
        "timeStamp": "2025-07-11 12:30:00"
    },
    {
        "irradiation": 314.67,
        "totalActivePower": 3486.18,
        "timeStamp": "2025-07-11 12:35:00"
    },
    {
        "irradiation": 743.6,
        "totalActivePower": 7505.67,
        "timeStamp": "2025-07-11 12:40:00"
    },
    {
        "irradiation": 549.81,
        "totalActivePower": 8305.04,
        "timeStamp": "2025-07-11 12:45:00"
    },
    {
        "irradiation": 553.56,
        "totalActivePower": 6457,
        "timeStamp": "2025-07-11 12:50:00"
    },
    {
        "irradiation": 921.26,
        "totalActivePower": 4253.59,
        "timeStamp": "2025-07-11 12:55:00"
    },
    {
        "irradiation": 375.04,
        "totalActivePower": 2509.65,
        "timeStamp": "2025-07-11 13:00:00"
    },
    {
        "irradiation": 443.14,
        "totalActivePower": 5327.52,
        "timeStamp": "2025-07-11 13:05:00"
    },
    {
        "irradiation": 862.4,
        "totalActivePower": 7967.75,
        "timeStamp": "2025-07-11 13:10:00"
    },
    {
        "irradiation": 862.71,
        "totalActivePower": 9823.83,
        "timeStamp": "2025-07-11 13:15:00"
    },
    {
        "irradiation": 939.75,
        "totalActivePower": 9912.42,
        "timeStamp": "2025-07-11 13:20:00"
    },
    {
        "irradiation": 961.53,
        "totalActivePower": 9895.26,
        "timeStamp": "2025-07-11 13:25:00"
    },
    {
        "irradiation": 924.01,
        "totalActivePower": 9881.59,
        "timeStamp": "2025-07-11 13:30:00"
    },
    {
        "irradiation": 960.29,
        "totalActivePower": 10004.34,
        "timeStamp": "2025-07-11 13:35:00"
    },
    {
        "irradiation": 923.36,
        "totalActivePower": 9823.43,
        "timeStamp": "2025-07-11 13:40:00"
    },
    {
        "irradiation": 929.49,
        "totalActivePower": 9878.5,
        "timeStamp": "2025-07-11 13:45:00"
    },
    {
        "irradiation": 878.62,
        "totalActivePower": 9743.88,
        "timeStamp": "2025-07-11 13:50:00"
    },
    {
        "irradiation": 881.45,
        "totalActivePower": 9340.18,
        "timeStamp": "2025-07-11 13:55:00"
    },
    {
        "irradiation": 907.2,
        "totalActivePower": 8672.63,
        "timeStamp": "2025-07-11 14:00:00"
    },
    {
        "irradiation": 836.43,
        "totalActivePower": 8746.28,
        "timeStamp": "2025-07-11 14:05:00"
    },
    {
        "irradiation": 439.38,
        "totalActivePower": 6136.57,
        "timeStamp": "2025-07-11 14:10:00"
    },
    {
        "irradiation": 906.17,
        "totalActivePower": 9856.96,
        "timeStamp": "2025-07-11 14:15:00"
    },
    {
        "irradiation": 846.75,
        "totalActivePower": 9605.43,
        "timeStamp": "2025-07-11 14:20:00"
    },
    {
        "irradiation": 752.68,
        "totalActivePower": 7793.03,
        "timeStamp": "2025-07-11 14:25:00"
    },
    {
        "irradiation": 839.14,
        "totalActivePower": 7734.57,
        "timeStamp": "2025-07-11 14:30:00"
    },
    {
        "irradiation": 779.49,
        "totalActivePower": 8895.07,
        "timeStamp": "2025-07-11 14:35:00"
    },
    {
        "irradiation": 824.19,
        "totalActivePower": 9189.01,
        "timeStamp": "2025-07-11 14:40:00"
    },
    {
        "irradiation": 747.65,
        "totalActivePower": 8690.79,
        "timeStamp": "2025-07-11 14:45:00"
    },
    {
        "irradiation": 844.15,
        "totalActivePower": 9502.89,
        "timeStamp": "2025-07-11 14:50:00"
    },
    {
        "irradiation": 328.46,
        "totalActivePower": 5495.48,
        "timeStamp": "2025-07-11 14:55:00"
    },
    {
        "irradiation": 796.76,
        "totalActivePower": 7624.01,
        "timeStamp": "2025-07-11 15:00:00"
    },
    {
        "irradiation": 830.65,
        "totalActivePower": 5050.19,
        "timeStamp": "2025-07-11 15:05:00"
    },
    {
        "irradiation": 286.6,
        "totalActivePower": 1676.41,
        "timeStamp": "2025-07-11 15:10:00"
    },
    {
        "irradiation": 316.06,
        "totalActivePower": 3690.33,
        "timeStamp": "2025-07-11 15:15:00"
    },
    {
        "irradiation": 257.63,
        "totalActivePower": 2955.08,
        "timeStamp": "2025-07-11 15:20:00"
    },
    {
        "irradiation": 175.1,
        "totalActivePower": 2255.32,
        "timeStamp": "2025-07-11 15:25:00"
    },
    {
        "irradiation": 150.14,
        "totalActivePower": 1725.88,
        "timeStamp": "2025-07-11 15:30:00"
    },
    {
        "irradiation": 104.37,
        "totalActivePower": 1205.96,
        "timeStamp": "2025-07-11 15:35:00"
    },
    {
        "irradiation": 45.93,
        "totalActivePower": 579.09,
        "timeStamp": "2025-07-11 15:40:00"
    },
    {
        "irradiation": 36.83,
        "totalActivePower": 519.93,
        "timeStamp": "2025-07-11 15:45:00"
    },
    {
        "irradiation": 34.64,
        "totalActivePower": 460.65,
        "timeStamp": "2025-07-11 15:50:00"
    },
    {
        "irradiation": 26.58,
        "totalActivePower": 354.03,
        "timeStamp": "2025-07-11 15:55:00"
    },
    {
        "irradiation": 25.41,
        "totalActivePower": 329.83,
        "timeStamp": "2025-07-11 16:00:00"
    },
    {
        "irradiation": 39.09,
        "totalActivePower": 458.65,
        "timeStamp": "2025-07-11 16:05:00"
    },
    {
        "irradiation": 49.98,
        "totalActivePower": 634.94,
        "timeStamp": "2025-07-11 16:10:00"
    },
    {
        "irradiation": 105.53,
        "totalActivePower": 1289.63,
        "timeStamp": "2025-07-11 16:15:00"
    },
    {
        "irradiation": 175.79,
        "totalActivePower": 2435.77,
        "timeStamp": "2025-07-11 16:20:00"
    },
    {
        "irradiation": 223,
        "totalActivePower": 2759.47,
        "timeStamp": "2025-07-11 16:25:00"
    },
    {
        "irradiation": 108.85,
        "totalActivePower": 1404.87,
        "timeStamp": "2025-07-11 16:30:00"
    },
    {
        "irradiation": 101.59,
        "totalActivePower": 1237.63,
        "timeStamp": "2025-07-11 16:35:00"
    },
    {
        "irradiation": 108.89,
        "totalActivePower": 1292.72,
        "timeStamp": "2025-07-11 16:40:00"
    },
    {
        "irradiation": 111.47,
        "totalActivePower": 1306.56,
        "timeStamp": "2025-07-11 16:45:00"
    },
    {
        "irradiation": 116.27,
        "totalActivePower": 1366.93,
        "timeStamp": "2025-07-11 16:50:00"
    },
    {
        "irradiation": 121.76,
        "totalActivePower": 1420.83,
        "timeStamp": "2025-07-11 16:55:00"
    },
    {
        "irradiation": 125.25,
        "totalActivePower": 1447.86,
        "timeStamp": "2025-07-11 17:00:00"
    },
    {
        "irradiation": 134.75,
        "totalActivePower": 1505.4,
        "timeStamp": "2025-07-11 17:05:00"
    },
    {
        "irradiation": 170.85,
        "totalActivePower": 1893.84,
        "timeStamp": "2025-07-11 17:10:00"
    },
    {
        "irradiation": 287.68,
        "totalActivePower": 2913.2,
        "timeStamp": "2025-07-11 17:15:00"
    },
    {
        "irradiation": 294.02,
        "totalActivePower": 3552.92,
        "timeStamp": "2025-07-11 17:20:00"
    },
    {
        "irradiation": 307.85,
        "totalActivePower": 3894.09,
        "timeStamp": "2025-07-11 17:25:00"
    },
    {
        "irradiation": 199.76,
        "totalActivePower": 3048.16,
        "timeStamp": "2025-07-11 17:30:00"
    },
    {
        "irradiation": 290.43,
        "totalActivePower": 3262.8,
        "timeStamp": "2025-07-11 17:35:00"
    },
    {
        "irradiation": 200.23,
        "totalActivePower": 2508.78,
        "timeStamp": "2025-07-11 17:40:00"
    },
    {
        "irradiation": 174.48,
        "totalActivePower": 1738.83,
        "timeStamp": "2025-07-11 17:45:00"
    },
    {
        "irradiation": 154.66,
        "totalActivePower": 1818,
        "timeStamp": "2025-07-11 17:50:00"
    },
    {
        "irradiation": 124.18,
        "totalActivePower": 1415.9,
        "timeStamp": "2025-07-11 17:55:00"
    },
    {
        "irradiation": 154.38,
        "totalActivePower": 1794.69,
        "timeStamp": "2025-07-11 18:00:00"
    },
    {
        "irradiation": 122.29,
        "totalActivePower": 725.85,
        "timeStamp": "2025-07-11 18:05:00"
    },
    {
        "irradiation": 114.01,
        "totalActivePower": 660.93,
        "timeStamp": "2025-07-11 18:10:00"
    },
    {
        "irradiation": 83.62,
        "totalActivePower": 487.32,
        "timeStamp": "2025-07-11 18:15:00"
    },
    {
        "irradiation": 75.1,
        "totalActivePower": 438.17,
        "timeStamp": "2025-07-11 18:20:00"
    },
    {
        "irradiation": 64.36,
        "totalActivePower": 740.58,
        "timeStamp": "2025-07-11 18:25:00"
    },
    {
        "irradiation": 56.28,
        "totalActivePower": 649.25,
        "timeStamp": "2025-07-11 18:30:00"
    },
    {
        "irradiation": 48.73,
        "totalActivePower": 592.06,
        "timeStamp": "2025-07-11 18:35:00"
    },
    {
        "irradiation": 37.98,
        "totalActivePower": 438.89,
        "timeStamp": "2025-07-11 18:40:00"
    },
    {
        "irradiation": 24.77,
        "totalActivePower": 341.21,
        "timeStamp": "2025-07-11 18:45:00"
    },
    {
        "irradiation": 12.97,
        "totalActivePower": 146.88,
        "timeStamp": "2025-07-11 18:50:00"
    },
    {
        "irradiation": 7.9,
        "totalActivePower": 42.28,
        "timeStamp": "2025-07-11 18:55:00"
    },
    {
        "irradiation": 3.28,
        "totalActivePower": 35.16,
        "timeStamp": "2025-07-11 19:00:00"
    }
]

/**
 * Analytics component displays a left panel with a metrics selector and a right panel with a chart placeholder.
 * The metrics selector is implemented using the MetricsTabs component.
 * The chart placeholder is implemented using a gray background with a centered text.
 * The size of the left panel is 25% of the screen width and the right panel takes the remaining space.
 */
export const Analytics = () => {
    const [selectedSite, setSelectedSite] = useState<string | null>(null);
    const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
    const [selectedEquipments, setSelectedEquipments] = useState<Array<string>>([]);
    const [chartType, setChartType] = useState<"bar" | "line">("bar")

    const [dateRange, setDateRange] = useState<DateRange>({
        from: new Date(),
        to: new Date(),
    })

    const [isApplying, setIsApplying] = useState(false);

    const toggleItems: Array<ToggleItem> = [
        {
            value: ChartType.Line,
            icon: <LineChart className="h-5 w-5" />,
            tooltip: "Line Chart view",
        },
        {
            value: ChartType.Bar,
            icon: <BarChart2 className="h-5 w-5" />,
            tooltip: "Bar Chart view",
        },
    ]

    const equipmentList = [
        'Inverter 1',
        'Inverter 2',
        'String Combiner 1',
        'String Combiner 2',
        'Battery 1',
        'DG Set',
        'Transformer',
        'Meter 1',
        'Meter 2',
        'Weather Station',
        'Cooling System',
        'Heating System',
    ];

    const sites = [
        { id: 'site1', name: 'Site 1' },
        { id: 'site2', name: 'Site 2' },
        { id: 'site3', name: 'Site 3' },
    ];

    const metrics = [
        { label: 'Daily Generation', value: 'daily_generation' },
        { label: 'Specific Yield', value: 'specific_yield' },
        { label: 'Specific Yield - Heatmap', value: 'specific_yield_heatmap' },
        { label: 'Specific Yield vs Irradiation', value: 'specific_yield_vs_irradiation' },
        { label: 'Energy Performance', value: 'energy_performance' },
        { label: 'Actual vs Expected', value: 'ActualVsExcepted' },
        { label: 'CO2 Avoidance', value: 'co2_avoidance' },
        { label: 'DG PV Grid Management', value: 'dgpv' },
        { label: 'Fuel Consumption', value: 'fuel_consumption' },
        { label: 'Capacity Utilization Factor', value: 'capacity_utilization_factor' },
        { label: 'Deemed Generation', value: 'deemed_generation' },
        { label: 'Set Point', value: 'setpoint' },
        { label: 'String Current', value: 'string_current' },
        { label: 'String Current - Heatmap', value: 'string_current - heatmap' },
        { label: 'String Current - Average', value: 'string_current - average' },
        { label: 'Active Power', value: 'active_power' },
        { label: 'Performance Ratio', value: 'performance_ratio' },
        { label: 'Expected Deviation', value: 'expected_deviation' },
        { label: 'Revenue Generation', value: 'revenue_generation' },
        { label: 'Export Total Energy', value: 'export_total_power' },
        { label: 'Daily Generation TEB', value: 'daily_generation_teb' },
    ];

    const handleApplyChange = () => {
        setIsApplying(true);
        // simulate request
        setTimeout(() => setIsApplying(false), 1000);
    };

    return (
        <div className="pt-4 flex flex-col md:flex-row gap-2 h-full">
            {/* Left Panel */}
            <Card className="flex-[25%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <MetricsTabs
                            sites={sites}
                            metrics={metrics}
                            equipmentList={equipmentList}
                            selectedEquipments={selectedEquipments}
                            setSelectedEquipments={setSelectedEquipments}
                            onSiteChange={setSelectedSite}
                            onMetricChange={setSelectedMetric}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Right Panel */}
            <Card className="flex-[80%] h-full flex shadow-md border border-muted-foreground/10">
                <CardContent className="flex-1 flex flex-col p-2">
                    <div className="flex-1 border rounded-lg p-2 flex flex-col bg-muted/10">
                        <div className="flex items-center justify-between">
                            <IToggleGroup
                                items={toggleItems}
                                value={chartType}
                                onChange={setChartType as any}
                            />

                            <DateRangeController value={dateRange} onChange={setDateRange} />

                            <Button
                                variant="default"
                                className="gap-2 px-4 py-2 text-sm font-semibold shadow-sm min-w-[160px] bg-blue-600 hover:bg-blue-700 text-white"
                                onClick={handleApplyChange}
                                disabled={isApplying}
                            >
                                <span className="flex items-center gap-2 justify-center">
                                    {isApplying ? (
                                        <Loader className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <SendHorizonal className="h-4 w-4" />
                                    )}
                                    <span>
                                        {isApplying ? "Applying..." : "Apply Changes"}
                                    </span>
                                </span>
                            </Button>
                        </div>
                        <div className='flex-1 p-4'><ChartWrapper chartName='Daily Generation' data={dummyData} /></div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
