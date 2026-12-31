# GTA-蜘蛛侠客行

一款在浏览器里玩的 3D 城市摆荡游戏。你可以从日落城的塔顶跃下，借蛛丝在楼宇间摆荡，飞越河面和桥梁，也可以在曼哈顿的街道与天台间寻找自己的路线。

![GTA-蜘蛛侠客行实机演示](docs/gameplay.gif)

原版 Swingverse 的城市画面：

[![从布鲁克林的楼顶跃向夕阳](docs/swingverse-screenshot.jpg)](https://swingverse.app/)

[![在城市楼宇之间摆荡](docs/swingverse-preview.webp)](https://swingverse.app/)

## 玩法

- **自由探索**：在日落城和曼哈顿之间切换，在地图上查找医院、公司和门店，选中地标后可穿越到附近。
- **天台竞速**：沿检查点跑完赛道，挑战本地最佳用时。
- **赛道编辑器**：布置起点与检查点，把赛道保存为本地草稿并随时试跑。
- **直播电台**：首次点击或按键后依次尝试纽约公共音乐电台（WFUV）、音乐之声、中国之声、经济之声。小地图下方、暂停菜单或按 `U` 可打开调谐器；拖动刻度、按方向键或选预设换台，也可选游戏原声。

电脑端用 **WASD** 移动、**Shift** 冲刺、**空格**跳跃、按住 **E** 摆荡，按 **N** 打开大地图，按 **Esc** 查看完整操作。支持手机触屏和手柄。

## 技术

- **JavaScript、Three.js、WebGL 2**：绘制开放城市、角色动画与光影，结合实时碰撞和摆荡物理。
- **Web Workers、glTF、Meshopt**：后台解包地图数据，压缩场景与角色资源。开局加载当前城市，另一张地图在切换时加载。
- **Web Audio**：播放动作音效、城市环境声与游戏原声。
- **Vite、Service Worker**：生成静态产物，缓存已访问的游戏资源。检测到新版本时，游戏右下角会显示刷新按钮。

## 本地运行

需要 Node.js 24、支持 WebGL 2 的浏览器，以及带 `libmp3lame` 的 FFmpeg。首次构建还需要 Blender 5.2 和 ImageMagick 来准备角色模型。

从 Renderpeople 下载 `rp_carla_rigged_001_FBX.zip` 和 `rp_nathan_animated_003_walking_FBX.zip`，放在同一目录，然后运行：

```sh
npm ci
ARCHIVES=/path/to/renderpeople-zips
BLENDER=/path/to/blender
mkdir -p out/scans
"$BLENDER" -b -noaudio -t 4 --factory-startup --disable-autoexec --python-exit-code 1 \
  -P scripts/rig.py -- "$ARCHIVES" out/scans
npm run pack
npm run sound
npm run dev
```

打开 <http://127.0.0.1:4173/>。已有产物时，运行 `npm run preview` 即可预览。

## 构建与部署

```sh
npm run build
```

构建输出到 `dist/`。GitHub Pages 从 `main` 分支根目录发布，线上地址：<https://lishuaixingnewbee.github.io/ggbond/dist/>。将目录内容放到其他静态站点根目录或子目录也可运行。地图使用 `#/sunset` 和 `#/manhattan` 两条哈希路由，无需配置服务器路由重写。Service Worker 在 HTTPS 和本地回环地址上生效；部署时为 `sw.js` 设置 `Cache-Control: no-cache`，让浏览器及时发现更新。

可以通过 `SITE_ORIGIN=https://example.com/ggbond npm run build` 设置分享卡片使用的正式地址。静态构建支持本地竞速与赛道编辑，个人最佳成绩保存在本机。

直播电台需要联网。纽约公共音乐电台直接连接 WFUV 的源站；央广三个频道从当前域名的根路径 `/live/<频道>/index.m3u8` 加载播放清单和分片。本地预览和项目的 Cloudflare Worker 都提供此路由。单独部署 `dist/` 时，由站点在域名根路径提供 `/live/`，例如 `https://gordanlee.cn/live/yyzs/index.m3u8`。直播全部不可用时恢复游戏原声。

## 鸣谢与许可

- 特别鸣谢开源项目 Swingverse。游戏代码与原项目画作遵循 MIT 许可证。[Swingverse](https://swingverse.app/) · [LICENSE](LICENSE)
- 角色模型需按 Renderpeople 的条款自行获取。仓库包含角色处理脚本。[免费模型](https://renderpeople.com/free-3d-people/) · [使用条款](https://renderpeople.com/general-terms-and-conditions/)
- 曼哈顿数据来自纽约市开放数据；地标品牌标识归各自权利人所有。[NYC Open Data 条款](https://opendata.cityofnewyork.us/overview/#termsofuse) · [地图数据](data/island/) · [招牌素材](art/landmarks/README.md)
- 旧版昵称过滤词源自 Shutterstock 的词表，采用 CC BY 4.0。[词表](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) · [许可](https://creativecommons.org/licenses/by/4.0/)
- 可选角色制作脚本使用 MPFB 2（相关素材为 CC0 1.0）和 ICT Face Model（MIT）。[MPFB 2](https://github.com/makehumancommunity/mpfb2) · [ICT Face Model 许可](https://github.com/ICT-VGL/ICT-FaceKit)
