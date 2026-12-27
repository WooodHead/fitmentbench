/**
 * FitmentBench 三套真实汽配、越野车与暖通空调配件目录预设与示例表格。
 */
export const FITMENT_PRESETS = [
  {
    id: 'auto-brake',
    labelEn: 'Auto Brake Pads',
    labelZh: '乘用车刹车片',
    sku: 'BP-CER-F150',
    title: 'Front Ceramic Brake Pad Set',
    defaultQuery: { year: 2021, make: 'Ford', model: 'F-150', trim: 'XLT' },
    rows: [
      { sku: 'BP-CER-F150', make: 'Ford', model: 'F-150', trim: 'XLT', yearFrom: 2018, yearTo: 2020 },
      { sku: 'BP-CER-F150', make: 'Ford', model: 'F-150', trim: 'XLT', yearFrom: 2021, yearTo: 2023 },
      { sku: 'BP-CER-F150', make: 'Ford', model: 'F-150', trim: 'Lariat', yearFrom: 2019, yearTo: 2022 },
      { sku: 'BP-CER-SLV', make: 'Chevrolet', model: 'Silverado 1500', trim: 'LT', yearFrom: 2019, yearTo: 2021 },
      { sku: 'BP-CER-SLV', make: 'Chevrolet', model: 'Silverado 1500', trim: 'LT', yearFrom: 2022, yearTo: 2024 },
      { sku: 'BP-CER-RAM', make: 'Ram', model: '1500', trim: 'Big Horn', yearFrom: 2019, yearTo: 2023 },
    ],
  },
  {
    id: 'atv-filter',
    labelEn: 'ATV Oil Filter',
    labelZh: '全地形车机油滤芯',
    sku: 'OF-ATV-450',
    title: 'Spin-On Oil Filter (ATV)',
    defaultQuery: { year: 2022, make: 'Polaris', model: 'Sportsman 570', trim: 'EPS' },
    rows: [
      { sku: 'OF-ATV-450', make: 'Polaris', model: 'Sportsman 570', trim: 'EPS', yearFrom: 2018, yearTo: 2020 },
      { sku: 'OF-ATV-450', make: 'Polaris', model: 'Sportsman 570', trim: 'EPS', yearFrom: 2021, yearTo: 2024 },
      { sku: 'OF-ATV-450', make: 'Polaris', model: 'Ranger 570', trim: 'Base', yearFrom: 2019, yearTo: 2023 },
      { sku: 'OF-ATV-YAM', make: 'Yamaha', model: 'Grizzly 700', trim: 'EPS', yearFrom: 2016, yearTo: 2019 },
      { sku: 'OF-ATV-YAM', make: 'Yamaha', model: 'Grizzly 700', trim: 'EPS', yearFrom: 2020, yearTo: 2024 },
      { sku: 'OF-ATV-HON', make: 'Honda', model: 'Rancher 420', trim: '4x4', yearFrom: 2017, yearTo: 2022 },
    ],
  },
  {
    id: 'hvac-motor',
    labelEn: 'HVAC Blower Motor',
    labelZh: '暖通鼓风机电机',
    sku: 'BLW-ECM-12HP',
    title: '1/2 HP ECM Blower Motor',
    defaultQuery: { year: 2020, make: 'Carrier', model: '59SC5A', trim: '060E17' },
    rows: [
      { sku: 'BLW-ECM-12HP', make: 'Carrier', model: '59SC5A', trim: '060E17', yearFrom: 2017, yearTo: 2019 },
      { sku: 'BLW-ECM-12HP', make: 'Carrier', model: '59SC5A', trim: '060E17', yearFrom: 2020, yearTo: 2023 },
      { sku: 'BLW-ECM-12HP', make: 'Carrier', model: '59TN6B', trim: '080V17', yearFrom: 2019, yearTo: 2022 },
      { sku: 'BLW-ECM-34HP', make: 'Trane', model: 'S9V2', trim: 'B080U4', yearFrom: 2018, yearTo: 2021 },
      { sku: 'BLW-ECM-34HP', make: 'Trane', model: 'S9V2', trim: 'B080U4', yearFrom: 2022, yearTo: 2024 },
      { sku: 'BLW-ECM-LEN', make: 'Lennox', model: 'SL280V', trim: '090V36', yearFrom: 2018, yearTo: 2023 },
    ],
  },
];

export const CLEAN_SAMPLE_CSV = `sku,make,model,trim,year_from,year_to
BP-CER-F150,Ford,F-150,XLT,2018,2020
BP-CER-F150,Ford,F-150,XLT,2021,2023
BP-CER-SLV,Chevrolet,Silverado 1500,LT,2019,2024
BP-CER-RAM,Ram,1500,Big Horn,2019,2023
BP-CER-TUN,Toyota,Tundra,SR5,2022,2024`;

export const ISSUE_SAMPLE_CSV = `sku,make,model,trim,year_from,year_to
BP-CER-F150,Ford,F-150,XLT,2023,2019
BP-CER-SLV,chevy,Silverado 1500,LT,2019,2022
BP-CER-SLV,Chevrolet,Silverado 1500,LT,2021,2024
BP-CER-RAM,Ram,1500,Big Horn,2019,2023
BP-CER-RAM,Ram,1500,Big Horn,2019,2023
BP-CER-OLD,vw,Jetta,SE,1940,2020
,Toyota,Camry,LE,2018,2022
=CMD('bad'),Honda,Civic,EX,2020,2023`;
