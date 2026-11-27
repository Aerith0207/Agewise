# AgeWise 科学依据与计算方法

## 1. 两条独立的计算路径

LE8 是心血管健康指标，各维度按美国心脏协会 2022 年 Table 1 成人（≥20 岁）**个体**规则得分。Clinical PhenoAge 用实际年龄和九项血液标志物估计研究模型中的风险等效年龄。应用在看板并列两个结果，输入独立。LE8 的血糖可用 HbA1c 或在特定条件下用空腹血糖，PhenoAge 表单要求空腹血糖浓度。Liu 的独立验证样本排除了空腹不足 8 小时的受试者，BioAge 源码的 NHANES III 计算也筛选空腹至少 8 小时。

## 2. LE8 成人规则

分数范围 0–100。完整总分是八项有效得分的算术平均。缺失、矛盾或需专业判断的项目显示待补充，已算出的分数仍可查看。输入转换后按分界值比较，避免先按界面显示位数四舍五入。下表用 **上界不含** 写法填补原表整数或单小数的展示间隙，例如 130–159 处理为 [130,160)。扣分最低归零。

| 维度 | 分档和处理 |
| --- | --- |
| 饮食 | MEPA 0–3、4–7、8–11、12–14、15–16 分，依次映射为 0、25、50、80、100 |
| 身体活动 | AHA 表 1 实施说明对成人采用中等强度当量 = 中等强度分钟 + 2 × 高强度分钟。当量为 0、1–29、30–59、60–89、90–119、120–149、≥150 时，分别得 0、20、40、60、80、90、100。两栏均空则待补充，只填一栏时另一栏按 0。填写整分钟，同一活动时间仅计一次。 |
| 睡眠 | ＜4、[4,5)、[5,6)、[6,7)、[7,9)、[9,10)、≥10 小时分别为 0、20、40、70、100、90、40。仅在专业人员明确建议下，未治疗或治疗不足的睡眠呼吸暂停可扣 20。 |
| 尼古丁 | 从未用、戒满 5 年、戒 1 至不足 5 年、戒不足 1 年、目前使用可燃烟草，对应 100、75、50、25、0。目前使用吸入式尼古丁产品为 25，双重使用取可燃烟草的 0。非零基础分且与家中室内吸烟者同住，扣 20。 |
| BMI | 体重 kg ÷ 身高 m²。通用成人 [18.5,25)、[25,30)、[30,35)、[35,40)、≥40 分别为 100、70、30、15、0。AHA 说明的亚洲/太平洋祖源可选口径为 [18.5,23)、[23,25)、[25,30)、[30,35)、≥35，得分 100、75、50、25、0。低于 18.5 需专业人员评分。AHA 表 1 注记允许 BMI [25,30) 且体脂较低、肌肉量较高者由专业人员考虑记 100。低 BMI 时可按专业人员意见在 0–100 范围内录入分数。 |
| 非 HDL 胆固醇 | 可直接录入，也可用同单位的总胆固醇 − HDL。mg/dL 分档 ＜130、[130,160)、[160,190)、[190,220)、≥220 对应 100、60、40、20、0。药物治疗下读数扣 20。mmol/L × 38.67。 |
| 血糖 | 无已知糖尿病时，空腹血糖 ＜100 mg/dL 或 HbA1c ＜5.7% 得 100，空腹 [100,126) 或 HbA1c [5.7,6.5) 得 60。无确诊记录且超过两档时暂停评分并提示核对。确诊后使用 HbA1c ＜7、[7,8)、[8,9)、[9,10)、≥10% 对应 40、30、20、10、0。已知糖尿病前期、使用二甲双胍预防且本次结果处于正常档时，专业人员可考虑扣 20。换算使用 BioAge 的 0.0555 mmol/L 每 mg/dL。 |
| 血压 | 收缩压 ＜120、[120,130)、[130,140)、[140,160)、≥160 对应 100、75、50、25、0；舒张压 ＜80、[80,90)、[90,100)、≥100 对应 100、50、25、0。取两者较低者，药物治疗下读数扣 20。单位 mmHg。 |

### 16 项 MEPA

每项满足条件得 1，合计 0–16。表单使用 AHA Appendix 1 的成人项目，绿叶菜等按界面指定的等价日/周单位填写。

| 每日摄入 | 每周摄入 |
| --- | --- |
| 橄榄油 ≥2 份，其他蔬菜 ≥2 份，其他水果 ≥1 份，全谷物 ≥3 份 | 绿叶菜 ≥7 份，浆果 ≥2 份，红肉/加工肉 ≤3 份，鱼或海鲜 ≥1 份，鸡肉 ≤5 份，全脂奶酪 ≤4 份，黄油/奶油 ≤5 份，豆类 ≥3 份，市售糖果/甜点 ≤4 份，坚果 ≥4 份，快餐 ≤1 餐，以及饮酒题 |

AHA 附录与引用的 MEPA 论文在饮酒题都印作 “>0 or ≤…”，按字面的逻辑析取会使所有非负摄入都符合。系统把它落实为**正摄入且不超过上限**，用折算周平均男性 ＞0 且 ≤14，女性 ＞0 且 ≤7。这一歧义处理是项目的显式实现决定。零饮酒时无需选择口径，按 0 分处理；仍可通过其余 15 项进入 100 分档。建议引擎不会将饮酒设为改善动作。份量提示参考原作者提供的表单，项目的中文界面未经独立量表验证。 [AHA 附录](https://cdn-links.lww.com/permalink/jcn/a/jcn_00_00_2024_09_09_hayman_jcn-d-24-00226_sdc1.pdf) · [MEPA 论文](https://doi.org/10.1111/jhn.12451) · [Rush 份量问卷](https://www.rushu.rush.edu/sites/default/files/_Rush%20PDFs%20and%20Files/College%20of%20Health%20Sciences/tangney-mepa-screener-2022.pdf)

## 3. Clinical PhenoAge

### 固定系数及单位

采用 BioAge `data-raw/nhanes_all.R` 给 NHANES 数据生成原始临床 `phenoage0` 的固定系数，未使用重新拟合函数 `phenoage_calc`。BioAge 的 NHANES III 历史肌酐校正 `0.960 × 原 mg/dL − 0.184` 和队列内离群值筛除属于历史数据处理。应用接收现代报告已报告的检验值，不对个体输入套用历史仪器回归或群体筛除。

| 项目 | 系数 | 模型输入 | 其他接受的单位 |
| --- | ---: | --- | --- |
| 截距 | −19.90667 | — | — |
| ALB | −0.03359355 | g/L | g/dL ×10 |
| CREA | 0.009506491 | μmol/L | mg/dL ×88.4017 |
| GLU | 0.1953192 | mmol/L | mg/dL ×0.0555 |
| CRP | 0.09536762 | ln(1 + CRP [mg/dL]) | 默认 mg/L ×0.1 后再取 ln(1+x) |
| LYM | −0.01199984 | 百分数 0–100 | 填写百分数，如 30% 填 30 |
| MCV | 0.02676401 | fL | — |
| RDW-CV | 0.3306156 | % | 使用 RDW-CV |
| ALP | 0.001868778 | U/L | μkat/L ×60 |
| WBC | 0.05542406 | ×10⁹/L | ×10³/μL 数值等价，个/μL ×0.001 |
| 实际年龄 | 0.08035356 | 岁 | — |

### 概率公式与稳定化

设 `xb` 为上表的线性预测量。BioAge 原实现为：

```text
H = exp(xb) × 1.51714 / 0.007692696
M = 1 − exp(−H)
PhenoAge = 141.50225 + ln(−0.0055305 × ln(1 − M)) / 0.090165
```

由于 `ln(1 − M) = −H`，页面直接使用  
`141.50225 + (xb + ln(0.0055305 × 1.51714 / 0.007692696)) / 0.090165`。  
这样无需将概率计算到极接近 0 或 1，避免舍入后再取对数。CRP 使用 `log1p`，明确报告为 0 时转换项为 0。文本型检出限、缺失、负值、单位无效及超出输入防错范围均暂停估计。表单切换单位后清空该项旧读数，按新单位重新填报。防错范围见源码，它们只用于输入检查。表单接收 20–120 岁，实际年龄大于 84 岁时展示外推提示。个体差值为 PhenoAge 减实际年龄。Liu 的 PhenoAgeAccel 用参考样本将 PhenoAge 对年龄回归后取残差。Zhang 用相同术语表示 PhenoAge 减实际年龄，Chen 主分析也用差值判定是否加速，敏感性分析另行用残差。应用统一显示有直接定义的“表型年龄差”。

Levine 2018 补充材料描述 120 个月风险映射，年龄常数 141.50225、分母 0.090165、乘数约 0.00553，并在 Table S1 标出 CRP mg/dL。BioAge 源码精确常数为 0.0055305 和 0.007692696，预处理代码使用 `ln(1+CRP)`。Liu 2019 勘误印出的年龄方程是 `141.50 + ln[−0.00553 × ln(1−M)]/0.09165`，其中 `M = 1 − exp[−1.51714 × exp(xb)/0.0076927]`。两版外层对数结构相同，差异包括分母、常数与系数精度，以及勘误写作 `ln(CRP)` 而 BioAge 源码采用 `ln(1+CRP)`。采用 BioAge 便于和可执行的研究源码交叉核算。 [Levine 补充材料](https://cdn.aging-us.com/article/101414/supplementary/SD1/0/aging-v10i4-101414-supplementary-material-SD1.pdf) · [BioAge 源码](https://github.com/dayoonkwon/BioAge/blob/master/data-raw/nhanes_all.R#L873) · [Liu 勘误原文 PDF](https://journals.plos.org/plosmedicine/article/file?id=10.1371%2Fjournal.pmed.1002760&type=printable)

## 4. 解释与建议

- 建议引擎对已评分且低于满分的维度排序，同分按指标顺序。饮食读取具体未达标项目，运动和睡眠读取填写值，尼古丁读取暴露类型。低分是表格中的分档结果，临床指标需结合测量条件、检验和用药背景解读。
- What-if 只调整 LE8 的中等强度运动时长和睡眠时长，高强度运动时长及其他输入沿用基线。部分结果缺少完整总分时显示分项变化。切换页面或重置会恢复基线。
- Zhang 等与 Chen 等均在 NHANES 横断面分析中报告了较高 LE8 与较低衰老指标之间的统计关联。两篇分别使用 HEI-2015 和 DASH 式人群饮食评分，应用采用 AHA 推荐的成人个体 MEPA。反向因果、混杂、变量重叠与跨人群外推均限制解释。原型未使用真实人体数据，也未做本地临床校准。

## 5. 参考资料

1. Lloyd-Jones DM 等。Life’s Essential 8。Circulation 2022;146:e18–e43。 [论文 DOI](https://doi.org/10.1161/CIR.0000000000001078) · [核对所用 AHA 正文 PDF](https://www.knowdiabetesbyheart.org/wp-content/uploads/2022/10/Exhibit-5A_Lifes-Essential-8-1.pdf) · [补充材料](https://cdn-links.lww.com/permalink/jcn/a/jcn_00_00_2024_09_09_hayman_jcn-d-24-00226_sdc1.pdf)
2. Levine ME 等。An epigenetic biomarker of aging for lifespan and healthspan。Aging 2018;10:573–591。 [正文](https://doi.org/10.18632/aging.101414) · [Supplement 1](https://cdn.aging-us.com/article/101414/supplementary/SD1/0/aging-v10i4-101414-supplementary-material-SD1.pdf)
3. Liu Z 等。A new aging measure captures morbidity and mortality risk across diverse subpopulations from NHANES IV。PLOS Medicine 2018;15:e1002718。 [期刊原文 PDF](https://journals.plos.org/plosmedicine/article/file?id=10.1371%2Fjournal.pmed.1002718&type=printable)
4. Liu Z 等。Correction。PLOS Medicine 2019;16:e1002760。 [勘误](https://doi.org/10.1371/journal.pmed.1002760)
5. Zhang R 等。Association between life’s essential 8 and biological ageing among US adults。J Transl Med 2023;21:622。 [正文](https://link.springer.com/article/10.1186/s12967-023-04495-8)
6. Chen H 等。Adherence to Life’s Essential 8 is associated with delayed biological aging。Rev Esp Cardiol 2025;78:37–46，2024 年在线发表。已核查本地英文正文第 1–4、9 页和原刊补充材料。 [正文](https://doi.org/10.1016/j.rec.2024.04.004) · [摘要](https://pubmed.ncbi.nlm.nih.gov/38663840/) · [补充材料](https://static.elsevier.es/multimedia/18855857/0000007800000001/v1_202412270657/S1885585724001427/v1_202412270657/en/main.assets/mmc1.pdf)
7. López-Otín C 等。Hallmarks of aging: An expanding universe。Cell 2023;186:243–278。 [DOI](https://doi.org/10.1016/j.cell.2022.11.001) · [作者稿 PDF](https://static1.squarespace.com/static/603ab50ab81d5532a0a4a42b/t/63cc25f8765ca36bceb49705/1674323454497/P_Otin_Aging.pdf)
8. Kwon D, Belsky DW。A toolkit for quantification of biological age from blood chemistry and organ function test data: BioAge。GeroScience 2021;43:2795–2808。 [论文](https://doi.org/10.1007/s11357-021-00480-5) · [研究源码](https://github.com/dayoonkwon/BioAge)
9. Cerwinske L 等。Evaluation of a dietary screener: the Mediterranean Eating Pattern for Americans tool。J Hum Nutr Diet 2017;30:596–603。 [论文](https://doi.org/10.1111/jhn.12451)


