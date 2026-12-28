const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../site');
const types={
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server=http.createServer((req,res)=>{
  let route=new URL(req.url,'http://localhost').pathname;
  if(route.startsWith('/cascade-ledger/')) route=route.slice('/cascade-ledger'.length);
  let file=path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    res.statusCode=404;
  }
  res.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  res.end(fs.readFileSync(file));
});

const rgb=hex=>'rgb('+[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(', ')+')';

// This fixture independently states the literal selectors, targets and colors.
// Chromium itself applies CSS to the real sample DOM in an isolated test page.
async function nativeOracle(browser) {
  const {analyze}=await import('../site/model.mjs');
  const css={
    all:'*',p:'p',span:'span',note:'.note',emphasis:'.emphasis',
    'p-note':'p.note','note-emphasis':'.note.emphasis',lead:'#lead',
    'lead-note':'#lead.note',tag:'#tag',aside:'#aside','p-emphasis':'p.emphasis'
  };
  const palette={
    color:[['rust','#9b4326'],['moss','#376b52']],
    'background-color':[['mist','#dfeaf1'],['rose','#f4dfd7']]
  };
  const targets=['lead','aside','tag','caption'];
  const groups=[];
  for(const a of Object.keys(css)) for(const b of Object.keys(css)) {
    for(const ai of [false,true]) for(const bi of [false,true]) {
      for(const property of Object.keys(palette)) {
        const [[av,ah],[bv,bh]]=palette[property];
        const rules=[
          {id:'r1',selector:a,property,value:av,important:ai,enabled:true},
          {id:'r2',selector:b,property,value:bv,important:bi,enabled:true}
        ];
        const text=css[a]+'{'+property+':'+ah+(ai?' !important':'')+'}'+
          css[b]+'{'+property+':'+bh+(bi?' !important':'')+'}';
        groups.push({property,text,
          expected:targets.map(t=>rgb(analyze(rules,t)[property].hex))});
      }
    }
  }
  const page=await browser.newPage();
  await page.setContent('<p id="lead" class="note emphasis">lead</p>'+
    '<p id="aside" class="note">aside</p><span id="tag" class="emphasis">tag</span>'+
    '<span id="caption" class="note">caption</span>');
  const result=await page.evaluate(groups=>{
    const style=document.createElement('style');
    document.head.append(style);
    const els=['lead','aside','tag','caption'].map(id=>document.getElementById(id));
    let checks=0;
    for(const group of groups) {
      style.textContent='*{color:#24262a;background-color:#f6efde}'+group.text;
      for(let i=0;i<els.length;i++) {
        const actual=getComputedStyle(els[i]).getPropertyValue(group.property);
        if(actual!==group.expected[i]) {
          return {checks,failure:{css:group.text,property:group.property,id:els[i].id,
            actual,expected:group.expected[i]}};
        }
        checks++;
      }
    }
    return {checks};
  },groups);
  assert.deepEqual(result,{checks:4608},JSON.stringify(result));
  await page.close();
  console.log('PASS 4608 native CSS computed style/model comparisons');
}

async function proof(page,id,fg,bg,fgHex,bgHex) {
  const specimen=page.locator('[data-target="'+id+'"] .specimen');
  assert.equal(await specimen.getAttribute('data-ink'),fg);
  assert.equal(await specimen.getAttribute('data-paper'),bg);
  const actual=await specimen.evaluate(el=>{
    const style=getComputedStyle(el);
    return [style.color,style.backgroundColor];
  });
  assert.deepEqual(actual,[rgb(fgHex),rgb(bgHex)]);
}

async function winner(page,property,id,value) {
  const selector=property==='color'?'#winner-color':'#winner-background';
  assert.ok((await page.locator(selector).textContent()).startsWith(id+' / '+value+' '));
}

async function overflow(page) {
  const result=await page.evaluate(()=>{
    const width=document.documentElement.clientWidth;
    return {width,scroll:document.documentElement.scrollWidth,
      offenders:[...document.querySelectorAll('body *')].filter(e=>{
        const r=e.getBoundingClientRect();
        return r.width&&(r.right>width+1||r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))};
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:950},reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await winner(page,'color','R4','indigo');
  await winner(page,'background-color','R5','sage');
  await proof(page,'lead','indigo','sage','#2d4168','#dce8d9');
  assert.match(await page.locator('[data-trace="r2"]').textContent(),/Lower specificity/);
  await overflow(page);

  await page.locator('[data-focus-key="r4-enabled"]').focus();
  await page.keyboard.press('Space');
  await winner(page,'color','R3','violet');
  await proof(page,'lead','violet','sage','#664777','#dce8d9');
  assert.match(await page.locator('[data-trace="r4"]').textContent(),/Disabled/);
  assert.match(await page.locator('[data-trace="r2"]').textContent(),/Earlier source order/);
  await page.getByRole('button',{name:'Move up R3',exact:true}).focus();
  await page.keyboard.press('Enter');
  await winner(page,'color','R2','moss');
  await proof(page,'lead','moss','sage','#376b52','#dce8d9');
  await page.locator('[data-focus-key="r1-important"]').click();
  assert.equal(await page.locator('[data-focus-key="r1-important"]').isChecked(),true);
  await winner(page,'color','R1','rust');
  await page.locator('[data-focus-key="r4-enabled"]').click();
  assert.equal(await page.locator('[data-focus-key="r4-enabled"]').isChecked(),true);
  await winner(page,'color','R1','rust');
  assert.match(await page.locator('[data-trace="r4"]').textContent(),/Lower importance/);
  await page.locator('[data-focus-key="r4-important"]').click();
  assert.equal(await page.locator('[data-focus-key="r4-important"]').isChecked(),true);
  await winner(page,'color','R4','indigo');
  await proof(page,'lead','indigo','sage','#2d4168','#dce8d9');
  await page.locator('#undo').click();
  await winner(page,'color','R1','rust');
  await page.locator('#reset').click();
  await winner(page,'color','R4','indigo');

  await page.locator('[data-target="tag"]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-target="tag"]').getAttribute('aria-pressed'),'true');
  await winner(page,'color','R3','violet');
  await winner(page,'background-color','Authored base','linen');
  assert.match(await page.locator('[data-trace="r4"]').textContent(),/Selector does not match/);
  await page.locator('#trace-property').selectOption('background-color');
  assert.match(await page.locator('[data-trace="base"]').textContent(),/Winner/);

  await page.locator('#preset').selectOption('blank');
  assert.equal(await page.locator('#blank').isVisible(),true);
  await proof(page,'lead','coal','linen','#24262a','#f6efde');
  await page.locator('#add').focus();
  await page.keyboard.press('Enter');
  await winner(page,'color','R1','coal');
  assert.equal(await page.locator('[data-focus-key="r1-selector"]').evaluate(
    el=>el===document.activeElement),true);
  await page.locator('[data-focus-key="r1-value"]').selectOption('moss');
  await winner(page,'color','R1','moss');
  await page.locator('[data-focus-key="r1-property"]').selectOption('background-color');
  assert.equal(await page.locator('[data-focus-key="r1-value"]').inputValue(),'linen');
  await winner(page,'color','Authored base','coal');
  await page.locator('[data-focus-key="r1-value"]').selectOption('mist');
  await proof(page,'lead','coal','mist','#24262a','#dfeaf1');
  for(let i=1;i<6;i++) await page.locator('#add').click();
  assert.equal(await page.locator('#add').isDisabled(),true);
  await page.getByRole('button',{name:'Remove R3',exact:true}).click();
  assert.equal(await page.locator('#add').isEnabled(),true);
  await page.locator('#undo').click();
  assert.equal(await page.locator('#add').isDisabled(),true);
  await overflow(page);
  assert.deepEqual(errors,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json',route=>route.fulfill({
    status:200,contentType:'application/json',body:'{"presets":[]}'
  }));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await winner(page,'color','R4','indigo');
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath&&fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/cascade-ledger/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    await nativeOracle(browser);
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS malformed catalogue, retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
