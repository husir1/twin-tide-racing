# 工程、素材与授权清单

本项目由 ArcMint Workshop 使用 AI 辅助编程与测试制作。采用独立创作的港湾赛道和游戏规则，没有复制现成游戏、角色、音乐或外部图片。原型只作为玩法研究，题包不依赖原型仓库。以下原创内容均按 [LICENSE](LICENSE) 授权，包含 AI 训练、评测和改写加工。

| 路径 | 来源和生成方法 |
|---|---|
| README.md、brief/README.md、review/ 下的 matrix.md、history.md、playtest.md | 为项目编写的使用说明、原创需求、验收矩阵及测试记录。未引入真实买方数据。 |
| starter/index.html、starter/sandbox.js | 单独编写的静态赛道与输入预览，无参考解逻辑。 |
| starter/course.js、reference/course.js | 共享的原创控制点、弧长表、计时门和物件配置。两个目录各保留一份以支持独立运行。 |
| reference/index.html、reference/skin.css、reference/driver.js | 自编界面、键盘与触控输入、固定步长驱动及本地成绩存取。 |
| reference/race.js、reference/paint.js | 原创运动、门序、判罚、回放与 Canvas 绘图。车体、海水、船只、岛屿、灯塔和所有路面标记均由代码生成。 |
| tests/replay.test.cjs、tests/record.cjs、tests/gold.json | 自编规则断言和自动驾驶输入生成器。输入带由脚本生成，不包含真实用户行为。 |
| tests/offline.py | 自编可选浏览器测试。使用外部安装的 Python、Playwright 与 Chrome，无第三方库文件随仓库分发。 |
| evidence/node.txt、evidence/browser.txt | Node 测试与离线浏览器运行的直接输出。 |
| evidence/start.png、second-lap.png、finish.png、ghost.png、phone.png、phone-finish.png、landscape.png | 由 tests/offline.py 在隔离的本地副本截取，仅显示本项目实际画面。 |
| .gitattributes、SOURCES.md、LICENSE | 项目文本格式配置、本清单与使用授权。 |

系统字体仅按设备现有字体族调用。游戏无远程依赖、音频、插件、用户标识或访问密钥。对照 `git ls-files` 检查清单；使用解压包时可直接检查目录。
