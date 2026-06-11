import * as https from 'https';

https.get('https://go.metroinfo.co.nz/mtbp/en-gb/arrivals/stop/Metro%20Canterbury:13347', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(data);
  });
});
