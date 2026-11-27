(() => {
  'use strict';
  const M = AgeModels;
  const C = AgeContent;
  const main = document.getElementById('main');
  const state = {le:{}, bio:{}, example:null, examples:{}, healthTab:'habits'};
  const routes = {home:'首页',health:'健康评估',pheno:'表型年龄',report:'综合报告',science:'科学依据'};
  const SVG = {
    heart:'<path d="M20.8 8.5c0 4.1-8.8 9-8.8 9s-8.8-4.9-8.8-9A4.5 4.5 0 0 1 12 6.8a4.5 4.5 0 0 1 8.8 1.7Z"/><path d="M5 11h3l1.5-2.5 2.5 5 1.5-2.5H19"/>',
    activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    leaf:'<path d="M20 4C10 4 5 7 5 13a5 5 0 0 0 5 5c6 0 10-5 10-14ZM4 20l10-9"/>',
    moon:'<path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"/>',
    wind:'<path d="M3 8h12a2 2 0 1 0-2-2M3 12h16a2 2 0 1 1-2 2M3 16h8a2 2 0 1 1-2 2"/>',
    scale:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 11a4 4 0 0 1 8 0M12 11l2-2"/>',
    drop:'<path d="M12 3c3 4 6 7.1 6 10.3a6 6 0 1 1-12 0C6 10.1 9 7 12 3Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
    hex:'<path d="m12 3 7.8 4.5v9L12 21l-7.8-4.5v-9L12 3Z"/><path d="M9 12h6m-3-3v6"/>',
    shield:'<path d="m12 3 7 3v5c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z"/><path d="m9 11 2 2 4-4"/>',
    flask:'<path d="M9 3h6m-5 0v7L5 18a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3L14 10V3M8 15h8"/><path d="M11 17h.01M14 18h.01"/>',
    layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    book:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
    chart:'<path d="M4 4v16h16M8 16v-4m4 4V8m4 8V6"/>',
    sliders:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.5" fill="white"/><circle cx="15" cy="17" r="2.5" fill="white"/>',
    check:'<path d="m5 12 4 4 10-10"/>',
    clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'
  };
  const icon = (id, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG[id] || ''}</svg>`;
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fixed = (value, digits = 1) => value === null ? '—' : value.toFixed(digits);
  const signed = value => value === null ? '—' : `${value > 0 ? '+' : ''}${value.toFixed(1)}`;
  const activeDemo = () => C.demos.find(d => d.id === state.example);
  const inputs = key => state.example ? state.examples[state.example][key] : state[key];
  const reference = id => C.references.find(r => r[0] === id);
  const sourceLink = (id, label) => `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${reference(id)[3]}">${label || reference(id)[1]}</a>`;
  const link = (to, label, style = '') => `<a href="#${to}" class="button ${style}">${label}</a>`;
  const badge = (label, style = '') => `<span class="pill ${style}">${label}</span>`;
  const sectionIcon = (name, style = '') => `<span class="tile-icon ${style}">${icon(name)}</span>`;
  const summaryValue = (label, value, unit, caption, sign = '') => `<div class="stat ${sign}"><span>${label}</span><div class="stat-value">${value}<small>${unit}</small></div><p>${caption}</p></div>`;
  const numberField = (id, label, value, {unit='', placeholder='输入数值', min=0, max='', step='any', hint='', warning=''} = {}) =>
    `<div class="field"><label for="${id}">${label}</label><div class="control">` +
    `<input type="number" inputmode="decimal" name="${id}" id="${id}" placeholder="${placeholder}" min="${min}" max="${max}" step="${step}" value="${esc(value)}"${warning ? ' aria-invalid="true"' : ''}${hint || warning ? ` aria-describedby="${id}-hint"` : ''}>${unit}</div>` +
    (hint || warning ? `<small id="${id}-hint" class="${warning ? 'warning' : ''}">${esc(warning || hint)}</small>` : '') + '</div>';
  const options = values => values.map(o => Array.isArray(o) ? o : [o,o]);
  const select = (id, label, selected, values, {inside=false, blank=true, hint=''} = {}) => {
    const html = `<select name="${id}" id="${id}" aria-label="${label}"${hint ? ` aria-describedby="${id}-hint"` : ''}>${blank ? '<option value="">请选择</option>' : ''}${options(values).map(([v,t]) =>
      `<option value="${esc(v)}"${selected === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    return inside ? html : `<div class="field"><label for="${id}">${label}</label><div class="control">${html}</div>${hint ? `<small id="${id}-hint">${hint}</small>` : ''}</div>`;
  };
  const unit = u => `<span class="unit">${u}</span>`;
  const yn = [['no','否'], ['yes','是']];
  const heading = (tag, title, desc, trailing = '') => `<section class="page-heading"><div><div class="eyebrow">${tag}</div><h1>${title}</h1><p>${desc}</p></div>${trailing}</section>`;
  const panelTitle = (iconId, label, detail = '', end = '') => `<div class="panel-title">${sectionIcon(iconId)}<div><h2>${label}</h2>${detail ? `<p>${detail}</p>` : ''}</div>${end}</div>`;
  const demoBanner = () => activeDemo() ? `<div class="notice demo-notice">${icon('layers')}<div><strong>案例 ${activeDemo().id} · ${activeDemo().title}</strong><span>合成数据，仅用于软件验证和教学。</span></div><a href="#demos" class="text-link">切换示例</a><button type="button" data-personal class="button small secondary">回到个人数据</button></div>` : '';
  const scope = () => `<div class="notice scope">${icon('shield')}<div><strong>当前标签页本地计算</strong><span>刷新或关闭页面后输入会清除。结果用于课程学习和健康教育。</span></div></div>`;

  function radar(metrics, id, compact = false) {
    const items = M.dimensions.map(([key, ,label]) => ({label,score:metrics[key]?.score ?? null}));
    const c = [180,145], r = 103;
    const point = (i, value) => {
      const angle = i * Math.PI / 4 - Math.PI / 2;
      return [c[0]+Math.cos(angle)*r*value/100, c[1]+Math.sin(angle)*r*value/100];
    };
    const path = points => points.map(x => x.map(v => v.toFixed(1)).join(',')).join(' ');
    const known = items.filter(item => item.score !== null).length;
    return `<svg class="radar ${compact ? 'compact' : ''}" viewBox="0 0 360 294" role="img" aria-labelledby="${id}-chart-title"><title id="${id}-chart-title">${items.map(x => `${x.label} ${x.score ?? '待补充'}`).join('，')}</title>
      ${[25,50,75,100].map(s => `<polygon class="ring" points="${path(items.map((_,i)=>point(i,s)))}"/>`).join('')}
      ${items.map((x,i) => {const [px,py]=point(i,100), [tx,ty]=point(i,124); return `<line class="spoke" x1="180" y1="145" x2="${px}" y2="${py}"/><text x="${tx}" y="${ty+4}" text-anchor="middle" class="${x.score===null?'muted-axis':''}">${x.label}</text>`;}).join('')}
      ${known === 8 ? `<polygon class="radar-shape" points="${path(items.map((x,i)=>point(i,x.score)))}"/>` : items.map((x,i) => {
        const next = (i+1)%8;
        if (x.score===null || items[next].score===null) return '';
        const p1=point(i,x.score), p2=point(next,items[next].score);
        return `<line class="radar-segment" x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}"/>`;
      }).join('')}
      ${items.map((x,i) => {if(x.score===null)return '';const [dx,dy]=point(i,x.score);return `<circle class="radar-dot" cx="${dx}" cy="${dy}" r="3.6"><title>${x.label} ${x.score} 分</title></circle>`;}).join('')}
    </svg>`;
  }

  function home() {
    const demo = C.demos[1];
    const le = M.le8(demo.le);
    const bio = M.phenoAge(demo.bio);
    return `<section class="hero"><div class="shell hero-inner">
      <div class="hero-copy"><div class="eyebrow hero-kicker"><span></span> EVIDENCE-BASED HEALTHY AGING</div><h1>用循证方法<br><em>读懂健康衰老</em></h1>
      <p>从八项心血管健康指标与九项临床生物标志物出发，了解生活方式、体检数据，以及同龄人之间的健康差异。</p>
      <div class="hero-actions">${link('health','开始健康评估','primary')}${link('pheno','计算表型年龄','secondary')}${link('demos','体验示例','ghost')}</div>
      <div class="hero-note">${icon('shield',18)} 本地计算 · 无需账号 · 适用于 20 岁及以上成人</div></div>
      <article class="hero-preview" aria-label="合成案例 B 报告预览"><div class="preview-head"><div>${sectionIcon('chart')}<div><strong>健康画像预览</strong><span>合成案例 B · 55 岁</span></div></div>${badge('示例报告','mint')}</div>
        <div class="preview-charts"><div class="preview-radar">${radar(le.metrics,'home',true)}</div><div class="preview-values">
          ${summaryValue('LE8 总分',fixed(le.total),' / 100','八项指标等权平均')}${summaryValue('表型年龄',fixed(bio.pheno),' 岁','BioAge 临床模型')}
        </div></div><div class="preview-foot"><span><i></i> LE8 维度分</span><a href="#report" data-demo="B" class="text-link">查看完整示例</a></div>
      </article>
    </div></section>
    <section class="shell home-section"><div class="section-heading"><div class="eyebrow">两种评估方法</div><h2>从日常习惯到临床指标</h2></div>
    <div class="method-grid"><article class="card method">${sectionIcon('heart')}<div><h3>心血管健康评估</h3><span class="english">Life’s Essential 8</span><p>按 AHA 成人标准为饮食、运动、睡眠等八项维度评分。没有体检数据时也可先查看已完成的维度。</p>${link('health','填写健康评估','secondary small')}</div></article>
    <article class="card method">${sectionIcon('flask','blue')}<div><h3>临床表型年龄</h3><span class="english">Clinical PhenoAge</span><p>结合实际年龄和九项检验指标，估计与群体模型中相近健康风险相对应的年龄。</p>${link('pheno','填写体检指标','secondary small')}</div></article></div></section>
    <section class="shell home-section demo-section" id="demo-section"><div class="section-heading"><div class="eyebrow">案例体验</div><h2>同样 55 岁，三种健康画像</h2><p>合成数据仅用于教学和软件功能验证。</p></div>
    <div class="demo-grid">${C.demos.map(d=>`<article class="card case-card">${sectionIcon(d.icon,d.id==='C'?'blue':'')}${badge('案例 '+d.id)}<h3>${d.title}</h3><p>${d.caption}</p><a class="button secondary small" href="#report" data-demo="${d.id}">载入案例 ${d.id}</a></article>`).join('')}</div></section>
    <section class="shell home-section"><div class="science-callout">${sectionIcon('book')}<div><h2>怎样理解健康衰老？</h2><p>健康衰老关注功能与生活质量。LE8 和 PhenoAge 分别从行为和健康因素、临床生物标志物提供观察角度。</p></div>${link('science','阅读科学依据','secondary')}</div></section>`;
  }

  const habits = [
    ['activity','身体活动','分别填写两种强度的实际分钟数。AHA 成人规则将高强度时间按 2 倍计入。', 'activity'],
    ['sleep','睡眠健康','填写平均每晚睡眠时长。', 'moon'],
    ['nicotine','尼古丁暴露','分别考虑可燃烟草、吸入式产品与家中室内烟雾。', 'wind'],
    ['diet','饮食质量','填写平时的摄入量。没有摄入请填 0。', 'leaf']
  ];
  const factors = [
    ['bmi','体质指数','依据身高、体重及适用人群规则计算。', 'scale'],
    ['lipids','非 HDL 胆固醇','可输入检验值，或用总胆固醇减去 HDL 胆固醇。', 'drop'],
    ['glucose','血糖','无糖尿病病史可选空腹血糖或 HbA1c。已确诊时使用 HbA1c。', 'hex'],
    ['bp','血压','填写同一组规范测量的收缩压和舒张压。', 'heart']
  ];
  const metricCard = ([id,title,desc,ico], body, result) => `<section class="card form-card" id="metric-${id}">
    ${panelTitle(ico,title,desc,`<span class="metric-live pill ${result.score===null?'':'mint'}" data-live="${id}">${result.score===null?'待填写':result.score+' 分'}</span>`)}
    <div class="fields">${body}</div></section>`;
  const healthFields = {
    activity:d=>numberField('activity','中等强度活动',d.activity,{unit:unit('分钟/周'),max:10080,step:1,placeholder:'例 150',hint:'例如快走，每分钟计 1。单次活动只填一栏。'}) +
      numberField('vigorousActivity','高强度活动',d.vigorousActivity,{unit:unit('分钟/周'),max:10080,step:1,placeholder:'例 75',hint:'例如跑步，每分钟计 2。只填一栏时，另一栏按 0 计。'}),
    sleep:d=>numberField('sleep','平均睡眠时长',d.sleep,{unit:unit('小时/晚'),max:24,placeholder:'例 7.5'}) +
      select('sleepAdjust','睡眠呼吸暂停的专业调整',d.sleepAdjust,yn,{hint:'仅当专业人员已明确建议时选“是”，量表可扣 20 分。'}),
    nicotine:d=>select('smoking','可燃烟草使用状态',d.smoking,[['never','从未使用'],['former5','已戒满 5 年'],['former1','已戒 1 至不足 5 年'],['former0','已戒不足 1 年'],['current','目前使用']]) +
      select('nds','目前使用吸入式尼古丁产品',d.nds,yn,{hint:'包含含尼古丁的电子烟等。'}) +
      select('secondhand','家中有人在室内吸烟',d.secondhand,yn,{hint:'AHA 以同住者造成的室内二手烟暴露计分。'}),
    diet:d=>`<div class="wide fields-note"><a class="text-link" href="${reference('appendix')[3]}" target="_blank" rel="noopener noreferrer">AHA MEPA 问卷依据</a><span>共 16 项，单位以每题所示为准。</span></div>` +
      M.mepa.map(([key,label,u,, , hint])=>numberField(key,label,d[key],{unit:unit(u),max:1000,hint,placeholder:'例 0'})).join('') +
      select('alcoholSex','饮酒题的 MEPA 口径',d.alcoholSex,[['male','男性口径'],['female','女性口径']],{hint:'只有饮酒量大于 0 时需要选择。保持不饮酒无需改变。'}),
    bmi:d=>numberField('height','身高',d.height,{unit:unit('cm'),min:50,max:280,placeholder:'例 170'}) +
      numberField('weight','体重',d.weight,{unit:unit('kg'),min:10,max:600,placeholder:'例 65'}) +
      select('bmiRule','BMI 评分口径',d.bmiRule,[['asian','亚洲 / 太平洋祖源'],['general','通用成人口径']]) +
      numberField('bmiClinical','专业人员给出的 BMI 分数（可选）',d.bmiClinical,{max:100,hint:'BMI ＜18.5 需专业评分。BMI 25–＜30 且体脂较低、肌肉量较高者，可按专业意见录入 100。'}),
    lipids:d=>select('lipidMode','输入方式',d.lipidMode ?? 'direct',[['direct','直接输入非 HDL'],['subtract','用总胆固醇与 HDL 计算']],{blank:false}) +
      select('lipidUnit','报告单位',d.lipidUnit ?? 'mmol',[['mmol','mmol/L'],['mg','mg/dL']],{blank:false}) +
      (d.lipidMode === 'subtract' ? numberField('totalChol','总胆固醇',d.totalChol,{placeholder:'输入总胆固醇'}) + numberField('hdl','HDL 胆固醇',d.hdl,{placeholder:'输入 HDL'}) :
        numberField('nonHDL','非 HDL 胆固醇',d.nonHDL,{placeholder:'输入非 HDL'})) +
      select('lipidRx','是否为降脂药物治疗下的读数',d.lipidRx,yn),
    glucose:d=>select('diabetes','糖尿病病史',d.diabetes,[['none','无已知糖尿病'],['diagnosed','已由专业人员确诊']]) +
      select('glucoseType','检测类型',d.glucoseType,[['fbgMmol','空腹血糖 · mmol/L'],['fbgMg','空腹血糖 · mg/dL'],['a1c','HbA1c · %']]) +
      numberField('leGlucose','检测结果',d.leGlucose,{unit:unit(d.glucoseType==='a1c'?'%':d.glucoseType==='fbgMg'?'mg/dL':'mmol/L')}) +
      select('glucoseAdjust','降糖药预防的专业调整（可选）',d.glucoseAdjust,yn,{hint:'已知糖尿病前期、使用二甲双胍预防且本次结果在正常档时，仅按专业人员意见选择“是”。'}),
    bp:d=>numberField('sbp','收缩压',d.sbp,{min:30,max:350,unit:unit('mmHg'),placeholder:'例 118'}) +
      numberField('dbp','舒张压',d.dbp,{min:10,max:250,unit:unit('mmHg'),placeholder:'例 76'}) +
      select('bpRx','是否为降压药物治疗下的读数',d.bpRx,yn)
  };

  function healthProgress(result) {
    return `<div class="progress-line"><strong>完成进度</strong><span>${result.complete} / 8</span></div><progress max="8" value="${result.complete}" aria-label="LE8 完成进度"></progress>
      <ul class="checklist">${M.dimensions.map(([id,label])=>`<li><span class="${result.metrics[id].score===null?'':'is-done'}">${icon(result.metrics[id].score===null?'clock':'check',16)} ${label}</span><span>${result.metrics[id].score ?? '—'}</span></li>`).join('')}</ul>
      <p class="subtle">${result.total===null?'八项均完成时生成 LE8 总分。你也可以直接查看部分报告。':`完整 LE8 得分为 ${fixed(result.total)} / 100。`}</p>`;
  }

  function health() {
    const d = inputs('le'), result = M.le8(d);
    const current = state.healthTab;
    return `<div class="shell page">${heading('LIFE’S ESSENTIAL 8','健康评估','按美国心脏协会 2022 成人个体标准评估八项指标。可以先完成手头有数据的项目。',link('report','查看综合报告','secondary'))}${demoBanner()}
      <div class="page-grid"><div>
        <div class="segmented" aria-label="评估分组">${[['habits','健康行为',habits],['factors','健康因素',factors]].map(([key,label,group])=>
          `<button type="button" data-tab="${key}" aria-pressed="${current===key}">${label}<span data-tab-count="${key}">${group.filter(([id])=>result.metrics[id].score!==null).length}/4</span></button>`).join('')}</div>
        <form id="health-form" novalidate>${(current==='habits'?habits:factors).map(group=>metricCard(group,healthFields[group[0]](d),result.metrics[group[0]])).join('')}
          <div class="form-actions"><button type="button" class="button secondary" data-tab="${current==='habits'?'factors':'habits'}">${current==='habits'?'填写健康因素':'返回健康行为'}</button><button type="submit" class="button primary">查看评估报告</button></div>
        </form>
      </div><aside class="rail"><div class="card aside-card" id="health-progress">${healthProgress(result)}</div>${scope()}</aside></div></div>`;
  }

  const extremeEstimate = r => r.pheno < 0 || r.pheno > 120;
  const extremeNote = '估计值超出常用年龄范围，请核对报告数值与单位。';

  function phenoPreview(result) {
    return result.pheno !== null ? `<div class="pheno-result" id="pheno-result" aria-live="polite"><div class="eyebrow">计算结果</div>
      ${summaryValue('表型年龄',fixed(result.pheno),' 岁','BioAge phenoage0')}
      ${ageBars(result)}
      <div class="delta-inline">表型年龄差 <strong>${signed(result.delta)} 岁</strong></div>
      <p class="subtle">年龄差为表型年龄减去实际年龄。Liu 等使用的 PhenoAgeAccel 是基于参考样本的回归残差。</p>
      ${result.age > 84 ? '<p class="subtle">该年龄超出 BioAge 训练筛选区间，属于模型外推。</p>' : ''}
      ${extremeEstimate(result) ? '<p class="subtle">'+extremeNote+'</p>' : ''}</div>`
      : `<div class="pheno-result" id="pheno-result"><div class="eyebrow">计算结果</div><div class="pending-result">${sectionIcon('flask','blue')}<h3>等待完整检验数据</h3><p>实际年龄和九项临床指标齐全后，即可计算。</p></div></div>`;
  }

  function pheno(showErrors = false) {
    const d = inputs('bio'), result = M.phenoAge(d);
    const body = M.bioFields.map(([id,label,short,units,,, ,eg])=>{
      const control = units.length>1 ? select(id+'Unit',label+'单位',d[id+'Unit'] ?? units[0],units,{inside:true,blank:false}) : unit(units[0]);
      const hint = {age:'BioAge 训练数据筛选年龄为 20–84 岁。',glu:'请填空腹血糖。Liu 验证样本要求采血前至少空腹 8 小时。',crp:'只接受明确数值。若报告仅写低于检出限，请核对原始报告。',rdw:'填写百分比 RDW-CV。',lym:'填写淋巴细胞比例。'}[id] || '';
      return numberField(id,`${label} <span class="abbr">${short}</span>`,d[id],{unit:control,placeholder:eg,hint,
        warning:showErrors ? result.errors[id] || (result.missing.includes(id) ? '请填写此项。':''):''});
    }).join('');
    return `<div class="shell page">${heading('CLINICAL PHENOAGE','计算表型年龄','用实际年龄及九项体检指标估计临床表型年龄。各字段按报告原单位填写。',link('report','查看综合报告','secondary'))}${demoBanner()}
      <div class="page-grid"><div><form id="pheno-form" novalidate class="card form-card">
      ${panelTitle('flask','体检数据','先选择报告单位再填写。切换单位会清空该项原读数。')}
      <div class="fields">${body}</div>
      ${showErrors && result.pheno===null ? '<p class="form-alert" role="alert">数据缺失或存在需要核对的输入。请查看各字段提示。</p>':''}
      <div class="form-actions"><button class="button primary" type="submit">计算表型年龄</button>${link('science','了解公式','ghost')}</div>
      </form></div><aside class="rail"><div class="card aside-card">${phenoPreview(result)}</div>${scope()}</aside></div></div>`;
  }

  function ageBars(result) {
    const min = Math.min(0,result.pheno), max = Math.ceil(Math.max(result.age,result.pheno,40)/10)*10;
    const position = n=> 100*(n-min)/(max-min);
    return `<div class="age-bars" role="img" aria-label="实际年龄 ${fixed(result.age)} 岁，表型年龄 ${fixed(result.pheno)} 岁，共用 ${min.toFixed(1)} 到 ${max} 岁坐标">
      ${[['实际年龄',result.age,'actual'],['表型年龄',result.pheno,'estimated']].map(([label,n,k])=>
        `<div class="age-row"><div><span>${label}</span><strong>${fixed(n)} 岁</strong></div><div class="age-track"><i style="left:${Math.min(position(0),position(n))}%;width:${Math.abs(position(n)-position(0))}%;" class="${k}"></i>${min<0?`<b style="left:${position(0)}%"></b>`:''}</div></div>`).join('')}
      <div class="age-axis"><span>${min===0?'0':fixed(min)}</span><span>${max} 岁</span></div></div>`;
  }

  function suggestions(items, title, label) {
    return `<div class="suggestion-list"><h3>${title}</h3>${items.length ? items.map((r,i)=>`<article class="suggestion"><div class="rank">${i+1}</div><div><strong>${r.label} <span class="score-tag">${r.score} 分</span></strong><p>${r.text}</p>${sourceLink(r.ref,label)}</div></article>`).join('') :
      '<p class="subtle">已评分项目没有低于满分的维度，或此组尚无可用数据。</p>'}</div>`;
  }

  function simulation(d, result) {
    if (!result.complete) return `<div class="notice">${icon('sliders')}<div><strong>先填写至少一个 LE8 维度</strong><span>有基线后即可观察模拟评分。</span></div></div>`;
    const a = Math.min(10080, Number(d.activity) || 0);
    const s = d.sleep !== '' && Number.isFinite(Number(d.sleep)) ? Math.min(24,Number(d.sleep)) : 7;
    const vigorous = Number(d.vigorousActivity);
    const validVigorous = Number.isInteger(vigorous) && vigorous >= 0 && vigorous <= 10080;
    const activityMax = Math.min(Math.max(300,Math.ceil(a)), 10080 - (validVigorous ? vigorous : 0));
    return `<div class="sim-layout"><div class="sim-controls">
      <div><label for="sim-activity">每周中等强度活动 <output id="out-activity">${a} 分钟</output></label><input id="sim-activity" type="range" min="0" max="${activityMax}" step="1" value="${a}"><div class="range-labels"><span>0 分钟</span><span>${activityMax} 分钟</span></div></div>
      <div><label for="sim-sleep">每晚睡眠 <output id="out-sleep">${s} 小时</output></label><input id="sim-sleep" type="range" min="0" max="24" step=".1" value="${s}"><div class="range-labels"><span>0 小时</span><span>24 小时</span></div></div>
      <button class="button small secondary" type="button" id="sim-reset" data-activity="${a}" data-sleep="${s}">重置模拟</button>
      </div><div id="sim-result" class="sim-result" aria-live="polite"></div></div>`;
  }

  function report() {
    const d = inputs('le'), le = M.le8(d), bio = M.phenoAge(inputs('bio'));
    const items = C.recommendations(d,le);
    return `<div class="shell page report">${heading('HEALTH DASHBOARD','综合健康报告','在同一份报告中查看 LE8 和表型年龄。两项评估各自使用独立输入和计算规则。',`<div class="heading-links">${link('health','编辑健康评估','secondary')}${link('pheno','编辑体检数据','secondary')}</div>`)}${demoBanner()}
      <div class="kpi-grid">${summaryValue('LE8 总分',fixed(le.total),' / 100',le.total===null?'完整总分待生成':'AHA 2022 成人个体评分')}
      ${summaryValue('评估完成度',le.complete,' / 8',le.complete===8?'所有维度已完成':'可查看已完成维度')}
      ${summaryValue('临床表型年龄',fixed(bio.pheno),' 岁',bio.pheno===null?'需要年龄及九项体检指标':'BioAge 固定原始临床版本')}
      ${summaryValue('表型年龄差',signed(bio.delta),' 岁',bio.delta===null?'等待表型年龄计算':'表型年龄减去实际年龄')}</div>
      <div class="report-grid">
        <section class="card chart-card">${panelTitle('chart','八维健康画像','每条轴的评分范围为 0–100。')}${radar(le.metrics,'report')}
        <div class="chart-foot"><span><i></i> 已评分</span><span>${le.missing.length?'缺失维度留空':'八项均已评分'}</span></div></section>
        <section class="card chart-card">${panelTitle('flask','年龄对比','实际年龄与模型估计年龄共用坐标。')}
        ${bio.pheno===null?'<div class="pending-result"><h3>尚无年龄对比</h3><p>完整填写表型年龄数据后查看。</p>'+link('pheno','填写体检数据','secondary small')+'</div>':ageBars(bio)+`<div class="notice age-notice">${icon('book')}<div>年龄差是两数相减。Liu 等采用的年龄加速是群体回归残差，Zhang 等在其研究中用相同术语指两者差值。单次检验、急性炎症与人群差异都会影响解释。${bio.age>84?' 当前年龄超出 BioAge 训练筛选区间。':''}${extremeEstimate(bio)?' '+extremeNote:''}</div></div>`}</section>
      </div>
      <section class="card chart-card table-card">${panelTitle('layers','维度得分与依据','按 AHA 成人个体阈值核算。')}${le.missing.length ? `<p class="missing-note">待补充 ${le.missing.map(key=>M.dimensions.find(d=>d[0]===key)[1]).join('、')}</p>`:''}
        <div class="table-wrap"><table><thead><tr><th>维度</th><th>得分</th><th>本次计分依据</th></tr></thead><tbody>${M.dimensions.map(([id,label,,ico])=>`<tr><th scope="row">${icon(ico,17)} ${label}</th><td>${le.metrics[id].score===null?'待补充':`${le.metrics[id].score} / 100`}</td><td>${esc(le.metrics[id].basis)}</td></tr>`).join('')}</tbody></table></div>
        <div class="table-foot">${sourceLink('aha','AHA 2022 表 1')}${sourceLink('appendix','成人 MEPA 附录')}</div></section>
      <section class="card chart-card" id="what-if">${panelTitle('sliders','What-if 评分模拟','调整中等强度活动和睡眠，高强度时长沿用基线。模拟仅反映 LE8 分档规则，无法预测个人健康结局。')}${simulation(d,le)}</section>
      <section class="card chart-card">${panelTitle('leaf','改善优先级','各组按得分从低到高排列，供健康教育使用。临床紧急程度需另行判断。')}${suggestions(items.filter(x=>x.group==='行为'),'健康行为','评分与健康行为依据')}${suggestions(items.filter(x=>x.group!=='行为'),'健康因素','评分与健康因素依据')}</section>
      <section class="card chart-card">${panelTitle('book','相关文献')}${refs(['aha','appendix','levine','bioage','liu','correction','association','chen'])}</section>
    </div>`;
  }

  function refs(ids) {
    const rows = ids ? ids.map(reference) : C.references;
    return `<ul class="references">${rows.map(([id,who,title])=>`<li><div><span>${who}</span><strong>${title}</strong></div>${sourceLink(id,'打开原文')}</li>`).join('')}</ul>`;
  }

  function science() {
    const scienceBlocks = [
      ['heart','八项指标如何形成 LE8？','美国心脏协会 2022 成人个体规则将四项行为和四项健康因素分别换算成 0–100 分。八项全部得到有效分数时取等权平均。饮食采用 16 项 MEPA，中国常见单位先换算到评分阈值所用的单位。','aha'],
      ['flask','PhenoAge 怎样把化验值换成年龄？','年龄和九项化验值先进入线性预测量，再通过 Gompertz 模型对应到 120 个月风险水平，最后用只含实际年龄的参照模型把这一风险水平映射回年龄。AgeWise 采用 BioAge 固定 phenoage0 及其 CRP 转换，在对数域计算。','bioage'],
      ['layers','两个模型有什么研究关联？','两项 NHANES 横断面研究均报告较高 LE8 与较低的衰老指标相关。Zhang 等用 HEI-2015 计算饮食分，Chen 等用 DASH 式饮食评分，均用于人群分析。两篇论文的年龄加速口径也需看各自的方法。指标重叠和混杂等因素限制因果解释。','association'],
      ['shield','适用范围与限制','工具面向 20 岁及以上成年人，用于科学教育。MEPA 源于美国饮食筛查，食物份量和饮食文化会影响解读。PhenoAge 用美国人群建模，检验方法、急性炎症、采样条件和人群差异都会影响解读。涉及诊断、治疗或检验值异常时，由专业人员结合完整背景判断。','liu']
    ];
    return `<div class="shell page science">${heading('RESEARCH & METHODS','科学依据','从衰老机制到人群研究，了解 AgeWise 采用的模型与适用边界。')}
      <section class="card chart-card">${panelTitle('book','衰老的十二大生物学标志','López-Otín 等在 2023 年综述中提出的相互联系的生物学过程。')}
      <div class="hallmark-grid">${C.hallmarks.map(([title,body])=>`<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>${sourceLink('hallmarks','阅读 Cell 综述')}</section>
      <div class="method-grid">${scienceBlocks.map(([i,t,b,r])=>`<section class="card method">${sectionIcon(i)}<div><h2>${t}</h2><p>${b}</p>${sourceLink(r,'阅读研究依据')}${r==='association'?' · '+sourceLink('chen','Chen 等研究'):''}</div></section>`).join('')}</div>
      <section class="card chart-card">${panelTitle('book','参考文献')}${refs()}</section></div>`;
  }

  function refreshHealth() {
    const result = M.le8(inputs('le'));
    document.getElementById('health-progress').innerHTML = healthProgress(result);
    for (const node of main.querySelectorAll('[data-live]')) {
      const score = result.metrics[node.dataset.live].score;
      node.textContent = score===null ? '待填写' : score+' 分';
      node.classList.toggle('mint',score!==null);
      node.title = result.metrics[node.dataset.live].basis;
    }
    for (const node of main.querySelectorAll('[data-tab-count]')) {
      const group = node.dataset.tabCount==='habits'?habits:factors;
      node.textContent = group.filter(([id])=>result.metrics[id].score!==null).length+'/4';
    }
  }

  function updateSimulation() {
    const activity=document.getElementById('sim-activity'), sleep=document.getElementById('sim-sleep');
    if (!activity || !sleep) return;
    document.getElementById('out-activity').textContent = activity.value+' 分钟';
    document.getElementById('out-sleep').textContent = sleep.value+' 小时';
    const {baseline,after,delta} = M.simulate(inputs('le'),{activity:activity.value,sleep:sleep.value});
    document.getElementById('sim-result').innerHTML = `<span>模拟后完整 LE8</span><strong>${fixed(after.total)}<small> / 100</small></strong>
      <p>${delta===null?'完整总分或基线未齐全，差值暂不可用。':`基线 ${fixed(baseline.total)}，变化 ${signed(delta)} 分。`}</p>
      <div class="sim-metrics"><span>运动 <b>${baseline.metrics.activity.score ?? '—'} → ${after.metrics.activity.score ?? '—'} 分</b></span><span>睡眠 <b>${baseline.metrics.sleep.score ?? '—'} → ${after.metrics.sleep.score} 分</b></span></div>`;
  }

  const getRoute = () => location.hash.slice(1) || 'home';
  function render({keepScroll=false,showErrors=false,focus=false}={}) {
    let route = getRoute();
    const demos = route==='demos';
    if (demos || !Object.hasOwn(routes,route)) route='home';
    const pages = {home,health,pheno,report,science};
    main.innerHTML = route==='pheno' ? pheno(showErrors) : pages[route]();
    document.title = `${routes[route]} · AgeWise`;
    for (const a of document.querySelectorAll('.nav a')) {
      if (a.getAttribute('href')==='#'+route) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    if (route==='health') refreshHealth();
    if (route==='report') updateSimulation();
    if (demos) document.getElementById('demo-section').scrollIntoView();
    else if (!keepScroll) window.scrollTo(0,0);
    if (focus) main.focus({preventScroll:true});
  }

  document.getElementById('local-status').innerHTML = icon('shield',17)+'本地计算';
  window.addEventListener('hashchange',()=>{ if(getRoute()!=='main') render({focus:true}); });
  main.addEventListener('click',e=>{
    const control=e.target.closest('[data-demo],[data-tab],[data-personal],#sim-reset');
    if(!control) return;
    e.preventDefault();
    if (control.dataset.demo) {
      const demo=C.demos.find(x=>x.id===control.dataset.demo);
      state.example=demo.id;
      state.examples[demo.id]={le:{...demo.le},bio:{...demo.bio}};
      if(getRoute()==='report') render({focus:true});
      else location.hash='report';
    } else if (control.dataset.tab) {
      const inTabs=control.closest('.segmented');
      state.healthTab=control.dataset.tab;
      render({keepScroll:!!inTabs});
      main.querySelector(`[data-tab="${state.healthTab}"]`).focus({preventScroll:!!inTabs});
    } else if (control.hasAttribute('data-personal')) {
      state.example=null;
      render({keepScroll:true,focus:true});
    } else {
      document.getElementById('sim-activity').value=control.dataset.activity;
      document.getElementById('sim-sleep').value=control.dataset.sleep;
      updateSimulation();
    }
  });
  main.addEventListener('input',e=>{
    const form=e.target.form;
    if(e.target.id.startsWith('sim-')){
      updateSimulation();
      return;
    }
    if (form?.id==='health-form') {
      const d=inputs('le');
      d[e.target.name]=e.target.validity.badInput ? 'NaN':e.target.value;
      if(e.target.name==='lipidUnit') { delete d.nonHDL; delete d.totalChol; delete d.hdl; }
      if(e.target.name==='glucoseType') delete d.leGlucose;
      if(e.target.name==='diabetes' && d.diabetes==='diagnosed' && d.glucoseType!=='a1c') {
        d.glucoseType='a1c';
        delete d.leGlucose;
      }
      if(['lipidUnit','lipidMode','glucoseType','diabetes'].includes(e.target.name)) {
        render({keepScroll:true});
        document.getElementById(e.target.id)?.focus({preventScroll:true});
      } else refreshHealth();
    } else if(form?.id==='pheno-form') {
      const bio = inputs('bio');
      const field = e.target.name;
      bio[field] = e.target.validity.badInput ? 'NaN' : e.target.value;
      if (field.endsWith('Unit')) {
        const reading = field.slice(0, -4);
        delete bio[reading];
        document.getElementById(reading).value = '';
      }
      const panel=document.getElementById('pheno-result');
      if(panel.querySelector('.stat')) panel.outerHTML=phenoPreview({pheno:null});
    }
  });
  main.addEventListener('submit',e=>{
    e.preventDefault();
    if(e.target.id==='health-form') location.hash='report';
    if(e.target.id==='pheno-form') {
      render({keepScroll:true,showErrors:true});
      main.querySelector('[aria-invalid="true"]')?.focus();
      if(!main.querySelector('[aria-invalid="true"]') && matchMedia('(max-width: 780px)').matches) document.getElementById('pheno-result').scrollIntoView();
    }
  });

  render();
})();



