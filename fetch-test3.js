import * as https from 'https';

https.get('https://go.metroinfo.co.nz/mtbp/en-gb/main.d34c63cd783fc27f8bfc.js', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    const apis = data.match(/\/api\/[^\s"'`]+/g) || [];
    console.log(Array.from(new Set(apis)).slice(0, 50));
    
    // what about just some other endpoints? Let's check string literals that look like endpoints
     const endpoints = data.match(/(api|departures|arrivals)\/[^\s"'`]+/g) || [];
     console.log(Array.from(new Set(endpoints)).slice(0, 20));
  });
});
