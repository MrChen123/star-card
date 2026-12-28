# 星愿刮刮乐 · Star Card

一款可以离线玩的浏览器刮刮乐。用鼠标或手指刮开涂层，也可以一次抽十张。游戏使用模拟积分，积分不可兑换。

[游戏 HTML](outputs/星愿刮刮乐-动效优化版.html) · [单抽预览](outputs/星愿刮刮乐-动效预览.mp4) · [十连抽预览](outputs/星愿刮刮乐-十连抽预览.mp4)

## 开始游戏

1. 在 GitHub 打开上方的「游戏 HTML」，点击 **Download raw file** 下载文件。已克隆仓库的读者可直接使用 `outputs/星愿刮刮乐-动效优化版.html`。
2. 用浏览器打开 HTML。图片、样式、脚本和音频都在同一个文件里，无需安装依赖或启动服务器。
3. 点击「单抽开卡」，按住奖券拖动。刮开约一半会立即揭晓，刮开一小块后停顿 1 秒也会自动揭晓。

| 操作 | 玩法 | 消耗 |
| --- | --- | --- |
| 单抽 | 手动刮开，或点击「一键刮开」 | 10 积分，1 次机会 |
| 十连抽 | 自动逐张揭晓，可点击「跳过动画」。在抽奖记录里点击「十连」可查看每张奖励 | 100 积分，10 次机会 |

焦点未停在按钮上时，按 `Space` 单抽，再按 `Enter` 一键刮开。`Tab` 可在按钮之间移动焦点。「音乐」开关同时控制背景音乐和奖励提示音，页面也会遵循系统的「减少动态效果」设置。

## 积分与奖池

初始余额为 **2,000 积分**，每天有 **100 次**机会。北京时间 00:00 恢复当天次数，余额保留。每张奖券独立抽取，十连抽使用相同的概率，没有保底。

| 单张奖励 | 概率 | 扣除 10 积分后的净变化 |
| ---: | ---: | ---: |
| 50 | 2% | +40 |
| 20 | 5% | +10 |
| 17 | 15% | +7 |
| 12 | 28% | +2 |
| 5 | 50% | −5 |

浏览器会在本地保存余额、未揭晓的奖券和最近 100 条已揭晓记录。刷新页面会清除刮痕。若浏览器禁用本地存储，进度仅在当前页面有效。确认「重置体验」会清空记录和未揭晓的奖券，恢复初始余额和次数。

## 本地开发

构建只需要 Python 3。在仓库根目录运行以下命令，重新生成 `outputs/` 下的游戏 HTML 和用于语法检查的 `work/app-check.js`。

```sh
python3 work/build.py
```

保留 [原始页面](work/source.html)，在 [构建脚本](work/build.py) 和对应模块中修改功能。直接编辑生成的 HTML 会在下次构建时被覆盖。

| 文件 | 用途 |
| --- | --- |
| [controller.js](work/controller.js) | 抽奖流程、十连揭晓和键盘操作 |
| [foil.js](work/foil.js)、[scratch.js](work/scratch.js) | 涂层绘制、手动刮开和自动揭晓 |
| [fx.js](work/fx.js)、[fireworks.js](work/fireworks.js) | 奖励特效和大奖烟花 |
| [bgm.js](work/bgm.js) | 背景音乐、提示音和静音偏好 |

### 运行测试

浏览器测试需要 Node.js、npm 和 Google Chrome。现有脚本使用 macOS 的 Chrome 默认路径 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`。在其他环境运行前，需调整测试脚本中的 `executablePath`。

完成构建后，从仓库根目录运行语法检查和主要交互测试。首次运行时安装 `playwright-core`。

```sh
node --check work/app-check.js
cd work
npm install --no-save --no-package-lock playwright-core@1.58.2
node test.cjs
```

如需提交改动，请按 [项目约定](AGENTS.md) 使用 [finish.py](work/finish.py)。它会在隔离副本中核对构建结果并运行完整回归，通过后自动创建本地 Git 提交。
