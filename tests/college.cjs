// Local integration harness for the Vercel HTTP handler and three isolated browsers.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const fs=require('node:fs')
const http=require('node:http')
const handler=require('../api/campus')
const headers=require('../vercel.json').headers[0].headers
assert.equal(process.env.CT_LOCAL_DB,'1')
const host=http.createServer(async(req,res)=>{
 for(const h of headers)res.setHeader(h.key,h.value)
 const url=new URL(req.url,'http://localhost')
 if(url.pathname==='/api/campus'){
   let body=''
   for await (const chunk of req)body+=chunk
   req.body=JSON.parse(body)
   res.status=s=>{res.statusCode=s;return res}
   res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
   return handler(req,res)
 }
 const name=url.pathname.slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync('public/'+name))return res.writeHead(404).end()
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',svg:'image/svg+xml',html:'text/html'})[name.split('.').pop()]||'application/json')
 res.end(fs.readFileSync('public/'+name))
})
host.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 const base='http://127.0.0.1:'+host.address().port+'/'
 browser=await chromium.launch()
 const errors=[]
 async function person(url,mobile=false){
 const p=await browser.newPage({viewport:{width:mobile?393:1366,height:844},permissions:['geolocation'],geolocation:{latitude:12.974,longitude:79.160}})
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>{console.error('Page error',e.message);errors.push(e.message)})
 p.on('response',r=>{if(r.status()>=400&&r.url().includes('/api/campus'))console.error('API error',r.status())})
 await p.route('https://tile.openstreetmap.org/**',route=>route.abort())
 await p.goto(url)
 return p
 }
 const go=(p,name)=>p.locator('[data-go="'+name+'"]').first().click()
 const fill=(p,name,value)=>p.fill('[name="'+name+'"]',value)
 const submit=p=>p.locator('form button.primary').click()
 const office=await person(base)
 await office.getByRole('button',{name:'Find your campus'}).click();await go(office,'create')
 await fill(office,'setup',process.env.CAMPUS_SETUP_KEY);await fill(office,'name','College Pilot')
 await submit(office);await office.waitForSelector('#secret')
 const campusURL=office.url()
 assert.ok(campusURL.includes('?campus='))
 await go(office,'close');await go(office,'account');await go(office,'admin')
 await go(office,'add');await fill(office,'name','North Loop');await fill(office,'code','N1')
 await fill(office,'points','Main Gate, 12.974, 79.160\nLibrary, 12.975, 79.162')
 await office.check('[name=accessible]')
 await submit(office)
 await go(office,'rotate:0');await go(office,'generate:0')
 const driverKey=await office.inputValue('#secret')
 await go(office,'close');await go(office,'account');await go(office,'admin')
 await go(office,'issue');await fill(office,'label','Rider 8291');await submit(office)
 const passKey=await office.inputValue('#secret')
 const driver=await person(campusURL,true),rider=await person(campusURL,true)
 for(const p of [driver,rider])await p.locator('.card').filter({hasText:'North Loop'}).waitFor()
 await go(driver,'account');await go(driver,'driver');await fill(driver,'key',driverKey);await submit(driver)
 await driver.waitForSelector('form[data-form=start]');await submit(driver)
 await driver.getByText(/Position sent at/).waitFor()
 await rider.reload()
 await rider.locator('#school').filter({hasText:'College Pilot'}).waitFor()
 assert.ok(await rider.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await rider.waitForSelector('.marker')
 await rider.check('#accessible')
 assert.equal(await rider.locator('.card').count(),1)
 await go(rider,'pass');await fill(rider,'key',passKey);await submit(rider)
 const proof=await rider.locator('.ticket b').innerText()
 assert.match(proof,/^[0-9]{8}$/)
 await go(driver,'verify');await fill(driver,'boarding',proof);await submit(driver)
 await driver.getByText('Boarding code accepted').waitFor()
 await go(driver,'driving')
 await Promise.all([driver.waitForResponse(r=>r.url().includes('/api/campus')&&r.request().postDataJSON().op==='stop'),go(driver,'end')])
 await rider.reload();await rider.locator('#school').filter({hasText:'College Pilot'}).waitFor()
 assert.equal(await rider.locator('.marker').count(),0)
 assert.deepEqual(errors,[])
 console.log('Office, driver and rider passed. GPS simulated by the browser.')
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();host.close()}
})
