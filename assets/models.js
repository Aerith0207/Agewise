(function (root) {
  'use strict';

  const GLU = 0.0555;
  const CHOL = 38.67;
  const dimensions = [
    ['diet', '饮食质量', '饮食', 'leaf'], ['activity', '身体活动', '运动', 'activity'],
    ['sleep', '睡眠健康', '睡眠', 'moon'], ['nicotine', '尼古丁暴露', '尼古丁', 'wind'],
    ['bmi', '体质指数', 'BMI', 'scale'], ['lipids', '非 HDL 胆固醇', '血脂', 'drop'],
    ['glucose', '血糖', '血糖', 'hex'], ['bp', '血压', '血压', 'heart']
  ];

  // AHA supplemental Appendix 1, adult 16-item MEPA.
  const mepa = [
    ['olive', '橄榄油', '份/日', '≥', 2, '含烹饪及外食，约 1 汤匙为一份'],
    ['greens', '绿叶蔬菜', '份/周', '≥', 7, '如小白菜、菠菜'],
    ['veg', '其他蔬菜', '份/日', '≥', 2, '如西兰花、胡萝卜'],
    ['berries', '浆果', '份/周', '≥', 2, '如草莓、蓝莓'],
    ['fruit', '其他水果', '份/日', '≥', 1, '如苹果、柑橘'],
    ['meat', '红肉或加工肉', '份/周', '≤', 3, '如猪牛羊肉、培根、香肠'],
    ['fish', '鱼及海鲜', '份/周', '≥', 1, '含贝类'],
    ['chicken', '鸡肉', '份/周', '≤', 5, '按平时食用频率估算'],
    ['cheese', '全脂奶酪', '份/周', '≤', 4, '含常规奶酪及奶油奶酪'],
    ['butter', '黄油或奶油', '份/周', '≤', 5, '含烹饪用量'],
    ['beans', '豆类', '份/周', '≥', 3, '如鹰嘴豆、扁豆、红腰豆'],
    ['grains', '全谷物', '份/日', '≥', 3, '如糙米、燕麦、全麦'],
    ['sweets', '市售糖果及甜点', '份/周', '≤', 4, '含饼干及蛋糕'],
    ['nuts', '坚果', '份/周', '≥', 4, '如核桃、杏仁'],
    ['fast', '快餐店餐食', '餐/周', '≤', 1, '含外卖'],
    ['alcohol', '酒精饮品', '份/周', '', null, '一份约为啤酒 355 mL、葡萄酒 148 mL 或烈酒 30 mL']
  ];

  // Bounds are permissive input checks, not clinical reference ranges.
  const bioFields = [
    ['age', '实际年龄', 'Age', ['岁'], [1], 20, 120, '例 55'],
    ['alb', '白蛋白', 'ALB', ['g/L', 'g/dL'], [1, 10], 1, 100, '例 44'],
    ['crea', '肌酐', 'CREA', ['μmol/L', 'mg/dL'], [1, 88.4017], 1, 3000, '例 77'],
    ['glu', '空腹血糖', 'GLU', ['mmol/L', 'mg/dL'], [1, GLU], 0.1, 100, '例 5.2'],
    ['crp', 'C 反应蛋白', 'CRP', ['mg/L', 'mg/dL'], [0.1, 1], 0, 100, '例 1.8'],
    ['lym', '淋巴细胞百分比', 'LYM%', ['%'], [1], 0, 100, '例 30'],
    ['mcv', '平均红细胞体积', 'MCV', ['fL'], [1], 20, 200, '例 90'],
    ['rdw', '红细胞分布宽度', 'RDW-CV', ['%'], [1], 1, 50, '例 13.2'],
    ['alp', '碱性磷酸酶', 'ALP', ['U/L', 'μkat/L'], [1, 60], 1, 5000, '例 75'],
    ['wbc', '白细胞计数', 'WBC', ['×10⁹/L', '×10³/μL', '个/μL'], [1, 1, 0.001], 0.01, 500, '例 6.2']
  ];

  function numeric(value, min, max) {
    if (value == null || (typeof value === 'string' && value.trim() === '')) return null;
    if (!['number', 'string'].includes(typeof value)) return NaN;
    if (typeof value === 'string' && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) return NaN;
    const n = Number(value);
    return Number.isFinite(n) && n >= min && n <= max ? n : NaN;
  }

  const atLeast = (x, tiers, fallback) => tiers.find(([limit]) => x >= limit)?.[1] ?? fallback;
  const nearThreshold = x => Math.round(x * 1e9) / 1e9;
  const choice = (value, allowed) => value == null || value === '' ? null : allowed.includes(value) ? value : NaN;
  const deduct = (score, yes) => Math.max(0, score - (yes ? 20 : 0));
  const available = (score, basis, extra = {}) => ({score, basis, ...extra});
  const pending = basis => available(null, basis);
  const ready = (...values) => values.every(x => x !== null && !Number.isNaN(x));
  const need = (values, missing) => pending(values.some(Number.isNaN) ? '存在无效输入，请检查相关数值或选项。' : missing);

  function dietScore(d) {
    const values = mepa.map(([id]) => numeric(d[id], 0, 1000));
    if (!ready(...values)) return need(values, '需要完成全部 16 项 MEPA 问卷。');
    const alcohol = values.at(-1);
    const sex = choice(d.alcoholSex, ['male', 'female']);
    if (alcohol > 0 && !ready(sex)) return need([sex], '请为饮酒题选择 MEPA 计分口径。');
    const met = mepa.slice(0, -1).map(([id, , , op, threshold], i) => op === '≥' ? values[i] >= threshold : values[i] <= threshold);
    met.push(alcohol > 0 && alcohol <= (sex === 'male' ? 14 : 7));
    const raw = met.filter(Boolean).length;
    return available(atLeast(raw, [[15,100],[12,80],[8,50],[4,25]], 0), `成人 MEPA ${raw}/16 项符合计分条件。`, {raw, unmet: mepa.filter((_, i) => !met[i]).map(item => item[0])});
  }

  function activityScore(d) {
    const moderate = numeric(d.activity, 0, 10080);
    const vigorous = numeric(d.vigorousActivity, 0, 10080);
    if (Number.isNaN(moderate) || Number.isNaN(vigorous)) return pending('存在无效输入，请检查活动时间。');
    if (moderate === null && vigorous === null) return pending('需要每周中等或高强度活动分钟数。');
    const m = moderate ?? 0, v = vigorous ?? 0;
    if (!Number.isInteger(m) || !Number.isInteger(v)) return pending('请以整分钟填写身体活动。');
    if (m + v > 10080) return pending('两类活动的实际分钟总数不可超过一周的总分钟数。');
    const equivalent = m + 2 * v;
    const score = atLeast(equivalent, [[150,100],[120,90],[90,80],[60,60],[30,40],[1,20]], 0);
    return available(score, `中等 ${m} 分钟＋高强度 ${v} 分钟 × 2＝每周 ${equivalent} 分钟中等强度当量。`, {equivalent});
  }

  function sleepScore(d) {
    const n = numeric(d.sleep, 0, 24);
    const adjustment = choice(d.sleepAdjust, ['yes','no']);
    if (!ready(n) || Number.isNaN(adjustment)) return need([n, adjustment], '需要平均每晚睡眠时长。');
    const base = atLeast(n, [[10,40],[9,90],[7,100],[6,70],[5,40],[4,20]], 0);
    return available(deduct(base, adjustment === 'yes'), `每晚 ${n} 小时${adjustment === 'yes' ? '，按专业判断扣 20 分' : ''}。`);
  }

  function nicotineScore(d) {
    const smoking = choice(d.smoking, ['never','former5','former1','former0','current']);
    const nds = choice(d.nds, ['yes','no']);
    const secondhand = choice(d.secondhand, ['yes','no']);
    if (!ready(smoking)) return need([smoking], '需要可燃烟草使用状态。');
    if (smoking === 'current') return available(0, '目前使用可燃烟草，基础分为 0。');
    if (!ready(nds, secondhand)) return need([nds, secondhand], '需要吸入式尼古丁产品及家中室内二手烟信息。');
    const base = nds === 'yes' ? 25 : {never:100, former5:75, former1:50, former0:25}[smoking];
    return available(deduct(base, secondhand === 'yes'), `基础 ${base} 分${secondhand === 'yes' ? '，家中室内二手烟扣 20 分' : ''}。`);
  }

  function bmiScore(d) {
    const h = numeric(d.height, 50, 280);
    const w = numeric(d.weight, 10, 600);
    const asian = choice(d.bmiRule, ['asian','general']);
    if (!ready(h,w,asian)) return need([h,w,asian], '需要身高、体重和适用的 BMI 评分口径。');
    const n = nearThreshold(w / (h / 100) ** 2);
    const override = numeric(d.bmiClinical, 0, 100);
    if (n < 18.5) {
      if (!ready(override)) return pending(`BMI ${n.toFixed(2)} ＜18.5，由专业人员确定得分。`);
      return available(override, `BMI ${n.toFixed(2)}，采用录入的专业评估分。`);
    }
    const cuts = asian === 'asian' ? [[35,0],[30,25],[25,50],[23,75]] : [[40,0],[35,15],[30,30],[25,70]];
    const lean = n >= 25 && n < 30 && override === 100;
    return available(lean ? 100 : atLeast(n, cuts, 100), `BMI ${n.toFixed(2)} kg/m²，${asian === 'asian' ? '亚洲/太平洋祖源' : '通用'}口径${lean ? '，采纳专业评估 100 分' : ''}。`);
  }

  function lipidScore(d) {
    const mode = choice(d.lipidMode, ['direct','subtract']) ?? 'direct';
    const unit = choice(d.lipidUnit, ['mmol','mg']) ?? 'mmol';
    const factor = unit === 'mmol' ? CHOL : 1;
    const total = numeric(d.totalChol, 0.001, 2000 / factor);
    const hdl = numeric(d.hdl, 0.001, 2000 / factor);
    const direct = numeric(d.nonHDL, 0.001, 2000 / factor);
    const treated = choice(d.lipidRx, ['yes','no']);
    const inputs = mode === 'subtract' ? [total, hdl, treated, unit] : [direct, treated, unit, mode];
    if (!ready(...inputs)) return need(inputs, '需要非 HDL 胆固醇（或总胆固醇和 HDL）及用药状态。');
    if (mode === 'subtract' && total <= hdl) return pending('总胆固醇须大于 HDL 胆固醇。');
    const n = nearThreshold((mode === 'subtract' ? total - hdl : direct) * factor);
    const base = atLeast(n, [[220,0],[190,20],[160,40],[130,60]], 100);
    return available(deduct(base, treated === 'yes'), `非 HDL ${n.toFixed(2)} mg/dL${treated === 'yes' ? '，药物治疗下读数扣 20 分' : ''}。`);
  }

  function glucoseScore(d) {
    const status = choice(d.diabetes, ['none','diagnosed']);
    const type = choice(d.glucoseType, ['a1c','fbgMmol','fbgMg']);
    if (!ready(status, type)) return need([status,type], '需要糖尿病病史及检测类型。');
    if (status === 'diagnosed' && type !== 'a1c') return pending('已知糖尿病时，请输入 HbA1c。');
    const isA1c = type === 'a1c';
    const n = numeric(d.leGlucose, 0.1, isA1c ? 30 : type === 'fbgMg' ? 1800 : 100);
    if (!ready(n)) return need([n], '需要对应的实测值。');
    const x = nearThreshold(type === 'fbgMmol' ? n / GLU : n);
    const basis = `${isA1c ? 'HbA1c' : '空腹血糖'} ${Number(x.toFixed(2))}${isA1c ? '%' : ' mg/dL'}`;
    if (status === 'diagnosed') return available(atLeast(x, [[10,0],[9,10],[8,20],[7,30]], 40), `${basis}，按已知糖尿病分档。`);
    if (x >= (isA1c ? 6.5 : 126)) return pending(`${basis}，超出无糖尿病评分分档，请核对结果并咨询专业人员。`);
    const base = x >= (isA1c ? 5.7 : 100) ? 60 : 100;
    const adjust = base === 100 && d.glucoseAdjust === 'yes';
    return available(deduct(base, adjust), `${basis}，无已知糖尿病${adjust ? '，按专业判断扣 20 分' : ''}。`);
  }

  function pressureScore(d) {
    const s = numeric(d.sbp, 30, 350);
    const t = numeric(d.dbp, 10, 250);
    const rx = choice(d.bpRx, ['yes','no']);
    if (!ready(s,t,rx)) return need([s,t,rx], '需要收缩压、舒张压和用药状态。');
    if (s <= t) return pending('收缩压须大于舒张压。');
    const base = Math.min(atLeast(s, [[160,0],[140,25],[130,50],[120,75]], 100),
      atLeast(t, [[100,0],[90,25],[80,50]], 100));
    return available(deduct(base, rx === 'yes'), `${s}/${t} mmHg，取两者较低档${rx === 'yes' ? '，药物治疗下读数扣 20 分' : ''}。`);
  }

  function le8(d = {}) {
    const evaluations = [dietScore, activityScore, sleepScore, nicotineScore, bmiScore, lipidScore, glucoseScore, pressureScore];
    const metrics = Object.fromEntries(dimensions.map(([id], i) => [id, evaluations[i](d)]));
    const scored = Object.values(metrics).filter(x => x.score !== null);
    const complete = scored.length;
    return {
      metrics, complete,
      total: complete === 8 ? scored.reduce((sum, result) => sum + result.score, 0) / 8 : null,
      missing: dimensions.filter(([id]) => metrics[id].score === null).map(([id]) => id)
    };
  }

  function phenoAge(input = {}) {
    const values = {};
    const missing = [];
    const errors = {};
    for (const [id,label, , units, factors,min,max] of bioFields) {
      const unit = input[id + 'Unit'] ?? units[0];
      const j = units.indexOf(unit);
      const parsed = numeric(input[id], -Infinity, Infinity);
      if (parsed === null) {
        missing.push(id);
        continue;
      }
      const n = parsed * factors[j];
      if (j < 0 || !Number.isFinite(n) || n < min || n > max) {
        const canonicalUnit = id === 'crp' ? 'mg/dL' : units[0];
        errors[id] = `${label}：请核对数值和单位（输入校验范围 ${min}–${max} ${canonicalUnit}）。`;
        continue;
      }
      values[id] = n;
    }
    if (missing.length || Object.keys(errors).length) return {age:null, pheno:null, delta:null, missing, errors};
    const {age, alb, crea, glu, crp, lym, mcv, rdw, alp, wbc} = values;
    const xb = -19.90667 - 0.03359355 * alb + 0.009506491 * crea + 0.1953192 * glu +
      0.09536762 * Math.log1p(crp) - 0.01199984 * lym + 0.02676401 * mcv +
      0.3306156 * rdw + 0.001868778 * alp + 0.05542406 * wbc + 0.08035356 * age;
    // With H = exp(xb) * 1.51714 / 0.007692696, log(1-M) = -H.
    // Evaluate the resulting log product directly, avoiding probability saturation.
    const pheno = 141.50225 + (xb + Math.log(0.0055305 * 1.51714 / 0.007692696)) / 0.090165;
    return {age, pheno, delta:pheno-age, values, xb, missing, errors};
  }

  function simulate(input, changes) {
    const baseline = le8(input);
    const after = le8({...input, ...changes});
    return {baseline, after, delta: baseline.total === null || after.total === null ? null : after.total - baseline.total};
  }

  const api = {dimensions, mepa, bioFields, le8, phenoAge, simulate};
  if (typeof module !== 'undefined') module.exports = api;
  else root.AgeModels = api;
})(globalThis);


