'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const M = require('../assets/models.js');
const C = require('../assets/content.js');

const rows = [];
function equal(name, input, expected, actual) {
  const pass = JSON.stringify(expected) === JSON.stringify(actual);
  rows.push({name,input,expected,actual,pass});
  assert.ok(pass, `${name}, expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
function near(name,input,expected,actual,tol=1e-9) {
  const pass = Number.isFinite(actual) && Math.abs(actual-expected)<=tol;
  rows.push({name,input,expected,actual,tolerance:tol,pass});
  assert.ok(pass, `${name}, expected ${expected}, got ${actual}`);
}

const [a,b,c] = C.demos;
const scores = le => M.dimensions.map(([id])=>le.metrics[id].score);
const predictions = C.demos.map(d=>M.phenoAge(d.bio));
const referenceCases = [...C.demos.map(d=>d.bio), {...b.bio,crp:0}, {...b.bio,age:20}, {...b.bio,age:84}];
const asArray = x=> ['age','alb','crea','glu','crp','lym','mcv','rdw','alp','wbc'].map(k=>x[k]);
const reference = spawnSync(process.env.AGEWISE_PYTHON || 'python',[path.join(__dirname,'reference.py')],
  {input:JSON.stringify(referenceCases.map(asArray)),encoding:'utf8'});
assert.equal(reference.status,0,reference.stderr);
JSON.parse(reference.stdout).forEach((x,i)=>near('PhenoAge 独立概率公式 '+(i+1),referenceCases[i],Number(x),M.phenoAge(referenceCases[i]).pheno));

const units = {
  alb:[4.5,'g/dL'], crea:[74/88.4017,'mg/dL'], glu:[5.05/.0555,'mg/dL'], crp:[.08,'mg/dL'],
  alp:[66/60,'μkat/L'], wbc:[5.5,'×10³/μL']
};
for(const [id,[n,u]] of Object.entries(units)){
  near('单位等价 '+id,{[id]:n,unit:u},predictions[0].pheno,M.phenoAge({...a.bio,[id]:n,[id+'Unit']:u}).pheno);
}
near('白细胞第三单位',{wbc:5500,unit:'个/μL'},predictions[0].pheno,M.phenoAge({...a.bio,wbc:5500,wbcUnit:'个/μL'}).pheno);
equal('空白 PhenoAge','无输入',10,M.phenoAge().missing.length);
for (const [key,value] of [['alb',''],['crea',-1],['glu','not a number'],['rdw',Infinity],['crp','<0.1'],['crp',-0.01],['crp',-1e-12],['lym',101],['wbc',1e99],['age',19],['age',121],['alpUnit','bad']]) {
  equal('PhenoAge 拒绝 '+key,{key,value:String(value)},null,M.phenoAge({...a.bio,[key]:value}).pheno);
}
const extreme = {age:120,alb:100,crea:3000,glu:100,crp:1000,lym:100,mcv:200,rdw:50,alp:5000,wbc:500};
equal('高累计风险时仍返回有限值',extreme,true,Number.isFinite(M.phenoAge(extreme).pheno));
equal('低端且 CRP 为 0 的有限值',{},true,Number.isFinite(M.phenoAge({age:20,alb:100,crea:1,glu:.1,crp:0,lym:100,mcv:20,rdw:1,alp:1,wbc:.01}).pheno));

const fullDiet = Object.fromEntries(M.mepa.map(([key,,,op,threshold])=>[key,key==='alcohol'?0:op==='≥'?0:threshold+1]));
for (let count=0;count<=16;count++) {
  const values = {...fullDiet};
  for (const [key,,,,threshold] of M.mepa.slice(0,count)) values[key]=key==='alcohol'?1:threshold;
  const expected = [0,0,0,0,25,25,25,25,50,50,50,50,80,80,80,100,100][count];
  equal('MEPA 映射 '+count, values, [count,expected], (({raw,score})=>[raw,score])(M.le8({...values,alcoholSex:'female'}).metrics.diet));
}
for (const [key,,,op,threshold] of M.mepa.slice(0,-1)) {
  const input = {...fullDiet,[key]:op==='≥'?threshold-.01:threshold+.01};
  equal('MEPA 阈值外侧 '+key,input[key],0,M.le8(input).metrics.diet.raw);
}
for (const [alcohol,alcoholSex,raw] of [[0,'',0],[7,'female',1],[7.1,'female',0],[14,'male',1],[14.1,'male',0],[1,'',null]]) {
  equal('MEPA 饮酒', {alcohol,alcoholSex},raw,M.le8({...fullDiet,alcohol,alcoholSex}).metrics.diet.raw??null);
}
function grid(metric, key, matrix, defaults={}) {
  for(const [x,expected] of matrix) {
    const input={...defaults,[key]:x};
    equal(metric+' '+key+' '+x,input,expected,M.le8(input).metrics[metric].score);
  }
}
grid('activity','activity',[[0,0],[1,20],[29,20],[30,40],[59,40],[60,60],[89,60],[90,80],[119,80],[120,90],[149,90],[150,100],[200,100],[0.5,null],[-1,null],[10081,null]]);
for (const [activity, vigorousActivity, expected] of [
  [0,74,[90,148]], [0,75,[100,150]], [50,50,[100,150]], [null,75,[100,150]],
  [null,0,[0,0]], [null,null,[null,null]], [20,0.5,[null,null]], [10080,1,[null,null]]
]) {
  const input={activity,vigorousActivity};
  const result=M.le8(input).metrics.activity;
  equal('成人运动当量 '+activity+' / '+vigorousActivity,input,expected,[result.score,result.equivalent??null]);
}
grid('sleep','sleep',[[3.99,0],[4,20],[4.99,20],[5,40],[5.99,40],[6,70],[6.99,70],[7,100],[8.99,100],[9,90],[9.99,90],[10,40],[24,40],[24.01,null]]);
grid('sleep','sleep',[[3,0],[4,0],[7,80]],{sleepAdjust:'yes'});
grid('nicotine','smoking',[['never',100],['former5',75],['former1',50],['former0',25],['current',0]],{nds:'no',secondhand:'no'});
grid('nicotine','smoking',[['never',80],['former5',55],['former1',30],['former0',5],['current',0]],{nds:'no',secondhand:'yes'});
grid('nicotine','smoking',[['never',25],['former5',25],['current',0]],{nds:'yes',secondhand:'no'});
grid('nicotine','secondhand',[['',null],['yes',5]],{smoking:'never',nds:'yes'});
grid('bmi','weight',[[18.49,null],[18.5,100],[24.99,100],[25,70],[29.99,70],[30,30],[34.99,30],[35,15],[39.99,15],[40,0]],{height:100,bmiRule:'general'});
grid('bmi','weight',[[18.49,null],[18.5,100],[22.99,100],[23,75],[24.99,75],[25,50],[29.99,50],[30,25],[34.99,25],[35,0]],{height:100,bmiRule:'asian'});
grid('bmi','weight',[[18,50],[25,70]],{height:100,bmiRule:'general',bmiClinical:'50'});
grid('bmi','weight',[[26,100],[30,30]],{height:100,bmiRule:'general',bmiClinical:'100'});
grid('bmi','weight',[[25,100],[29.99,100],[30,25]],{height:100,bmiRule:'asian',bmiClinical:'100'});
grid('lipids','nonHDL',[[129.99,100],[130,60],[159.99,60],[160,40],[189.99,40],[190,20],[219.99,20],[220,0]],{lipidUnit:'mg',lipidRx:'no'});
grid('lipids','nonHDL',[[120,80],[130,40],[160,20],[190,0],[220,0]],{lipidUnit:'mg',lipidRx:'yes'});
grid('lipids','nonHDL',[[130/38.67,60],[160/38.67,40]],{lipidUnit:'mmol',lipidRx:'no'});
grid('lipids','hdl',[[50,60],[179,100],[180,null],[181,null]],{totalChol:180,lipidMode:'subtract',lipidUnit:'mg',lipidRx:'no'});
grid('glucose','leGlucose',[[99.99,100],[100,60],[125.99,60],[126,null]],{diabetes:'none',glucoseType:'fbgMg'});
grid('glucose','leGlucose',[[100*.0555,60],[126*.0555,null]],{diabetes:'none',glucoseType:'fbgMmol'});
grid('glucose','leGlucose',[[5.69,100],[5.7,60],[6.49,60],[6.5,null]],{diabetes:'none',glucoseType:'a1c'});
grid('glucose','leGlucose',[[5.69,80],[5.7,60]],{diabetes:'none',glucoseType:'a1c',glucoseAdjust:'yes'});
grid('glucose','leGlucose',[[6.99,40],[7,30],[7.99,30],[8,20],[8.99,20],[9,10],[9.99,10],[10,0]],{diabetes:'diagnosed',glucoseType:'a1c'});
grid('glucose','leGlucose',[[5.1,null]],{diabetes:'diagnosed',glucoseType:'fbgMmol'});
grid('bp','sbp',[[119.99,100],[120,75],[129.99,75],[130,50],[139.99,50],[140,25],[159.99,25],[160,0]],{dbp:70,bpRx:'no'});
grid('bp','dbp',[[79.99,100],[80,50],[89.99,50],[90,25],[99.99,25],[100,0],[120,null]],{sbp:118,bpRx:'no'});
grid('bp','sbp',[[119,80],[120,55],[130,30],[140,5],[160,0]],{dbp:70,bpRx:'yes'});
grid('bp','sbp',[[119,50],[140,25],[160,0]],{dbp:89,bpRx:'no'});

const officialBase = {...a.le,olive:0,greens:0,veg:0,activity:90,sleep:6.5,height:100,weight:31,bmiRule:'general',
  nonHDL:136,lipidUnit:'mg',lipidRx:'yes',leGlucose:107,glucoseType:'fbgMg',sbp:135,dbp:76,bpRx:'yes'};
const officialFollow = {...a.le,activity:210,sleep:8,height:100,weight:28,bmiRule:'general',
  nonHDL:118,lipidUnit:'mg',lipidRx:'yes',leGlucose:92,glucoseType:'fbgMg',sbp:125,dbp:72,bpRx:'yes'};
for (const [name, input, expected] of [
  ['初访',officialBase,[61.25,80,80,70,100,30,40,60,30]],
  ['复访',officialFollow,[88.125,100,100,100,100,70,80,100,55]]
]) {
  const result=M.le8(input);
  equal('AHA Appendix 3 成人例 1 '+name,input,expected,[result.total,...scores(result)]);
}


const expectedDemos = [[100,[100,100,100,100,100,100,100,100]],[41.875,[25,20,40,30,50,60,60,50]],[63.75,[80,100,100,100,75,20,30,5]]];
C.demos.forEach((demo,i)=> {
  const v=M.le8(demo.le);
  equal('完整案例 '+demo.id,demo.le,[...expectedDemos[i],8],[v.total,scores(v),v.complete]);
});
for(const [label,input,expected] of [
  ['全部缺失',{},[0,null]], ['仅睡眠',{sleep:7.5},[1,null]],
  ['有数值 0',{activity:0},[1,null]], ['非法混合',{activity:'abc',sleep:7},[1,null]],
  ['禁止猜测用药',{...a.le,bpRx:''},[7,null]], ['MEPA 单项空白',{...a.le,fish:''},[7,null]]
]) {
  const result=M.le8(input);
  equal('部分评估 '+label,input,expected,[result.complete,result.total]);
}
const transition=M.simulate(b.le,{activity:150,sleep:7.5});
equal('案例 B 双变量模拟',{activity:150,sleep:7.5},[41.875,59.375,17.5,25,5.5],
  [transition.baseline.total,transition.after.total,transition.delta,b.le.activity,b.le.sleep]);
const vigorousTransition=M.simulate({...b.le,vigorousActivity:50},{activity:50});
equal('模拟保留高强度时长',{moderateBaseline:25,moderateAfter:50,vigorous:50},[125,150,1.25],[
  vigorousTransition.baseline.metrics.activity.equivalent,vigorousTransition.after.metrics.activity.equivalent,vigorousTransition.delta]);
equal('部分模拟不生成基线差值',{sleep:7,activity:150},[null,null,null],Object.values((() => {
  const {baseline,after,delta}=M.simulate({sleep:7},{activity:150}); return {a:baseline.total,b:after.total,c:delta};
})()));
equal('B 行为优先级',b.id,['activity','diet','nicotine','sleep'],
  C.recommendations(b.le,M.le8(b.le)).filter(x=>x.group==='行为').map(x=>x.id));
equal('C 健康因素优先级',c.id,['bp','lipids','glucose','bmi'],
  C.recommendations(c.le,M.le8(c.le)).filter(x=>x.group==='健康因素').map(x=>x.id));

const headers=['case','data_kind','profile','age_years',...M.mepa.map(([id,,u])=>id+(u.endsWith('日')?'_per_day':'_per_week')),
  'alcohol_scoring_sex','moderate_activity_min_per_week','vigorous_activity_min_per_week','activity_equivalent_min_per_week','sleep_hours','sleep_clinical_adjustment','smoking','nds','secondhand_indoor','bmi_rule','height_cm','weight_kg',
  'bmi_clinical_score','lipid_mode','lipid_unit','non_hdl','total_chol','hdl','lipid_treated','diabetes_history','le_glucose_type','le_glucose_value','glucose_clinical_adjustment',
  'sbp_mmhg','dbp_mmhg','bp_treated','alb_g_L','crea_umol_L','glu_mmol_L','crp_mg_L','lymp_pct','mcv_fL','rdw_cv_pct','alp_U_L','wbc_10e9_L',
  'mepa_raw',...M.dimensions.map(([id])=>id+'_score'),'completed_dimensions','le8_total','phenoage_years','simple_age_difference_years'];
const csvDemos=C.demos.map((d,i)=>{
  const x=d.le,v=M.le8(x),p=predictions[i],f=d.bio;
  return [d.id,'synthetic',d.title,f.age,...M.mepa.map(([id])=>x[id]),x.alcoholSex,x.activity,x.vigorousActivity,v.metrics.activity.equivalent,x.sleep,x.sleepAdjust??'no',x.smoking,x.nds,x.secondhand,x.bmiRule,x.height,x.weight,
    x.bmiClinical,x.lipidMode,x.lipidUnit==='mmol'?'mmol/L':'mg/dL',x.nonHDL,x.totalChol,x.hdl,x.lipidRx,x.diabetes,x.glucoseType,x.leGlucose,x.glucoseAdjust??'no',
    x.sbp,x.dbp,x.bpRx,f.alb,f.crea,f.glu,f.crp,f.lym,f.mcv,f.rdw,f.alp,f.wbc,v.metrics.diet.raw,...scores(v),v.complete,v.total,p.pheno.toFixed(9),p.delta.toFixed(9)];
});
assert.ok(csvDemos.every(x=>x.length===headers.length));
const csv = [headers,...csvDemos].map(row=>row.map(x=>x==null?'':typeof x==='string'?'"'+x.replace(/"/g,'""')+'"':String(x)).join(',')).join('\r\n');
fs.writeFileSync(path.join(__dirname,'../demo_results.csv'),'\uFEFF'+csv+'\r\n');
fs.writeFileSync(path.join(__dirname,'model-results.json'),JSON.stringify(rows,null,2)+'\n');
console.log(`${rows.length} model assertions passed`);


