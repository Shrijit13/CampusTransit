const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs')
const host=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync('public/'+name)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml'})[name.split('.').pop()]||'application/json')
 res.end(fs.readFileSync('public/'+name))
})
host.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 browser=await chromium.launch()
 for(const width of [390,1366]){
 const page=await browser.newPage({viewport:{width,height:840}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(5000)
 await page.goto('http://127.0.0.1:'+host.address().port)
 await page.waitForSelector('.marker')
 assert.equal(await page.locator('.card').count(),3)
 await page.locator('.save').first().click()
 await page.locator('[data-go=saved]').click()
 assert.equal(await page.locator('.card').count(),1)
 await page.locator('[data-go=all]').click()
 await page.locator('#query').fill('Hostel A')
 assert.equal(await page.locator('.card').count(),1)
 await page.locator('.body').first().click()
 await page.locator('[data-go=focus]').click()
 await page.locator('[data-go=plan]').click()
 await page.selectOption('[name=from]',{label:'Hostel A'})
 await page.selectOption('[name=to]',{label:'Main Gate'})
 await page.locator('form button').click()
 assert.equal(await page.locator('#results button').count(),2)
 await page.keyboard.press('Escape')
 await page.locator('[data-go=pass]').click()
 assert.ok((await page.locator('.ticket').innerText()).includes('DEMO ONLY'))
 assert.deepEqual(errors,[])
 console.log('Passed browser checks at width',width)
 await page.close()
 }
 }catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();host.close()}
})