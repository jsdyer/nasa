// Centre and longitude span in degrees. All panels show the same 4:3 frame on both dates.
export const regions = [
  ['bc', 'Vancouver Island and the Lower Mainland, BC', 49.2,-123.5,6,'Trace the Strait of Georgia between Vancouver Island and the mainland. Compare the Coast Mountains to the north.'],
  ['ns', 'Halifax and the Bay of Fundy, NS',45,-64,6,'Find the Bay of Fundy between New Brunswick and Nova Scotia. Follow the opposite coast to Halifax.'],
  ['ab', 'Calgary and the Rockies, AB',51.1,-115,6,'Look for parallel mountain ridges west of the plains.'],
  ['sk', 'Saskatoon and central lakes, SK',52.7,-106.5,7,'Follow the South Saskatchewan River and look for the patchwork of fields.'],
  ['mb', 'Winnipeg and Lake Winnipeg, MB',51.5,-97,8,'Compare the surface of Lake Winnipeg with the land on either side.'],
  ['on', 'Toronto and the Great Lakes, ON',43.8,-79.5,8,'Trace the narrow strip of land between Lake Erie and Lake Ontario.'],
  ['qc', 'Québec City and the St. Lawrence, QC',47,-70.6,7,'Follow the river northeast as it widens toward the gulf.'],
  ['nb', 'Saint John and southern New Brunswick, NB',45.5,-66.2,5,'Trace the Saint John River to the Bay of Fundy.'],
  ['pe', 'Prince Edward Island, PE',46.4,-63.2,4,'Look for the crescent of land north of the Northumberland Strait.'],
  ['nl', 'St. John’s and the Avalon Peninsula, NL',47.5,-53.6,5,'Follow the narrow neck of land that joins the peninsula to the island.'],
  ['yt', 'Whitehorse and southern Yukon, YT',60.7,-135,8,'Compare valleys and mountain slopes around Whitehorse.'],
  ['nt', 'Yellowknife and Great Slave Lake, NT',61.6,-114,12,'Find the long eastern arm of Great Slave Lake.'],
  ['nu', 'Iqaluit and Frobisher Bay, NU',63.5,-68,10,'Follow Frobisher Bay southeast toward open water.']
];
export const seasons = ['2025-02-14','2025-07-12'];
export function validDay(day, today) {
  return /^\d{4}-\d\d-\d\d$/.test(day) && day >= '2000-02-24' && day <= today &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day;
}
export function scene(region, day) {
  const [, ,lat,lon,width] = region;
  const height = width * Math.cos(lat*Math.PI/180)*.75;
  const box = [lon-width/2,lat-height/2,lon+width/2,lat+height/2].map(n=>n.toFixed(5)).join(',');
  const layer = 'MODIS_Terra_CorrectedReflectance_TrueColor';
  const q = new URLSearchParams({SERVICE:'WMS',REQUEST:'GetMap',VERSION:'1.1.1',LAYERS:layer,
    STYLES:'',SRS:'EPSG:4326',BBOX:box,WIDTH:960,HEIGHT:720,FORMAT:'image/jpeg',TIME:day});
  return {image:'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+q,
    map:'https://worldview.earthdata.nasa.gov/?'+new URLSearchParams({v:box,t:day,l:layer})};
}
