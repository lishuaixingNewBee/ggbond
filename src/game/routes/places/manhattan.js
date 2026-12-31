// The names on Manhattan's big map, in the island's frame (metres; x up the
// avenues, z toward the East River, the Empire State Building's centre at
// the origin). Each row is [name, x, z, kind, rank, Chinese label]; rank 1 shows on the
// whole island, 2 and 3 as the map comes closer (plot.js).
//
// Where each comes from (test/atlas.test.mjs checks them against the data):
// - a landmark the island builds stands at its own entry's point
//   (src/island/landmarks), the bridges and the statue at the points their
//   modules place them (src/island/water);
// - a park at the middle of its outline in the island's land file
//   (data/island, the city's parks data);
// - a neighbourhood, a square or a river at its published longitude and
//   latitude, taken into the frame by tools/island/project.mjs.
export const places = [
  // The neighbourhoods, south to north.
  ['Financial District',-4932,479,'area',1, '金融区'],
  ['Battery Park City',-4812,-244,'area',2, '炮台公园城'],
  ['Tribeca',-4061,35,'area',2, '翠贝卡'],
  ['Chinatown',-3635,920,'area',2, '华埠'],
  ['SoHo',-3070,221,'area',1, '苏豪区'],
  ['Lower East Side',-3263,1776,'area',2, '下东区'],
  ['Greenwich Village',-2138,-458,'area',1, '格林尼治村'],
  ['East Village',-2084,1269,'area',2, '东村'],
  ['Chelsea',-831,-1055,'area',1, '切尔西'],
  ['Gramercy',-1083,715,'area',2, '格拉梅西'],
  ['Murray Hill',355,769,'area',2, '默里山'],
  ['Midtown',696,-221,'area',1, '中城'],
  ['Upper West Side',4167,-1311,'area',1, '上西区'],
  ['Upper East Side',3633,798,'area',1, '上东区'],
  ['Morningside Heights',6929,-1595,'area',2, '晨边高地'],
  ['Harlem',7738,-500,'area',1, '哈莱姆'],
  ['East Harlem',6504,916,'area',2, '东哈莱姆'],
  ['Washington Heights',10952,-1596,'area',1, '华盛顿高地'],
  ['Inwood',14222,-1652,'area',1, '因伍德'],
  // The water round the island.
  ['Hudson River',3862,-2550,'water',1, '哈德逊河'],
  ['East River',261,1951,'water',1, '东河'],
  ['Harlem River',8743,535,'water',1, '哈莱姆河'],
  ['Upper Bay',-7492,-135,'water',1, '纽约上湾'],
  // The parks.
  ['Central Park',4134,-341,'park',1, '中央公园'],
  ['Riverside Park',6267,-1873,'park',2, '河滨公园'],
  ['Fort Tryon Park',13261,-2176,'park',2, '特赖恩堡公园'],
  ['Inwood Hill Park',14512,-2140,'park',2, '因伍德山公园'],
  ['Battery Park',-5647,223,'park',2, '炮台公园'],
  ['Morningside Park',6685,-1063,'park',3, '晨边公园'],
  ['Marcus Garvey Park',7163,92,'park',3, '马库斯·加维公园'],
  ['Highbridge Park',10635,-1005,'park',3, '高桥公园'],
  ['Carl Schurz Park',4319,1683,'park',3, '卡尔·舒尔茨公园'],
  ['Bryant Park',602,-66,'park',3, '布莱恩特公园'],
  ['Madison Square Park',-700,169,'park',3, '麦迪逊广场公园'],
  ['Union Square',-1412,325,'park',3, '联合广场'],
  ['Washington Square Park',-2193,65,'park',3, '华盛顿广场公园'],
  ['Tompkins Square Park',-1975,1478,'park',3, '汤普金斯广场公园'],
  ['City Hall Park',-4300,404,'park',3, '市政厅公园'],
  // The great sights.
  ['Empire State Building',1,4,'sight',2, '帝国大厦'],
  ['Times Square',890,-495,'sight',2, '时报广场'],
  ['One World Trade Center',-4567,-126,'sight',2, '世贸中心一号大楼'],
  ['Statue of Liberty',-8157,-1167,'sight',2, '自由女神像'],
  ['Brooklyn Bridge',-4563,1426,'sight',2, '布鲁克林大桥'],
  ['Manhattan Bridge',-4182,1824,'sight',2, '曼哈顿大桥'],
  ['Williamsburg Bridge',-2837,2855,'sight',2, '威廉斯堡大桥'],
  ['Queensboro Bridge',2096,1593,'sight',2, '皇后区大桥'],
  ['Chrysler Building',732,595,'sight',2, '克莱斯勒大厦'],
  ['Grand Central',818,396,'sight',2, '中央车站'],
  ['Rockefeller Center',1318,-70,'sight',2, '洛克菲勒中心'],
  ['Hudson Yards',-60,-1460,'sight',2, '哈德逊广场'],
  // And closer in.
  ['Flatiron Building',-825,190,'sight',3, '熨斗大厦'],
  ['The High Line',-343,-1381,'sight',3, '高线公园'],
  ['Woolworth Building',-4423,261,'sight',3, '伍尔沃斯大厦'],
  ['Wall Street',-5012,452,'sight',3, '华尔街'],
  ['432 Park Avenue',1845,334,'sight',3, '公园大道 432 号'],
  ['Herald Square',47,-247,'sight',3, '先驱广场'],
  ['Columbus Circle',2065,-775,'sight',3, '哥伦布圆环']
]

// The bridges over the East River, as their modules lay them: from one end
// of the deck to the other, [x0, z0, x1, z1, width, kind].
export const ways = [
  [-4346,726,-4766,2080,26,'deck'],
  [-3528,986,-4641,2412,37,'deck'],
  [-2999,1648,-2741,3575,30,'deck'],
  [2102,997,2085,2655,28,'deck']
]
