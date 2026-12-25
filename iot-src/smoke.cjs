const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({viewport:{width:375,height:820}});
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>console.log(e.message.slice(0,150)));
 p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,130))});
 let aws=0,sub=false;
 await p.route('https://*.amazonaws.com/**',async route=>{
  aws++;
  const id='ap-northeast-1:00000000-0000-0000-0000-000000000000';
  const json=route.request().headers()['x-amz-target']?.endsWith('.GetId')?{IdentityId:id}:{IdentityId:id,Credentials:{AccessKeyId:'EXAMPLE',SecretKey:'mock-secret',SessionToken:'mock-test',Expiration:2000000000}};
  await route.fulfill({json,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}})
 });
 await p.routeWebSocket(/wss:.*amazonaws.com/,ws=>{
  assert(new URL(ws.url()).searchParams.has('X-Amz-Signature'));
  ws.onMessage(data=>{
   if(data[0]===16)ws.send(Buffer.from([32,2,0,0]));
   if(data[0]===130){
    sub=true;
    ws.send(Buffer.from([144,3,data[2],data[3],0]));
    const msg=Buffer.from('lab/x<img src=x>');
    ws.send(Buffer.from([48,msg.length+2,0,5,...msg]));
   }
  });
 });
 await p.goto((process.argv[2]||'http://127.0.0.1:8000/')+'AWS/IoT/');
 await p.click('#demo');
 await p.waitForSelector('li');
 await p.click('#stop');
 assert.equal(aws,0);
 await p.click('#clear');
 assert.equal(await p.locator('li').count(),0);
 await p.click('summary');
 await p.fill('#host','example-ats.iot.ap-northeast-1.amazonaws.com');
 await p.fill('#pool','ap-northeast-1:00000000-0000-0000-0000-000000000000');
 await p.fill('#topic','lab/x');
 await p.click('#connect');
 await p.waitForSelector('#log pre');
 console.log(aws,sub,await p.locator('#status').innerText(),await p.locator('#log').innerText(),await p.evaluate(()=>document.body.scrollWidth));
 assert.equal(sub,true);
 assert.equal(await p.locator('pre').innerText(),'<img src=x>');
 await p.click('#stop');
}finally{await browser.close()}
})();

