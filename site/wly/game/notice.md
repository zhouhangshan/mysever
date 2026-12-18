# 《神农大战绿豆》· 开发说明 notice.md

> 版本 v1.0 · 纯前端 · 双击 `index.html` 即玩
> 类型：植物大战僵尸变种二创 · 塔防 / 剧情 / 无尽

---

## 一、怎么玩

1. 解压后**双击 `index.html`**（推荐 Chrome / Edge），无需安装、无需联网。
2. 首页 →「剧情模式」→ 选任意关卡 → 看剧情（可跳过）→ 开打。
3. 操作：
   - **拖拽**卡片到草地格子种水稻（也可以先点卡片，再点格子）。
   - 点掉落的**烤鸡**收进账；右上角可以暂停 / 加速 / 输入兑换码。
   - 把**冰红茶**从底部拖到水稻身上，触发该水稻的专属技能。
   - 键盘 `1–9` 选卡，`Esc` 暂停。
4. 进度、排行榜、兑换码状态都存在浏览器 localStorage；`record.txt` 可以导出/导入。

> 手机/平板也能玩：整个画面按 16:9 自适应缩放，支持触屏拖拽。

---

## 二、目录结构

```
神农大战绿豆/
├─ index.html                 入口（双击即玩）
├─ record.txt                 最高分存档（预留，可导入导出）
├─ notice.md                  本文件
├─ story_outline.md           剧情总大纲 + 难度设计
├─ docs/
│   └─ 关卡与剧本格式.md       改关卡必读（字段与指令表）
├─ css/main.css               全部样式
├─ js/
│   ├─ core/                  工具、音频、存档、通用 UI
│   ├─ data/                  水稻 / 绿豆 / 机制 / 人物数据
│   ├─ art/                   程序化美术（植物、僵尸、场景、剧情背景、立绘）
│   ├─ game/                  战斗引擎、HUD、粒子特效
│   ├─ levels/                关卡加载 + manifest.js（内嵌关卡数据）
│   ├─ scenes/                首页、选关、战斗、图鉴、无尽、对掏占位
│   ├─ dev/                   自检与演示（不影响正常游玩）
│   └─ main.js                入口与场景循环
├─ levels/                    12 个关卡文件夹（可手动改）
│   ├─ L01_gate/
│   │   ├─ level_config.json
│   │   └─ opera.dj
│   ├─ ...
│   └─ L12_final/
├─ tools/build_levels.py      把 levels/ 打包成 js/levels/manifest.js
├─ assets/img/                头像与野猪素材
└─ _shots/                    开发截图（可删）
```

---

## 三、改关卡（重点）

### 1. 改剧本 `opera.dj`

纯文本，UTF-8。格式：

```
=== 开场 ===
@bg bus
@bgm school
旁白：大巴颠了四个小时，停在福中门口。
泰阁：复读一年，学费、住宿费、伙食费……
@battle
```

- `=== 段落名 ===` 分节，段落名要和 `level_config.json` 里 `dialog.intro`、`beats[].section`、`win`、`lose` 对上。
- `角色名：台词`，没有冒号就是旁白；`角色名（动作）：台词` 会显示动作。
- `@bg` `@bgm` `@sfx` `@shake` `@flash` `@wait` `@battle` `@rain on/off` 控制演出。
- 完整字段说明见 `docs/关卡与剧本格式.md`。

### 2. 改配置 `level_config.json`

控制出怪时间、第几行出什么怪、背景、可用水稻、特殊机制、对话插入点、Boss。

### 3. 改完怎么生效

- **用本地服务器打开**（VS Code Live Server / `python -m http.server`）：刷新即生效，游戏会 `fetch` 真实文件。
- **直接双击 index.html**：浏览器不允许读本地文件，需要先运行一次：

```
python tools/build_levels.py
```

它会把 `levels/` 下所有配置和剧本内嵌进 `js/levels/manifest.js`，刷新即生效。
脚本同时会校验：JSON 是否合法、剧本段落是否齐全，有问题会列出来。

> 没有 Python？也可以用任意能跑 Python 的环境；或者手动改 `manifest.js`（不建议）。

---

## 四、兑换码

在局内右上角点「兑换码」输入：

| 兑换码 | 效果 |
|---|---|
| `我是神农666` | 解锁隐藏植物**超级战神稻**（发射野猪，秒杀所有绿豆） |
| `我是绿豆666` | 解锁隐藏僵尸**绿豆神**（全场同归于尽，慎用） |
| `对面是我蝶` | 对掏模式专属：巨量资源（其他模式会给你一句吐槽） |

输入后会加进卡槽，卡槽数量会变多。解锁状态会记住。

---

## 五、record.txt 与排行榜

- 无尽模式破纪录后会邀请输入昵称，榜单存在浏览器里，首页展示前 5 名。
- 点首页/选关页的「导出 record.txt」会下载一个文本存档，可以备份或发给别人。
- 游戏启动时会尝试读取同目录的 `record.txt`（仅在 http 环境下可行），并把最高分合并进本地存档。
- 清空存档在 首页 →「设置」→「清空存档」。

`record.txt` 格式示例：

```
# 神农大战绿豆 · 最高分存档 record.txt
version=1
best_score=12800
best_name=泰阁
best_date=2026-12-13

[排行榜]
1. 泰阁 | 12800 | 2026-12-13 |
```

---

## 六、对掏模式（本地 2P 分屏已实现 · 联机接口预留）

当前版本已实现 **本地 2P 分屏对掏**：上下两个 canvas 各跑一套 `SG.Battle` 实例。

- **P1 · 神农方（上方）**：鼠标点卡片选水稻、点格子种下；冰红茶拖到水稻上放技能。
- **P2 · 绿豆方（下方，镜像视角）**：W/S/↑/↓ 选路、A/D/←/→ 选豆，空格/回车出战；也可直接把场外绿豆拖到指定列。
- 双方各有暂停 / 投降按钮；倒计时结束按场上剩余血量判胜负，血量相同比分数。
- 兑换码 `对面是我蝶`：对掏模式下给双方巨量资源（烤鸡 / 嘉希禾各 +9999）。
- 隐藏单位：`我是神农666` 解锁 `warrior_rice`（超级战神稻）；`我是绿豆666` 解锁 `mung_god`（绿豆神，放置后全场同归于尽）。

接口在 `js/scenes/duel.js` 的 `SG.DuelAPI`（已预留后续联机扩展）：

```js
SG.DuelAPI.createLocalSession(opts)      // 本地 2P 分屏 ✅ 已实现
SG.DuelAPI.createP2PSession(opts)        // WebRTC DataChannel 点对点（接口预留）
SG.DuelAPI.joinLanSession(roomCode)      // 局域网房号直连（接口预留）
SG.DuelAPI.joinServerSession(url, roomId)// 服务器权威对局（接口预留）
SG.DuelAPI.actionSchema                  // 统一动作协议 { t, side, type, payload }
```

实现要点：

1. 战斗引擎 `SG.Battle` 与渲染解耦，`new SG.Battle(canvas, { level, mode: 'duel' })` 即可跑两套实例。
2. 本地分屏：上下两个 canvas，各接一套指针映射；绿豆方用 `W/S` 选路、`A/D` 选豆，神农方用鼠标。
3. 联机：只同步"动作"（种/放/用道具/投降），不同步帧；用 `actionSchema` 作为消息体。
4. 兑换码 `对面是我蝶` 在 `Battle.redeemCode()` 与 `Duel.grantRoyals()` 里处理双方资源同步。

---

## 七、技术说明

- **零依赖**：没有框架、没有构建、没有 CDN，所有脚本用经典 `<script>` 加载（`file://` 下 ES Module 不可用）。
- **美术**：除 5 张用户提供素材外，全部是 Canvas 程序化绘制（水稻、绿豆、场景、剧情背景、立绘），所以体积小、可缩放、无版权风险。
- **音频**：纯 Web Audio 程序化合成（射击、猪叫、雷声、BGM…），没有外部音频文件。
- **存档**：localStorage；`record.txt` 为可导出的文本备份。
- **性能**：场景背景离屏缓存；粒子数量按设备分级；逻辑与渲染分离，支持 1×/2× 倍速。
- **自检**：在地址后加 `?selftest=1` 会跑一遍剧本解析、12 关模拟、合体/神威/冰红茶/兑换码/Boss/渲染冒烟测试，并把结果打在页面上。开发时很有用。

### 素材来源

| 文件 | 用途 | 来源 |
|---|---|---|
| `assets/img/shennong.jpg` | 神农立绘 | 用户提供 |
| `assets/img/taige.jpg` | 泰阁立绘 | 用户提供 |
| `assets/img/wuzhu.jpg` | 乌珠立绘 | 用户提供 |
| `assets/img/huangche.jpg` | 黄车立绘 | 用户提供 |
| `assets/img/boar.png` | 野猪推车 / 超级战神稻炮弹 | 用户提供（已去白底） |

其余角色（封蓝、霍华、王大、杰合鸟、胜喵、郝严、抖勺张、绿豆博士）为程序化绘制的卡通立绘。

---

## 八、已知问题 / 后续计划

- [x] 对掏模式：本地 2P 分屏 ✅
- [ ] 对掏模式：P2P → 局域网 → 服务器。
- [ ] 剧情：第二季（月考风波）剧本。
- [ ] 更多水稻与绿豆（图鉴已留好数据接口，加一条数据即可）。
- [ ] 音效可替换为真实采样（当前全部程序化合成）。
- [ ] 移动端可以再优化一下卡片点击热区。

---

## 九、给作者的备注

- 剧本里所有"梗"尽量保留原著原句；人名、口癖、关系都以《复读列传》为准。
- 如果发现某关难度过高，优先调 `level_config.json` 里的 `hpScale` / `dmgScale`，其次减小 `waves` 里的 `n`。
- 特殊机制都在 `js/data/mechanics.js` 一个文件里，新增机制只需加一个 `make(params)`。
- 想加隐藏内容：在 `SG.PLANTS` / `SG.ZOMBIES` 里加数据（`hidden: true`），再到 `Battle.redeemCode()` 里解锁。
