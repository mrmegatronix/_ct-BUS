import * as https from 'https';

https.get('https://go.metroinfo.co.nz/mtbp/en-gb/main.d34c63cd783fc27f8bfc.js', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    // print some API urls
    const urls = data.match(/https?:\/\/[^\s"'`]+/g) || [];
    const apis = urls.filter(u => u.includes('api') || u.includes('mtbp'));
    console.log(Array.from(new Set(apis)).slice(0, 50));
  });
});
