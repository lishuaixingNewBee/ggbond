# 中国人能飞

[中文](#中文) | [English](#english)

---

## 中文

### 关于

这是一款开放世界的第三人称荡绳游戏，背景设定在黄昏时分的画意布鲁克林。玩家可以在高楼之间荡绳，沿着街道俯冲，攀爬墙壁，乘坐火车、渡轮和空中缆车，并从山顶开始计时，穿过光点检查站，绕过城市，穿过桥梁。整个城市都是用代码构建的，并使用 Three.js 中的自定义着色器进行渲染，人物建模来自混元 3D，地图建模采用 Blender。

在日落时分，穿过一座彩绘的城市，在塔楼之间摇摆。Three.js 中的免费浏览器游戏：探索或争分夺秒。

![GTA-蜘蛛侠客行实机演示](docs/gameplay.gif)

原版 Swingverse 的城市画面：

[![从布鲁克林的楼顶跃向夕阳](docs/swingverse-screenshot.jpg)](https://swingverse.app/)

[![在城市楼宇之间摆荡](docs/swingverse-preview.webp)](https://swingverse.app/)

### 玩法

- **自由探索**：在日落城和曼哈顿之间切换，在地图上查找医院、公司和门店，选中地标后可穿越到附近。
- **天台竞速**：沿检查点跑完赛道，挑战本地最佳用时。
- **赛道编辑器**：布置起点与检查点，把赛道保存为本地草稿并随时试跑。
- **直播电台**：首次点击或按键后依次尝试纽约公共音乐电台（WFUV）、音乐之声、中国之声、经济之声。小地图下方、暂停菜单或按 `U` 可打开调谐器；拖动刻度、按方向键或选预设换台，也可选游戏原声。

电脑端用 **WASD** 移动、**Shift** 冲刺、**空格**跳跃、按住 **E** 摆荡，按 **N** 打开大地图，按 **Esc** 查看完整操作。支持手机触屏和手柄。

### 技术

- **JavaScript、Three.js、WebGL 2**：绘制开放城市、角色动画与光影，结合实时碰撞和摆荡物理。
- **Web Workers、glTF、Meshopt**：后台解包地图数据，压缩场景与角色资源。开局加载当前城市，另一张地图在切换时加载。
- **Web Audio**：播放动作音效、城市环境声与游戏原声。
- **Vite、Service Worker**：生成静态产物，缓存已访问的游戏资源。检测到新版本时，游戏右下角会显示刷新按钮。

### 本地运行

需要 Node.js 24、支持 WebGL 2 的浏览器，以及带 `libmp3lame` 的 FFmpeg。

```sh
npm ci
npm run pack
npm run sound
npm run dev
```

打开 <http://127.0.0.1:4173/>。已有产物时，运行 `npm run preview` 即可预览。

### 构建与部署

```sh
npm run build
```

构建输出到 `dist/`。GitHub Pages 从 `main` 分支根目录发布，线上地址：<https://lishuaixingnewbee.github.io/ggbond/dist/>。将目录内容放到其他静态站点根目录或子目录也可运行。地图使用 `#/sunset` 和 `#/manhattan` 两条哈希路由，无需配置服务器路由重写。Service Worker 在 HTTPS 和本地回环地址上生效；部署时为 `sw.js` 设置 `Cache-Control: no-cache`，让浏览器及时发现更新。

可以通过 `SITE_ORIGIN=https://example.com/ggbond npm run build` 设置分享卡片使用的正式地址。静态构建支持本地竞速与赛道编辑，个人最佳成绩保存在本机。

直播电台需要联网。纽约公共音乐电台直接连接 WFUV 的源站；央广三个频道从当前域名的根路径 `/live/<频道>/index.m3u8` 加载播放清单和分片。本地预览和项目的 Cloudflare Worker 都提供此路由。单独部署 `dist/` 时，由站点在域名根路径提供 `/live/`，例如 `https://gordanlee.cn/live/yyzs/index.m3u8`。直播全部不可用时恢复游戏原声。

### 鸣谢与许可

- 特别鸣谢开源项目 Swingverse。游戏代码与原项目画作遵循 MIT 许可证。[Swingverse](https://swingverse.app/) · [LICENSE](LICENSE)
- 当前角色模型和骨骼来源见[角色素材说明](art/people/ayaka/README.md)。
- 曼哈顿数据来自纽约市开放数据；地标品牌标识归各自权利人所有。[NYC Open Data 条款](https://opendata.cityofnewyork.us/overview/#termsofuse) · [地图数据](data/island/) · [招牌素材](art/landmarks/README.md)
- 旧版昵称过滤词源自 Shutterstock 的词表，采用 CC BY 4.0。[词表](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) · [许可](https://creativecommons.org/licenses/by/4.0/)

---

## English

### About

An open-world, third-person rope-swinging game set in a painterly Brooklyn at dusk. Swing between skyscrapers, dive along the streets, climb walls, ride trains, ferries and aerial cable cars, and start the clock from the hilltop as you pass through glowing checkpoints around the city and across its bridges. The entire city is built in code and rendered with custom shaders in Three.js, with characters modeled in Hunyuan 3D and the map built in Blender.

At sunset, soar through a painted city and swing between towers. A free browser game in Three.js: explore or race the clock.

![GTA-蜘蛛侠客行实机演示](docs/gameplay.gif)

The original Swingverse city artwork:

[![Leaping from a Brooklyn rooftop toward the sunset](docs/swingverse-screenshot.jpg)](https://swingverse.app/)

[![Swinging between the city's towers](docs/swingverse-preview.webp)](https://swingverse.app/)

### Gameplay

- **Free roam**: switch between Sunset City and Manhattan, find hospitals, companies and shops on the map, and fast-travel near a chosen landmark.
- **Rooftop races**: follow the checkpoints to the finish and beat your local best time.
- **Track editor**: place a start and checkpoints, save routes as local drafts and test-run them anytime.
- **Live radio**: after the first click or key press, the game tries New York's public music station (WFUV), Music Radio, Voice of China and Business Radio in turn. Open the tuner from the minimap, the pause menu or `U`; drag the dial, use the arrow keys or pick a preset to change stations, or choose the game's original score.

On desktop use **WASD** to move, **Shift** to sprint, **Space** to jump, hold **E** to swing, **N** to open the full map and **Esc** to see every control. Touch screens and gamepads are supported.

### Technology

- **JavaScript, Three.js, WebGL 2**: an open city, character animation and lighting rendered with real-time collision and swing physics.
- **Web Workers, glTF, Meshopt**: map data is unpacked in the background, while scenes and character assets are compressed. Only the current city loads at start; the other map loads when you switch.
- **Web Audio**: action sounds, city ambience and the original score.
- **Vite, Service Worker**: produces the static build and caches visited game assets. When a new version is detected, a refresh button appears in the bottom-right corner.

### Local development

Requires Node.js 24, a browser with WebGL 2, and FFmpeg built with `libmp3lame`.

```sh
npm ci
npm run pack
npm run sound
npm run dev
```

Open <http://127.0.0.1:4173/>. If the build already exists, `npm run preview` serves it.

### Build and deploy

```sh
npm run build
```

The build is written to `dist/`. GitHub Pages publishes from the repository root on `main`: <https://lishuaixingnewbee.github.io/ggbond/dist/>. The contents of `dist/` also run from the root or a subdirectory of any other static host. The maps use the hash routes `#/sunset` and `#/manhattan`, so no server rewrite rules are needed. The Service Worker works over HTTPS and on loopback addresses; set `Cache-Control: no-cache` on `sw.js` when deploying so browsers pick up updates promptly.

Use `SITE_ORIGIN=https://example.com/ggbond npm run build` to set the public address used by the share card. The static build supports local races and the track editor, and keeps personal best times on the device.

Live radio needs a network connection. New York's public music station connects directly to WFUV's origin; the three CNR channels load their playlists and segments from `/live/<channel>/index.m3u8` at the current domain's root. Local preview and the project's Cloudflare Worker both provide this route. When hosting `dist/` on its own, serve `/live/` from the site's root, for example `https://gordanlee.cn/live/yyzs/index.m3u8`. If every live station is unavailable, the game returns to its original score.

### Credits and license

- With special thanks to the open-source Swingverse project. The game code and the original project's artwork are under the MIT License. [Swingverse](https://swingverse.app/) · [LICENSE](LICENSE)
- See the [character asset notes](art/people/ayaka/README.md) for the current character model and skeleton sources.
- Manhattan data comes from NYC Open Data; landmark and brand marks belong to their respective owners. [NYC Open Data terms](https://opendata.cityofnewyork.us/overview/#termsofuse) · [Map data](data/island/) · [Signage assets](art/landmarks/README.md)
- The legacy nickname filter word list comes from Shutterstock's list under CC BY 4.0. [Word list](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) · [License](https://creativecommons.org/licenses/by/4.0/)
