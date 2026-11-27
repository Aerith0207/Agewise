(function (root) {
  'use strict';
  const model = typeof module !== 'undefined' ? require('./models.js') : root.AgeModels;
  const references = [
    ['aha','Lloyd-Jones 等 · 2022','Life’s Essential 8 · AHA 成人评分表','https://doi.org/10.1161/CIR.0000000000001078'],
    ['appendix','美国心脏协会 · 2022','AHA 补充材料 · 成人 MEPA 与计算示例','https://cdn-links.lww.com/permalink/jcn/a/jcn_00_00_2024_09_09_hayman_jcn-d-24-00226_sdc1.pdf'],
    ['levine','Levine 等 · 2018','An epigenetic biomarker of aging for lifespan and healthspan','https://doi.org/10.18632/aging.101414'],
    ['liu','Liu 等 · 2018','A new aging measure captures morbidity and mortality risk','https://doi.org/10.1371/journal.pmed.1002718'],
    ['correction','Liu 等 · 2019','PhenoAge 公式勘误','https://doi.org/10.1371/journal.pmed.1002760'],
    ['association','Zhang 等 · 2023','Association between Life’s Essential 8 and biological ageing','https://doi.org/10.1186/s12967-023-04495-8'],
    ['chen','Chen 等 · 2024 在线发表','Adherence to Life’s Essential 8 is associated with delayed biological aging','https://doi.org/10.1016/j.rec.2024.04.004'],
    ['hallmarks','López-Otín 等 · 2023','Hallmarks of aging: An expanding universe','https://doi.org/10.1016/j.cell.2022.11.001'],
    ['bioage','Kwon 与 Belsky · BioAge','固定原始临床版本 phenoage0 · NHANES 源码','https://github.com/dayoonkwon/BioAge/blob/master/data-raw/nhanes_all.R'],
    ['mepa','Cerwinske 等 · 2017','MEPA 16 项饮食筛查工具研究','https://doi.org/10.1111/jhn.12451']
  ];
  const diet = {olive:2,greens:8,veg:2,berries:2,fruit:1.5,meat:2,fish:2,chicken:3,cheese:1,butter:2,beans:4,grains:3,sweets:2,nuts:5,fast:0,alcohol:0};
  const basics = {vigorousActivity:0,smoking:'never',nds:'no',secondhand:'no',bmiRule:'asian',height:170,lipidMode:'direct',lipidUnit:'mmol',lipidRx:'no',diabetes:'none',glucoseType:'fbgMmol',bpRx:'no'};
  const make = (id, title, caption, icon, le, bio) => ({id,title,caption,icon,le:{...basics,...diet,...le},bio:{age:55,...bio}});
  const demos = [
    make('A','健康生活方式型','运动和睡眠较规律，临床输入在较优分档。','leaf',
      {activity:180,sleep:7.6,weight:64,nonHDL:3,leGlucose:5.05,sbp:116,dbp:74},
      {alb:45,crea:74,glu:5.05,crp:0.8,lym:32,mcv:88,rdw:12.4,alp:66,wbc:5.5}),
    make('B','久坐、睡眠不足型','每周活动较少、平均睡眠偏短，适合体验模拟。','moon',
      {olive:1,greens:4,veg:1.2,berries:0.5,fruit:1,meat:5,fish:0.5,chicken:3,
        cheese:3,butter:4,beans:3,grains:1,sweets:7,nuts:2,fast:3,activity:25,sleep:5.5,
        weight:78,smoking:'former1',secondhand:'yes',nonHDL:3.8,leGlucose:5.8,sbp:128,dbp:84},
      {alb:42,crea:86,glu:5.8,crp:2.5,lym:27,mcv:90,rdw:13.2,alp:79,wbc:7.1}),
    make('C','生活方式较好，关注临床指标','运动和睡眠得分较高，部分临床指标得分有差异。','heart',
      {olive:1,berries:1,activity:165,sleep:7.4,weight:70,nonHDL:4.3,lipidRx:'yes',
        diabetes:'diagnosed',glucoseType:'a1c',leGlucose:7.4,sbp:146,dbp:88,bpRx:'yes'},
      {alb:39,crea:105,glu:7.4,crp:6.4,lym:22,mcv:94,rdw:14.1,alp:102,wbc:8.3})
  ];
  const hallmarks = [
    ['基因组不稳定','DNA 损伤及修复失衡逐渐累积。'], ['端粒缩短','部分细胞的染色体末端保护随分裂等过程减弱。'],
    ['表观遗传改变','不改变 DNA 序列的调控方式发生变化。'], ['蛋白质稳态丧失','异常蛋白清理与正常蛋白维护能力下降。'],
    ['宏自噬功能受损','细胞回收蛋白和细胞器的效率下降。'], ['营养感知失调','细胞响应营养与能量供应的信号发生改变。'],
    ['线粒体功能障碍','能量供应和线粒体质量控制出现变化。'], ['细胞衰老','部分细胞停止增殖，并长期改变周围环境。'],
    ['干细胞耗竭','维持组织更新的干细胞数量或功能下降。'], ['细胞间通讯改变','细胞间的信号传递与协调发生变化。'],
    ['慢性炎症','低度炎症可随年龄持续积累。'], ['微生物群失调','微生物群结构与功能改变，并与宿主相互影响。']
  ];

  function recommendations(input, result) {
    const messages = {
      diet: () => {
        const foods = result.metrics.diet.unmet.filter(id => id !== 'alcohol').slice(0, 3);
        const actions = {olive:'用适量不饱和植物油替代黄油',greens:'在一餐加入绿叶菜',veg:'增加多种蔬菜',berries:'选择无加糖的浆果',fruit:'用完整水果替换一份甜点',meat:'用鱼或豆类替换部分红肉、加工肉',fish:'在一周菜单中安排鱼或海鲜',chicken:'用豆类或鱼替换部分鸡肉',cheese:'减少全脂奶酪的频次',butter:'减少用黄油或奶油烹饪',beans:'在几餐加入豆类',grains:'用燕麦或糙米替换部分精制主食',sweets:'减少购买市售甜点',nuts:'用少量无盐坚果替换一份零食',fast:'将一次快餐换成含蔬菜和全谷物的餐食'};
        return foods.length ? '从已填写的饮食项目选一项开始：' + foods.map(id => actions[id]).join('，或') + '。' : '保持已有饮食习惯。饮酒题仅用于研究量表计分，保持不饮酒无需改变。';
      },
      activity: () => `你记录的运动折合每周 ${result.metrics.activity.equivalent} 分钟中等强度活动。可从适合自身能力的短时快走等活动开始，逐步接近每周 150 分钟当量的评分阈值。`,
      sleep: () => Number(input.sleep) < 7 ? `你记录了每晚 ${input.sleep} 小时。可固定起床时间，逐步为睡眠留出 7 至不足 9 小时的窗口。`
        : Number(input.sleep) >= 9 ? `你记录了每晚 ${input.sleep} 小时。可记录睡眠时长、作息及白天精神状态，持续困扰时咨询专业人员。`
        : '当前时长在满分档。若有睡眠呼吸问题，可请专业人员评估相关记录。',
      nicotine: () => input.smoking === 'current' ? '如希望停止使用可燃烟草，可了解专业戒烟支持。家中可共同建立无烟约定。'
        : input.nds === 'yes' ? '记录电子烟等吸入式尼古丁产品的使用场景，了解专业戒用支持。'
        : input.secondhand === 'yes' ? '你报告家中室内有二手烟暴露。可与同住者协商建立室内无烟环境。'
        : '继续保持远离可燃烟草及吸入式尼古丁产品。',
      bmi: () => '结合体重变化、体力和体成分理解 BMI。可优先记录饮食与活动，必要时请专业人员结合个人情况解读。',
      lipids: () => '保存总胆固醇、HDL、单位和用药背景，复查时比较同类记录；可与专业人员讨论膳食及临床指标。',
      glucose: () => input.diabetes === 'diagnosed' ? '记录本次 HbA1c 和采样日期，与专业人员讨论个人管理目标。'
        : '保存空腹状态、采样日期及结果。可从减少含糖饮料、增加全谷物替换和规律活动开始。',
      bp: () => '记录测量时间和情境，按规范重复测量，带上读数及用药记录供专业人员解读。'
    };
    return model.dimensions.map(([id,label, , icon]) => ({id,label,icon,score:result.metrics[id].score}))
      .filter(x => x.score !== null && x.score < 100)
      .sort((a,b) => a.score-b.score)
      .map(x => ({...x, group:['diet','activity','sleep','nicotine'].includes(x.id) ? '行为' : '健康因素',
        text:messages[x.id](), ref:x.id === 'diet' ? 'appendix' : 'aha'}));
  }

  const api = {references, demos, hallmarks, recommendations};
  if (typeof module !== 'undefined') module.exports = api;
  else root.AgeContent = api;
})(globalThis);


