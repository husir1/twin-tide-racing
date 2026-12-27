# 双线潮汐 · Twin Tide

一套原生 Canvas 2D 赛车开发题和完整参考解。沿着海岛港湾顺时针跑两圈，抢栈桥内线，或者绕远路压加速带。第一圈开放北侧 A 桥，第二圈开放南侧 B 桥。两圈零碰撞且总时间少于 21 秒可获金标。

![发车区与交替开放的栈桥](evidence/start.png)

## 离线启动

下载指定提交的 ZIP 并完整解压。在 Chrome 或 Edge 中打开 [reference/index.html](reference/index.html) 即可玩，不必启动服务器或安装游戏依赖。若在 GitHub 网页上直接点击 HTML 文件，看到的是源代码，请使用本地副本。

| 操作 | 键盘 | 触控 |
|---|---|---|
| 发车、加速 | 按住 ↑ 或 W | 按住油门 |
| 横向选线 | ← → 或 A D | 外线、内线，可与油门同时按 |
| 制动、倒车 | 按住 ↓ 或 S | 按住制动 |
| 暂停、继续 | P | 顶部暂停或继续 |
| 重跑 | R | 重跑 |
| 删除本游戏的历史最佳 | 点击清除纪录 | 清除纪录 |

先试一次只按油门，再尝试提前靠右进 A。车头指向左时，车辆的右侧在屏幕上方。按顺序穿过五道门的灯柱之间，漏门后重新过线再跑本圈。青色箭头加速，红色路障会减速并罚时。浅蓝色影车复现此前个人最佳。

## 题包入口

- [原始委托与 10 条需求](brief/README.md) 及 [可直接启动的起始工程](starter/index.html) 可单独交给解题者。
- [参考成品](reference/) 以弧长查表和 60 Hz 物理步进分离渲染与竞赛规则。
- [验收矩阵](review/matrix.md) 将每项需求连到操作、断言、实测结果和证据。[Agent 试玩表](review/playtest.md) 和 [开发与复测记录](review/history.md) 供独立复核。
- [来源](SOURCES.md) 与 [用途许可](LICENSE) 说明代码、素材和训练评测授权。

## 一条命令验证规则

在解压根目录使用 Node.js 24，无需 npm 安装。

```sh
node --test tests/replay.test.cjs
```

通过条件为进程退出码 0、10 项通过、0 项失败。[原始输出](evidence/node.txt) 使用 spec 报告格式。输入带来自 `tests/gold.json`，由可选的 `node tests/record.cjs` 重新生成。规则测试直接加载 `reference/race.js`，不会调用重新生成程序。终点在第 1070 步，影车的终点误差为 0 步。

## 浏览器复验

实测 Windows NT 10.0.26300，Node.js 24.24.0，Chrome 159.0.8154.113，Python 3.10.11，Playwright 1.65.3。独立浏览器测试需要本机已有 Chrome 和 Python Playwright。仅此附加测试需要 Python，游戏与 Node 验收不需要。测试会在 `evidence/` 更新截图，建议在副本中运行。

```sh
python -m pip install playwright==1.65.3
python tests/offline.py
```

测试用临时文件夹分别启动键盘和模拟触屏环境，阻断网络并统计非本地请求与未捕获错误。[实跑输出](evidence/browser.txt) 包含两次完赛记录。触屏成绩随按键时间变化，固定带的回放结果不受影响。

| 第二圈 | 完赛 | 最佳影车 |
|---|---|---|
| ![第二圈](evidence/second-lap.png) | ![成绩](evidence/finish.png) | ![分岔重放](evidence/ghost.png) |
