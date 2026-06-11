import * as https from 'https';

https.get('https://go.metroinfo.co.nz/api/v1/otp/routers/default/index/stops/Metro%20Canterbury:13347/stoptimes', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    console.log(res.statusCode);
    console.log(data);
  });
});
