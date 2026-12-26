const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const serve=require('../serve.cjs');
const os=require('node:os'), path=require('node:path');
async function test(){
  const server=serve().listen(0,'127.0.0.1');
  const browser=await chromium.launch({headless:true});
  try {
    for(const width of [1400,390,768,320]){
      const page=await browser.newPage({viewport:{width,height:940},reducedMotion:width===390?'reduce':'no-preference'});
      page.setDefaultTimeout(4500);
      const errors=[],requests=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',r=>requests.push(r.url()));
      page.on('response',r=>{if(!r.ok())errors.push(String(r.status())+' '+r.url());});
      if(width===390)await page.route('**/*',async route=>{await new Promise(resolve=>setTimeout(resolve,160));await route.continue();});
      const root='http://127.0.0.1:'+server.address().port+'/aftertone/';
      await page.goto(root);
      await page.evaluate(()=>document.fonts.ready);
      const loadMs=await page.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd));
      console.log('Local load at '+width+'px (ms)',loadMs);
      if(width===1400 && process.env.SHARE_IMAGE)await page.screenshot({path:'site/share.png',clip:{x:100,y:0,width:1200,height:630}});
      const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
      if(process.env.CAPTURE)await page.screenshot({path:path.join(os.tmpdir(),'aftertone-'+width+'.png'),fullPage:true});
      assert.deepEqual(errors,[]);
      const click=selector=>page.locator(selector).first().click();
      const content=selector=>page.locator(selector).textContent();
      assert.equal(await content('#reading'),'Playful warmth');
      if(width===390) assert.equal(await page.getAttribute('#pause','aria-label'),'Play motion');
      await fit();
      await click('#pause');
      await click('#cues summary');
      assert.ok(await page.locator('details[open]').count());
      await click('[data-mode=professional]');
      assert.match(await page.inputValue('#draft'),/Thank you/);
      await click('[data-mode=everyday]');
      await click('#clear');assert.equal(await content('#reading'),'Listening for words');
      for(const line of ['Thanks for the tea','Glad we made it','Lovely to see you']){
        await page.fill('#draft',line);await click('#labels button');await click('#add');assert.ok(await page.isDisabled('#add'));
      }
      await page.fill('#draft','Great to see you');assert.match(await content('#personal'),/labelled warm/);
      await click('[data-mode=professional]');assert.equal(await page.inputValue('#draft'),'Great to see you');
      assert.doesNotMatch(await content('#personal'),/labelled warm/);
      await click('nav a[href="#compare"]');await page.waitForSelector('#compare:visible');await fit();
      await page.fill('#draftB','<img src=x onerror=alert(1)>');assert.equal(await page.locator('meter').count(),16);
      await click('#pairExample');await click('nav a[href="#voice"]');await page.waitForSelector('#voice:visible');await fit();
      assert.match(await content('#histories'),/3 saved/);
      await click('#forget');await click('#confirm');assert.ok(await page.isDisabled('#forget'));
      await click('#method');await page.keyboard.press('Escape');await click('nav a[href="#studio"]');
      await page.fill('#draft','<script>alert("test")</script>');assert.equal(await page.locator('script:not([src])').count(),1);
      assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie]),[0,0,'']);
      assert.ok(requests.every(x=>x.startsWith(root)&&!x.includes('?')));
      assert.deepEqual(errors,[]);await page.close();
      console.log('Passed studio, comparison, privacy and reset at '+width+'px');
    }
  }finally{await browser.close();server.close();}
}
test().catch(e=>{console.error(e);process.exit(1);});
