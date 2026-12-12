const atlas = [
  { name: 'Fuzhou', zh: '抚州', lon: 116.36, lat: 27.95 },
  { name: 'Shanghai', zh: '上海', lon: 121.47, lat: 31.23 },
  { name: 'Nanchang', zh: '南昌', lon: 115.86, lat: 28.68 },
  { name: 'Nanjing', zh: '南京', lon: 118.8, lat: 32.06 },
  { name: 'Jinan', zh: '济南', lon: 117.12, lat: 36.65 },
  { name: 'Beijing', zh: '北京', lon: 116.4, lat: 39.9 },
  { name: 'Tokyo', zh: '东京', lon: 139.7, lat: 35.66 },
  { name: 'Suzhou', zh: '苏州', lon: 120.58, lat: 31.3 },
  { name: 'Hulunbuir', zh: '呼伦贝尔', lon: 119.76, lat: 49.21 },
  { name: 'Qiqihar', zh: '齐齐哈尔', lon: 123.92, lat: 47.35 },
  { name: 'Wuxi', zh: '无锡', lon: 120.31, lat: 31.49 },
  { name: 'Jingdezhen', zh: '景德镇', lon: 117.18, lat: 29.27 },
  { name: 'Huangshan', zh: '黄山', lon: 118.34, lat: 29.71 },
  { name: 'Tai’an', zh: '泰安', lon: 117.09, lat: 36.2 },
  { name: 'Yichun', zh: '宜春', lon: 114.39, lat: 27.8 },
  { name: 'Haining', zh: '海宁', lon: 120.68, lat: 30.51 },
  { name: 'Hangzhou', zh: '杭州', lon: 120.16, lat: 30.27 },
  { name: 'Quanzhou', zh: '泉州', lon: 118.68, lat: 24.87 },
  { name: 'Xiamen', zh: '厦门', lon: 118.09, lat: 24.48 },
  { name: 'Tonglu', zh: '桐庐', lon: 119.69, lat: 29.79 },
  { name: 'Qingdao', zh: '青岛', lon: 120.38, lat: 36.07 },
  { name: 'Hong Kong', zh: '香港', lon: 114.17, lat: 22.28 },
  { name: 'Kyoto', zh: '京都', lon: 135.77, lat: 35.01 },
  { name: 'Osaka', zh: '大阪', lon: 135.5, lat: 34.69 },
  { name: 'Zhangjiakou', zh: '张家口', lon: 114.88, lat: 40.77 },
];

export const places = atlas.filter(city => !city.reserved);

// Original contact sheet order. The river marker represents the region, not a camera GPS fix.
const stops = [
  [1, 'Beijing'], [4, 'Quanzhou'], [3, 'Beijing'], [7, 'Tonglu'],
  [10, 'Jinjiang'], [8, 'Qingdao'], [5, 'Osaka'], [14, 'Xiamen'],
  [11, 'Shanghai'], [6, 'Tokyo'], [15, 'Quanzhou'], [9, 'Osaka'],
  [16, 'Quanzhou'], [12, 'Quanzhou'], [13, 'Wuxi'], [17, 'Huangshan'],
  [2, 'Argun River'], [18, 'Shanghai'],
];
const locations = [
  ...places,
  { name: 'Jinjiang', lon: 118.58, lat: 24.82 },
  { name: 'Argun River', lon: 119.5, lat: 50.5 },
];
export const photographs = stops.map(([id, name]) => ({
  ...locations.find(place => place.name === name), id,
}));

const unpictured = places.filter(place => !photographs.some(photo => photo.name === place.name));
const order = [13, 5, 16, 2, 9, 1, 14, 4, 7, 15, 3, 12, 6, 8, 10, 18, 11, 17];
export const route = order.flatMap((n, i) => [
  photographs[n - 1],
  ...unpictured.slice(Math.floor(i * unpictured.length / order.length),
    Math.floor((i + 1) * unpictured.length / order.length)),
]);
