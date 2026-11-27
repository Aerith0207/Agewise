'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.AGEWISE_PLAYWRIGHT || 'playwright');

const project=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(project,name),'utf8');
const fixture=read('index.html')
  .replace('<link rel="stylesheet" href="assets/styles.css">',()=>'<style>'+read('assets/styles.css')+'</style>')
  .replace(/<script defer src="(assets\/[a-z]+\.js)"><\/script>/g,'')
  .replace('</body>',()=>['models','content','app'].map(name=>'<script>'+read('assets/'+name+'.js')+'</script>').join('\n')+'</body>');

const results=[];
const logs=[];
const traffic=[];
let page;
let browser;
const evalJS=expression=>page.evaluate(expression);
const textOf=selector=>page.locator(selector).first().textContent().then(t=>t.trim());
async function check(name,input,expected,actual){
  const value=await actual;
  const pass=JSON.stringify(value)===JSON.stringify(expected);
  results.push({name,input,expected,actual:value,pass});
  assert.ok(pass,`${name}  expected ${JSON.stringify(expected)} got ${JSON.stringify(value)}`);
}
const waitFor=selector=>page.locator(selector).first().waitFor({state:'attached',timeout:6500});
async function click(selector,wait){
  await page.locator(selector).click();
  if(wait) await waitFor(wait);
}
async function fill(selector,value){
  const locator=page.locator(selector);
  const tag=await locator.evaluate(el=>el.tagName);
  if(tag==='SELECT') await locator.selectOption(value);
  else if(await locator.getAttribute('type')==='range'){
    await locator.evaluate((el,newValue)=>{
      el.value=newValue;
      el.dispatchEvent(new Event('input',{bubbles:true}));
    },value);
  } else await locator.fill(value);
}
const viewport=(width,height)=>page.setViewportSize({width,height});
async function screenshot(name){
  await evalJS('window.scrollTo(0,0);document.fonts.ready.then(()=>true)');
  await page.screenshot({path:path.join(project,'screenshots',name+'.png'),animations:'disabled'});
}

async function openFixture(){
  // In-process rendering of the same markup, CSS and scripts. No local server or file URL.
  await page.setContent(fixture,{waitUntil:'load'});
}
async function main(){
  browser=await chromium.launch({executablePath:process.env.AGEWISE_CHROME,headless:true,timeout:20000});
  const context=await browser.newContext({offline:true,viewport:{width:1440,height:1000}});
  await context.addInitScript(()=>{
    globalThis.storageAccess=[];
    for(const prop of ['localStorage','sessionStorage']){
      const getter=Object.getOwnPropertyDescriptor(window,prop)?.get;
      Object.defineProperty(window,prop,{configurable:true,get(){
        globalThis.storageAccess.push(prop);
        return getter?.call(window);
      }});
    }
  });
  page=await context.newPage();
  page.on('request',q=>traffic.push(q.url()));
  page.on('pageerror',e=>logs.push(e.message));
  await openFixture();
  await waitFor('.hero h1');

  await check('离线浏览器首页','Playwright 离线上下文，资源内嵌读取','用循证方法读懂健康衰老',textOf('h1'));
  await screenshot('01-home');
  await click('.hero-actions a[href="#health"]','#health-form');
  await check('新评估无预填值','点击开始健康评估',['',''],evalJS('[document.querySelector("#activity").value,document.querySelector("#sleep").value]'));
  await screenshot('02-health');
  await fill('#vigorousActivity','75');
  await check('75 分钟高强度等效 150 分钟','只填高强度 75','100 分',textOf('[data-live="activity"]'));
  await fill('#vigorousActivity','');
  await fill('#activity','50');
  await fill('#vigorousActivity','50');
  await check('混合强度分开计入','中等 50、高强度 50','100 分',textOf('[data-live="activity"]'));
  await fill('#vigorousActivity','');
  await fill('#activity','150');
  await fill('#sleep','7.5');
  await check('部分填写进度','运动=150 / 睡眠=7.5','2 / 8',textOf('.progress-line span'));
  await click('#health-form button[type=submit]','.report');
  await check('部分报告','仅填写运动和睡眠',['— / 100','2 / 8',0,2],
    evalJS('[...document.querySelectorAll(".kpi-grid .stat-value")].slice(0,2).map(x=>x.textContent).concat(document.querySelectorAll(".radar-shape").length,document.querySelectorAll(".radar-dot").length)'));
  await click('.nav a[href="#pheno"]','#pheno-form');
  await screenshot('03-pheno');
  await click('#pheno-form button[type=submit]','.form-alert');
  await check('空表型年龄阻止计算','提交空表单',10,evalJS('document.querySelectorAll("[aria-invalid=true]").length'));
  await fill('#age','55');
  const lab={alb:4.5,crea:74,glu:5.05,crp:0,lym:32,mcv:88,rdw:12.4,alp:66,wbc:5.5};
  await fill('#albUnit','g/dL');
  for(const [id,n] of Object.entries(lab)) await fill('#'+id,String(n));
  await click('#pheno-form button[type=submit]','.pheno-result .stat');
  await check('体检换算和零 CRP','ALB 4.5 g/dL / CRP=0','44.8 岁',textOf('.pheno-result .stat-value'));
  await fill('#gluUnit','mg/dL');
  await check('切换单位清空旧值与年龄','5.05 mmol/L 后切到 mg/dL',['',false],
    evalJS('[document.querySelector("#glu").value,Boolean(document.querySelector(".pheno-result .stat"))]'));
  await click('#pheno-form button[type=submit]','.form-alert');
  await check('旧读数不会被当作新单位计算','切换单位后未重填','true',evalJS('document.querySelector("#glu").getAttribute("aria-invalid")'));
  await fill('#glu',String(5.05/.0555));
  await click('#pheno-form button[type=submit]','.pheno-result .stat');
  await check('重填等价单位后年龄一致','重新填约 90.99 mg/dL','44.8 岁',textOf('.pheno-result .stat-value'));
  await fill('#crp','-1');
  await click('#pheno-form button[type=submit]','.form-alert');
  await check('负 CRP 阻止计算',-1,'true',evalJS('document.querySelector("#crp").getAttribute("aria-invalid")'));
  await fill('#crp','0');
  await click('.nav a[href="#home"]','.hero');
  await click('.hero-actions a[href="#demos"]','#demo-section');
  await check('示例区有三个入口','点击体验示例',3,evalJS('document.querySelectorAll(".case-card").length'));
  for(const [id,le,pheno] of [['A','100.0 / 100','44.8 岁'],['B','41.9 / 100','54.4 岁'],['C','63.8 / 100','67.7 岁']]){
    if(!await evalJS('Boolean(document.querySelector(".demo-section"))')){
      await click('.demo-notice a[href="#demos"]','.demo-section');
    }
    await click(`.case-card [data-demo="${id}"]`,'.demo-notice');
    await check('载入案例 '+id,id,[le,pheno,true,8],evalJS(`(() => {const x=document.querySelectorAll(".kpi-grid .stat-value");
      return [x[0].textContent,x[2].textContent,document.querySelector(".demo-notice").textContent.includes("合成数据"),document.querySelectorAll(".radar-dot").length];})()`));
    if(id==='B'){
      await screenshot('04-report');
      await fill('#sim-activity','150');
      await fill('#sim-sleep','7.5');
      await check('模拟实时变化','活动 25→150 / 睡眠 5.5→7.5',['59.4 / 100','基线 41.9，变化 +17.5 分。','54.4 岁'],
        evalJS('[document.querySelector("#sim-result>strong").textContent,document.querySelector("#sim-result p").textContent,document.querySelectorAll(".kpi-grid .stat-value")[2].textContent]'));
      await click('#sim-reset');
      await check('恢复模拟基线','点击重置','41.9 / 100',textOf('#sim-result>strong'));
    }
  }
  await click('.nav a[href="#health"]','#health-form');
  await click('.segmented [data-tab="factors"]','#metric-lipids');
  await fill('#lipidMode','subtract');
  await fill('#lipidUnit','mg');
  await fill('#totalChol','180');
  await fill('#hdl','50');
  await check('间接非 HDL 与治疗扣分','180-50 mg/dL / 服药','40 分',textOf('[data-live="lipids"]'));
  await click('[data-personal]');
  await check('恢复个人数据','离开合成案例',false,evalJS('Boolean(document.querySelector(".demo-notice"))'));
  await click('.segmented [data-tab="habits"]','#activity');
  await check('个人草稿独立','返回健康行为',['150','7.5'],evalJS('[document.querySelector("#activity").value,document.querySelector("#sleep").value]'));
  await click('.nav a[href="#science"]','.hallmark-grid');
  await check('科学页面内容','点击科学依据',[12,10],evalJS('[document.querySelectorAll(".hallmark-grid article").length,document.querySelectorAll(".references li").length]'));
  await check('未使用 Web Storage','运行并浏览页面',[],evalJS('storageAccess'));
  for (const width of [390,320,768]){
    await viewport(width,844);
    for(const [route,selector] of [['home','.hero'],['health','#health-form'],['pheno','#pheno-form'],['report','.report'],['science','.science']]){
      await click(`.nav a[href="#${route}"]`,selector);
      await check('无页面横向溢出 '+route,width,true,evalJS('document.documentElement.scrollWidth <= window.innerWidth'));
    }
    if(width===390){
      await click('.nav a[href="#home"]','.hero');
      await screenshot('05-mobile-home');
    }
  }
  await page.reload();
  await openFixture();
  await waitFor('.science');
  await click('.nav a[href="#health"]','#health-form');
  await check('刷新清空个人数据','页面刷新后重开评估','0 / 8',textOf('.progress-line span'));
  await check('执行期未发起 HTTP 请求','整套离线流程',[],traffic.filter(x=>/^https?:/.test(x)));
  await check('页面无运行时异常','整套离线流程',[],logs);
  fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify({browser:browser.version(),results},null,2)+'\n');
  console.log(`${results.length} browser assertions passed in Chromium ${browser.version()}`);
}

main().catch(error=>{console.error(error);process.exitCode=1;}).finally(async ()=>{
  await browser?.close();
});

