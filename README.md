# AgeWise · 循证健康衰老评估系统

Evidence-Based Healthy Aging Assessment System

AgeWise 是《揭开衰老之谜》课程的静态 Web 教育原型。它并列展示美国心脏协会 Life’s Essential 8 成人个体评分与 BioAge 固定临床 PhenoAge；两种算法独立运行。

## 运行

1. 解压项目 ZIP，保留文件夹结构。
2. 双击 `index.html`，用 Edge、Chrome 或其他现代浏览器打开页面。
3. 从首页选择健康评估、表型年龄，或选一组 55 岁合成示例体验综合报告。

页面无需安装依赖、启动服务器或联网。外部参考文献在点击后需要网络。应用没有账户、后端、跟踪脚本、第三方远程资产或 Web Storage 写入，评估数据仅保存在当前标签页的 JavaScript 内存中。刷新或关闭标签页会清除输入。个人草稿与虚拟案例彼此独立。

## 使用

- **健康评估**分为健康行为与健康因素。分别填写中等与高强度运动分钟数，高强度按 2 倍计入。可查看进度和部分结果。八项均有分数后生成总分。
- **表型年龄**输入年龄和九项临床生物标志物，请填写空腹血糖并先选择报告原单位。切换单位会清空该项旧读数。CRP 数值 0 可按模型处理，形如“＜检出限”的文本需要核对报告。
- **综合报告**并排展示各维度、年龄图、结果依据与规则生成的健康教育建议。What-if 滑块可调整中等强度活动和睡眠，高强度活动时长沿用基线。原始评估及年龄结果保留原值。
- **案例体验**包含健康生活方式、久坐睡眠不足、生活方式较好但部分临床指标需关注三组同龄合成数据。
- **科学依据**介绍十二个衰老标志、模型原理、研究间关联与适用范围。

## 源码与复现

| 文件 | 内容 |
| --- | --- |
| `index.html`、`assets/styles.css` | 页面入口和响应式样式 |
| `assets/models.js` | LE8、PhenoAge、模拟、单位转换与输入校验 |
| `assets/content.js` | 合成案例、文献、衰老标志和建议规则 |
| `assets/app.js` | 表单、路由、进度、图表及报告生成 |
| `METHODOLOGY.md` | 依据、分档、版本差异和本地实现决定 |
| `SCIENTIFIC_COMPARISON.md` | 逐篇论文核查、修订前后对照和回归测试结果 |
| `TEST_REPORT.md`、`tests/` | 测试方法、断言源码、实际结果 |
| `demo_results.csv` | 合成输入及复算结果，UTF-8 BOM |
| `screenshots/` | 实际浏览器运行截图 |
| [课程论文科学复核版](docs/AgeWise-course-paper.docx) | 七页 A4 Word 论文，含实际界面和回归测试附录 |
| `PROJECT_SUMMARY.md` | 课程项目摘要 |

计算测试需要 Node.js 22 或更新版本与 Python 3。浏览器测试额外需要 Playwright 和 Chromium，应用本身没有这些依赖。请在项目根目录执行。

```text
node tests/models.test.js
npm install --no-save playwright
npx playwright install chromium --only-shell
node tests/browser.test.js
```

可使用环境变量 `AGEWISE_PYTHON` 指定 Python 命令，`AGEWISE_CHROME` 指定 Chromium 内核浏览器的可执行文件路径。浏览器分项、截图分辨率及执行结果见测试报告。

## 适用范围

LE8 采用 20 岁及以上成人规则。PhenoAge 来自美国人群模型，一次检验只能提供一次测量的估计。课程原型用于科学教育，诊断、治疗与检验值解释应由专业人员结合完整背景判断。


