---
title: AI 代码视频制作：技术体系、创作者案例与 Codex 生产工作流
subtitle: 镜头选型、实现与验证参考｜2026-11-24 技术辅助版 v2.1
---

# AI 代码视频制作：技术体系、创作者案例与 Codex 生产工作流

**适用范围**：产品宣传片、UI / SaaS 演示、3D 卡通短片、动态信息图、代码可视化、科普解释动画、音乐可视化。  
**定位**：按镜头查阅技术选型、实现与验证。项目从[制作与验收流程](制作与验收流程.md)开工，App/Web 宣传片可结合[软件产品宣传片设计与制作参考手册 v1.1](软件产品宣传片设计与制作参考手册_v1.1.md)确定内容、风格和审片标准。  
**资料核查日期**：2026 年 11 月 23 日（v2：加入开源风格库、HyperFrames、独立 Blender 路线与真实工程案例）。本文引用的公开作品、技术文档和项目链接见末尾索引。  
**范围说明**：最初提及的 B 站 BV1VXsU6bEx3 未能直接读取视频本体或完整字幕，因此本文**不宣称复述该视频的讲述内容**。创作者案例基于可核查的公开页面、视频说明、源代码或作者流程资料；对未经披露的幕后步骤，仅给出可借鉴的设计推论。

## 01｜一页结论：最实用的思路

**核心定义**：代码视频是把画面、时间轴、物体状态、音频和渲染过程通过代码控制，让每一帧可复现、可修改、可批量生成的视频制作方式。它不是“AI 自动生成电影”，也不是只能做代码滚动、文字弹跳。

[制作与验收流程](制作与验收流程.md)提供开工说明与五阶段主流程。本文第 3 节供按镜头选型，第 4 节对应各阶段的工程产物与验证方法。

**六条优先原则**：

1. **先查成熟案例、风格和组件，再决定是否自己写**。根据视频类型检索开源仓库、原始提示词、Skills、合法资产及官方实现，优先评估复用、改造、从零实现。
2. **先选表现形式，再选技术**。文字 / UI 不必动用 Blender；真实空间叙事也不应只靠 CSS 平移假装 3D。
3. **用代表性样片提早验证**。优先挑选能体现成片质感或最容易返工的镜头，验证动作、性能、界面可读性或空间效果。
4. **把镜头变成状态机**。至少记录开始状态、主要变化、结束状态；复杂动作拆关键姿势与过渡。
5. **代码、素材与镜头分离**。角色和场景统一复用，画面与运动可分别修改；已验收镜头尽量冻结。
6. **所有动画与帧号绑定**。避免基于随机运行时、系统时间或连续物理模拟造成的跳帧、闪烁与不可重复。


**选型不是固定套装**：动态文字与产品 UI 通常用 **Codex + Remotion**，也可选 **HyperFrames（HTML 动画 → 视频）**；3D 可选 **Blender 独立建模/动画/渲染**，也可用 **Blender 制资产 → Three.js / R3F 做空间调度 → Remotion / FFmpeg 合成**。应由镜头目标、现有资产、画质、渲染成本决定，而不是强行把全部工具串起来。[S01][S03][S05][S28][S33]

## 02｜代码视频究竟有哪些类型

| 类型 | 典型成片 | 最合适的实现工具 | 技术风险 |
|---|---|---|---|
| 动态文字与信息卡 | 标题、金句、排行榜、短视频片头 | Remotion + React / CSS / SVG | 排版廉价、节奏单一 |
| 产品 / 软件演示 | 真 UI、点击与滚动、设备中的界面 | 真实操作画面、截图分层或产品界面组件动效 | UI 与真实产品不一致 |
| 数据叙事 | 数字增长、地图轨迹、3D 排名 | D3 / SVG / Remotion + Three.js | 信息密度大、图表误导 |
| 2D 创意编程 | 粒子、生成艺术、流线、噪声 | p5.js / Canvas / WebGL / Motion Canvas | 难以兼顾叙事与可读性 |
| 数学 / 科普动画 | 公式演进、图形证明、概念推演 | Manim / Motion Canvas | 画面精美却解释不清 |
| 3D 卡通短片 | 角色表演、家具 / 物件、机械动作 | Blender + Three.js / R3F | 角色动作僵硬、资产管理复杂 |
| 程序化视觉特效 | 分形、光线步进、场景变形 | GLSL / Shader / WebGPU / Blender | 计算性能、调试成本高 |
| 混合电影式短片 | 代码图形 + 视频素材 + TTS + SFX | Remotion + 预渲染片段 + FFmpeg | 素材风格不一致、衔接突兀 |

**避免误区**：Remotion 是视频编排 / 帧级渲染核心，并不等于 3D 建模软件；Three.js 是实时 3D 图形引擎，并不自带完整视频剪辑工具；Blender 能输出高质量镜头，但批量文字、字幕与多版本合成通常由其他工具处理更灵活。[S02][S03][S04]

## 03｜技术选型与组合路线

### 3.1 优先级与边界

| 工具 / 组件 | 核心能力 | 何时使用 | 何时不必使用 |
|---|---|---|---|
| **Codex** | 组织实现、改代码、运行命令、写脚本、检查工程 | 从策划文件到可执行项目的工程层 | 不能替代最终审美与验收 |
| **Remotion** | React 画面、精确时间轴、渲染 MP4、字幕音频 | 大多数可编程视频的编排中心 | 不负责复杂 3D 建模本身 |
| **Three.js + R3F** | 3D 场景、灯光、材质、相机、模型动作 | 真 3D、角色 / 设备、空间运镜 | 纯信息卡和普通字幕 |
| **Blender / bpy** | 建模、绑定、几何节点、动作烘焙、相机/灯光、独立渲染 | 复杂角色、微缩场景、精细卡通 / 写实 3D | 纯二维信息卡 / UI 时 |
| **HyperFrames** | HTML/CSS/JS 作为视频源，帧级 seek、预览与导出 | 熟悉网页动画或希望复用现有 Web 组件时 | 已有稳定的 Remotion 工程无须硬迁移 |
| **GSAP / Anime.js / Tween.js** | 时间轴、插值、缓动与 SVG / DOM 动画 | 精确 UI 转场、动态图表、品牌动效 | 单纯静态图无需额外库 |
| **TSL / 程序化纹理** | 在 Three.js 中以节点 / 着色器生成材质效果 | 特殊材质、动态噪声、生成艺术 | 常规家具木纹、普通文字动画 |
| **Rapier / Ammo.js** | 刚体与碰撞模拟 | 复杂可计算的碰撞与堆叠 | 预设关键帧足以表达动作时 |
| **SuperCollider / Web Audio** | 程序化合成音效或音乐 | 音画联动、实验性音乐视频 | 使用现成授权音效即可的普通广告 |
| **Motion Canvas** | TypeScript 生成器式 2D 动画 | 图形解释、工程 / 科普可视化 | 重三维写实镜头 |
| **Manim** | Python 驱动数学对象与转换 | 数学、算法、抽象概念 | 复杂角色表演、产品 UI |
| **p5.js / Canvas** | 快速生成 2D 视觉实验 | 粒子、随机艺术、噪声、视觉原型 | 复杂多轨道成片管理 |
| **Shader / GLSL** | 像素 / 材质级特效、程序场景 | 分形、能量、流体感、转场 | 仅需普通 SVG 动画时 |
| **Playwright** | 自动操作真实网页、截图 | 真实 SaaS 过程、功能证据 | 不要凭假页面替代产品证据 |
| **FFmpeg** | 转码、拼接、响度、压制、检查 | 最终交付和中间素材转换 | 不能代替导演和分镜 |

### 3.2 根据镜头需要组合工具

先确定画面从哪里来，再选择时间轴、渲染和合成工具。真实产品既可直接取景，也可让原生组件在受控演示数据下参与动画。前者优先用于记录关键操作与实际结果，后者便于精确控制画面和转场。

| 画面来源与做法 | 技术组合与验证重点 |
|---|---|
| 真实操作画面 | 用 Playwright 或真机采集实录，必要时记录关键控件的坐标与事件帧。在剪辑软件或 Remotion 中安排光标、取景和停留。 |
| 截图分层与视差 | 从实际页面获取状态截图，按图层做透视、遮罩或视差，再交给 Remotion 或 HyperFrames 编排和配声。检查裁切、层级与正文可读性。 |
| 产品界面组件动效 | 复用产品源码中的组件、图标和样式。React 组件可用 Remotion 编排，HTML/CSS 结构可用 HyperFrames 编排。组件的演示状态与真实操作结果对照。[S01][S28] |
| 二维图形与文字 | React/CSS/SVG 可在 Remotion 中按帧编排。HTML/CSS/SVG/Canvas 可交给 HyperFrames 逐帧渲染，已有 GSAP 或 Anime.js 时间轴也可先验证按时刻定位。适用于片头、文字、信息卡、图表和二维转场。[S28][S29][S30] |
| 实时空间渲染 | 用 Blender 制作角色、道具和骨骼动画，经 GLB/glTF 导入 Three.js/R3F，控制空间布局、相机及群体运动。检查材质、动作、色彩与时间轴一致性。[S03][S04][S05] |
| 离线空间渲染 | 用 Blender Python（`bpy`）控制建模、灯光、动作和相机，由 EEVEE 或 Cycles 输出帧序列，再用 FFmpeg 合成声音、字幕及成片。适用于复杂角色和微缩景观。[S33][S34][S35] |
| 程序化可视化 | 用 Manim、Motion Canvas、p5.js、Shader 或 Three.js 生成算法、粒子、分形或模拟镜头，再按工程需要合成。 |
| 混合合成 | 将真实界面、二维图形和预渲染空间镜头放在统一时间轴上，用 Remotion、HyperFrames、剪辑软件或 FFmpeg 交付。先核对画幅、帧率、色彩和音画衔接。 |

二维和界面镜头优先选择能保持文字与状态清晰的做法。需要检验空间镜头时，可用同一动作比较实时与离线渲染的画质、返工成本和预览速度。

## 04｜主流程中的工程产物与验证

五个阶段及可复制的开工说明见[制作与验收流程](制作与验收流程.md)。下表给出各阶段常用的工程记录，文件可按项目规模合并。

| 主流程阶段 | 工程记录示例 | 验证重点 |
|---|---|---|
| 定简报 | `creative_brief.md` 中的目标画幅、时长、交付渠道和可用版本 | 核对素材、发布规格与工作环境。 |
| 定创意与分镜 | 参考与复用评估、带时长分镜、视觉规范、带来源与授权信息的素材清单 | 每镜的主体、动作、机位和转场能落实到可获取资产。商业片结合代表性风格帧与带节奏的动态分镜核对全片基调。 |
| 做代表性样片 | 3–5 秒 `pilot.mp4`、关键帧和简短验证记录 | 从动作、画面可读性、渲染稳定性或性能中选重点，用代表性镜头验证。 |
| 逐镜制作与粗剪 | 独立镜头组件、共用时间轴、配音或音效事件表、`rough_cut.mp4` | 单镜可预览。局部修改后复核相邻镜头和音画衔接。 |
| 验收交付 | 成片、源工程、锁定依赖、素材记录、验证记录及 README | 核对实际交付规格、内容和音画，复跑关键渲染命令。 |

局部返工可只重渲染受影响的镜头及其前后切点。工程已使用版本控制时，可记录已审核版本和主要改动。

### 4.1 分镜卡的最小字段

- `id / duration / fps`：镜头编号、持续帧数、帧率。
- `goal`：这个镜头让观众看懂什么，而非“画面里有什么”。
- `start → action → end`：三个状态；复杂角色再细化 pose、trajectory、look-at、collision。
- `camera`：构图、机位、焦距感、推拉 / 轨迹、切镜方式。
- `assets`：引用哪些稳定的现有模型与素材。
- `visual_rules`：颜色 / 灯光 / 层级 / 安全区，哪些东西不许改变。
- `sound / transition / validation`：音效触发点、与下镜头衔接、截图验收点。

### 4.2 代表性样片验证方法

选能决定成片质感或最容易返工的一段。功能演示样片可验证一次点击、焦点转换和结果停留，同时核对真实界面。商业软件宣传片样片在同一镜头内验证品牌构图、界面辨识度及真实结果，审片标准见[软件产品宣传片设计与制作参考手册](软件产品宣传片设计与制作参考手册_v1.1.md)第 3 节。空间样片可验证一段接触、遮挡或运镜，同时检查性能与材质。若另有独立风险，可对相应镜头单独抽检。

## 05｜让视频不像“AI 拼接动画”的视觉与导演方法

### 5.1 先确定视觉语言

- **构图**：每镜只有一个视觉主语；首帧 1 秒内识别主体，避免多个亮点抢注意力。
- **景别**：全景交代关系、中景表现动作、特写突出关键改变；不要全片固定一个视角。
- **层级**：前景遮挡 / 中景主体 / 远景环境；2.5D 可用分层位移模拟景深。
- **色彩**：1 个主品牌色 + 1–2 个辅助色；亮度、材质粗糙度与阴影统一。
- **类型控制**：卡通 3D、低多边形、黏土、扁平矢量、科技 HUD 是不同语言，不可无意混搭。
- **动画原则**：预备动作（anticipation）→ 主动作 → 缓冲 / 反弹 → 余势；不用每个元素都弹跳。
- **切镜**：动作完成切、运动方向匹配切、画面形状匹配切、音乐重拍切优先于无意义花哨转场。
- **声音**：画面强调的重物、机械碰撞、按钮确认，使用同步 SFX 能明显改善重量感。

### 5.2 从风格库开始，但不要照搬样片

- **Lemo-Opuscar（99 种风格、15 个类别；统计以仓库当前状态为准）**：先看各风格 demo 与 `STYLE.md`，选择 1–2 种接近目标的视频语言，再抽取配色、造型、阴影、景别和镜头节奏；可建立自己的风格资产库。它是社区风格工具箱，**不是通用 3D 视频引擎**。[S31]
- **Opus 视频提示词与案例库**：学习原作者怎么描述画面、限制条件和镜头，而不是直接复制同一个主题；某些案例只公开片段、提示词，不能视为“完整复刻工程”。[S32]
- 建议把参考拆成：`外观参考 / 镜头参考 / 动作参考 / 技术实现参考` 四项；不同参考可以组合，但先检查相互是否冲突。
- 素材 / 风格复用需要检查许可证；看得到源码不等于拥有视频、角色、配乐、Logo 的商业使用权。

### 5.3 可以被代码精确实现的动效技巧

| 技巧 | 实现思路 | 最适合 |
|---|---|---|
| 动态排版 Kinetic Type | 字词分组、遮罩 Reveal、字距与位置关键帧 | 开场钩子、结论 |
| 2.5D Parallax | 将素材切图为多深度层，分别随虚拟相机移动 | 产品截图、照片 |
| Match Cut | 相邻镜头主体轮廓 / 位置 / 运动方向一致 | 复杂转场、叙事加速 |
| Morph / Shape Transform | SVG 路径插值、顶点或形状映射 | 信息转义、Logo 变化 |
| Motion Blur / Trails | 渲染采样模糊、拖尾、残影 | 高速移动和转场 |
| 群体实例化 | 复用网格、随机但确定性的运动偏移 | 大量小人物、照片堆 |
| 物理感 | 缓动曲线 + 接触点 + 反弹，不一定真实物理求解 | 轻量机械、卡片掉落 |
| 程序化粒子 | 规则驱动的位置、速度与生命周期 | 爆发、聚合、粉尘 |
| Shader 转场 | 噪声、扫描、像素溶解、液态扰动 | 科技片头 / 风格化 |
| 音乐驱动 | 获取波形 / 频谱或预先标注节拍驱动参数 | 音乐可视化、高潮 |
| 数据参数化 | 将数据映射到高度、颜色、轨迹、计数器 | 榜单、销售、时间线 |
| 空间错觉 | 真实页面截图叠入 3D 设备、灯光与相机 | SaaS 介绍、产品发布 |

**值得尝试的“奇特创意”**：把文件堆增长直接映射到城市天际线；让鼠标光标变成主角并“掉进”网页；把排行榜数字做成真实可攀爬的塔；用流水线将杂乱图片像产品一样清洗、裁切、打包；把视频镜头设计为不停穿越同一对象的 match cut；把音频频谱变成空间建筑；用分形 / 体积几何产生不可能的空间。[S12][S14][S15]

## 06｜七类技术实现细节与注意点

### 6.1 Remotion：一切都必须与时间轴绑定

- 按镜头拆 `Shot01`、`Shot02` 组件，由主时间轴拼接；共享 `theme / tokens / assets`。
- 用帧号、时间插值与弹簧曲线描述动画，组件应能**直接渲染任意帧**。
- 需要随机效果时使用固定 seed，禁用会因重复渲染而改变的 `Math.random()` / `Date.now()` 驱动。
- 图片、字体、音频、视频必须等加载完成后再捕捉帧；复杂渲染要验证没有闪烁。
- 不同平台输出通过**版本参数**管理，而不是复制多个内容分叉的工程。
- 对 3D 内容优先参考 `@remotion/three` / `ThreeCanvas`，在 R3F 场景里按 `useCurrentFrame()` 更新动画，不直接使用自由运行的 `useFrame()` 作为最终视频时钟。[S02][S03][S06][S07]

### 6.2 Three.js / Blender：把“动作”与“场景”分开

- 角色分为 **模型（mesh）/ 材质（material）/ 骨骼或关节（rig）/ 动画片段（clip）**，不同镜头只引用。
- 复杂手部、走路、爬梯子、搬运：优先使用骨骼动画或明确关节关键帧；仅移动整个角色根节点通常不自然。
- 导出统一坐标、缩放、原点、朝向的 GLB；检查材质颜色空间、透明度与法线。
- 群体角色与大量图片优先共享几何体和纹理；尝试 `InstancedMesh`，但复杂骨骼群体需单独评估。
- 使用真实物理引擎前先问：是否必须求解？视觉动画更适合直接编排；若要物理模拟，建议固定步长并**烘焙结果为每帧可访问的轨迹**。
- Blender 的场景建模、动画、几何节点和命令行渲染可作为资产 / 镜头流水线的一部分；不要强行用一个软件承担全部合成。[S04][S05][S08][S09]

### 6.3 Blender 两种制作方式：独立成片与联合制作

**独立成片**（适合复杂卡通/写实 3D）：Codex 通过 `bpy` 设置场景、模型、灯光、材质、相机、动画与输出；用 Blender 在后台渲染帧序列，再由 FFmpeg 合成音频、字幕和最终视频。建议保留 `.blend` 和可重复执行的 `scripts/*.py`，不要只留 MP4。Blender 支持 Python API 与命令行后台渲染。[S33][S34]

**联合制作**（适合网页内容与重复 3D 群体互动）：Blender 主要负责可复用模型、骨骼与动作片段；导出 GLB/glTF，在 Three.js 中按帧更新位置、相机和播放时间；字幕及最终音轨交给 Remotion / FFmpeg。先做 1 个模型的导出兼容测试再批量做资产。[S03][S04]

**选择标准**：追求统一 3D 电影式光照与角色细节，且不需实时网页复用，优先考虑 Blender 独立渲染；镜头需要大量对象程序化调度、与 UI 融合、实时快速改参数，考虑混合路线。两者均可全程由 Codex 编写与运行脚本，不要求人工逐帧摆动作。

### 6.4 HyperFrames 与网页动画：任意帧可定位

- HTML / CSS / JavaScript 可成为直接生成视频的源工程；HyperFrames 提供本地 CLI、帧预览、渲染与面向 Agent 的 Skills；不是简单“云端一键成片”工具。[S28][S29]
- GSAP Timeline 的 `seek()`、Anime.js Timeline 的 `seek()` 可将动画定位到指定时间；但仅有 seek API **不自动保证** 物理、粒子和异步素材完全可重现，仍需定点抽帧验收。[S30]
- CSS/GSAP 动效适合窗口、卡片、字幕、科技图标和网页包装；真实人物表演或复杂三维交互不要用大量 DOM 元素生硬模拟。
- 跨工具迁移需先验证视觉一致性、音画时间、字体、材质和依赖；已有成熟 Remotion 项目不因工具新就必须迁移。

### 6.5 物理 / 程序材质 / 声音：只为镜头需求引入

- **Rapier / Ammo.js** 解决需要计算的碰撞与重力；可直接编排的动作仍优先关键帧，避免物理仿真造成逐帧随机访问不一致。
- **TSL / 程序化纹理** 用于场景变化、动态噪声与特殊材料，要求检查 Three.js / WebGPU 兼容、渲染环境与性能；不要误把其当作通用视频框架。[S36]
- **SuperCollider / Web Audio** 在音乐可视化、原创算法音效时有意义；普通短视频用授权音效与 BGM 通常成本更低。

### 6.6 UI / 真实产品画面：保留证据链

- 用 Playwright 打开**真实可运行页面**，固定分辨率、数据状态、字体加载、颜色主题、滚动位置，再截图或录制。
- 展示实际功能时，真实 UI / 功能演示优先；做抽象概念段落时允许模拟 UI，但必须区分，不能伪装成已上线功能。
- 真实截图可叠加聚焦框、点击波纹、局部放大、设备透视；与 3D 场景混合时预先定义裁切、安全边距和阴影。
- 处理隐私、账号、用户信息；勿把未经授权的第三方品牌、声音、视频素材直接用于商业发布。[S10][S17]

### 6.7 导出 / 音频：用可量化标准检查

- 开发：先做定点关键帧 → 低清片段 → 粗剪；高清渲染只在主要视觉确定后执行。
- 完成：确认音轨长度、画面总帧数、视频像素格式、编码、分辨率、尺寸、首尾黑帧、字幕是否被平台 UI 遮挡。
- 音频分离声道：旁白、BGM、SFX 独立管理；需要时做 ducking（旁白出现时压低背景音乐）。
- 利用 FFmpeg 批量抽帧、拼接、检查时长、转码；可以统一为 MP4 / H.264 / AAC / `yuv420p` 的常见交付组合，但仍应核对平台要求。[S11][S18][S19]

## 07｜真正值得研究的创作者、著名作品与制作方法

> **标记说明**：“公开证实”指作者明确公开的代码 / 流程 / 视频信息；“可借鉴推论”是把其呈现方法提炼为可操作的制作建议，不能当作作者亲述流程。

### 案例 A｜3Blue1Brown：How I animate 3Blue1Brown（Manim）

**看什么**：数学知识如何通过对象、路径、变换与相机移动变得直观。  
**公开证实**：作者 Grant Sanderson 发布了动画工作流演示与 `3b1b/videos` 源码；其实际使用的是自有 `3b1b/manim`，**不是完全相同的 Manim Community Edition**。源码 README 还详细解释了交互模式、从某个代码行恢复场景、`checkpoint_paste()` 和局部预览的思路。[S12][S13]  
**最值得学**：**可恢复的中间状态 + 局部快速预览**，让长动画只改一个变化，不从第 0 帧重跑；每个抽象概念要能对应一个清晰可变形的视觉对象。  
**原始视频**：https://www.youtube.com/watch?v=rbu7Zu5X1zI  
**作者代码**：https://github.com/3b1b/videos

### 案例 B｜The Coding Train：Ray Casting 2D / Rendering Ray Casting

**看什么**：用少量几何对象（光线、线段、交点）一步步构造“看见 / 遮挡 / 伪 3D”的效果。  
**公开证实**：官网把 #145（2D 光线投射）和 #146（类似早期 Wolfenstein 的 3D 视野可视化）列为连续 Coding Challenges，工具为 p5.js / Processing 体系。[S14]  
**最值得学**：先让观众理解一条规则，再让规则演化成复杂画面；**视觉效果本身就是内容**，而非仅给代码配图。  
**作品页**：https://thecodingtrain.com/challenges/145-ray-casting-2d/ 及 https://thecodingtrain.com/challenges/146-rendering-ray-casting

### 案例 C｜Sebastian Lague：Coding Adventure: Simulating Fluids

**看什么**：粒子如何从无意义的运动逐渐形成可信的水流，如何把性能优化也做成剧情。  
**公开证实**：视频介绍声明使用 Unity、C#、HLSL；视频章节覆盖重力碰撞、密度、压力、空间网格、问题排查、三维化等。[S15]  
**最值得学**：**实验型叙事**：提出问题 → 第一版效果 → 发现缺陷 → 修正 → 突然出现令人惊喜的视觉变化；开发困难也可成为故事张力。  
**原始视频**：https://www.youtube.com/watch?v=rSKMYc1CQHE

### 案例 D｜CodeParade：Marble Marcher

**看什么**：球在不断演化的分形表面上滚动，几乎不存在传统游戏地形资产。  
**公开证实**：作品描述使用实时 ray marching 和分形物理 / 碰撞系统产生程序化场景。[S16]  
**最值得学**：**用算法生成世界，而不是画好每一帧**；当内容需要极其独特的场景时，shader、距离场和程序化几何比囤模型素材更有辨识度。注意技术难度明显高于普通宣传片。  
**原始视频**：https://www.youtube.com/watch?v=9U0XVdvQwAI

### 案例 E｜Remotion 官方：Create motion graphics with AI（2026）

**看什么**：真正的 AI 代码视频入门路径。  
**公开证实**：官方视频章节按“安装环境 → 初始化项目 → Agent 创建视频 → 细化 composition → 成片”展开，官方文档同步给出 `create-video`、`remotion skills add` 和 Studio 的步骤。[S01][S20]  
**最值得学**：AI 先搭原型，再针对视觉层次、文字和节奏修正，而不是把第一版当作完成。  
**原始视频**：https://www.youtube.com/watch?v=5NRAOnKc3c8

### 案例 F｜Remotion Prompt Showcase：3D 游戏销量排行榜

**看什么**：把“TOP 20 游戏销量”变成可以环绕与攀升的 3D 塔，虚拟相机沿排名由后向前穿梭。  
**公开证实**：官方展示了创作者的原始 Agent 提示词，要求 Remotion + React Three Fiber、1920×1080 / 60fps、立柱高度映射销量、相机沿各排名上升并停留。页面标注所用 Agent 为 Claude Code。[S21]  
**最值得学**：**数据 → 物理尺度 → 空间行进 → 镜头叙事**，信息图不只是平面柱状图；但必须保证真实数据和比例说明。  
**作品与提示词**：https://www.remotion.dev/prompts/threejs-top-20-games-sold-ranking-1

### 案例 G｜Remotion Prompt Showcase：Presscut 产品演示

**看什么**：创作者试图让一段产品演示像创始人面对客户介绍软件，而非流水账地念功能表。  
**公开证实**：页面保存的提示词明确要求参考真实营销首页、React 组件还原 UI、用简练语言呈现，并在实现前**追问关键内容 / 视觉偏好**。[S22]  
**最值得学**：将视频脚本写成“用户问题—操作演示—实际结果”，以功能证据为主，不要把炫技转场放在体验之前。  
**作品与提示词**：https://www.remotion.dev/prompts/product-demo-for-presscut

### 案例 H｜Remotion Showcase：SuperMotion / Hackreels / Banger Show

**看什么**：同一编排引擎支持三种不同成片：屏幕录制 + 设备 / 缩放、代码差异动画、音乐视觉。[S23]  
**最值得学**：**先定义稳定的模板，再把变动内容参数化**。当每周都要产出产品更新视频，减少每次从零做转场与排版的成本。  
**官方作品集合**：https://www.remotion.dev/showcase

### 案例 I｜video-shotcraft：镜头配方库 + 可编辑成片

**看什么**：把片头、页面展示、景深、卡点剪辑、音效、片尾拆成可复用“镜头配方”；项目包含预览图库和模板，并探索可编辑剪映输出。[S24]  
**公开证实**：原仓库在 2026 年页面显示多种镜头配方、motion previews 与独立工作台；具体数量会随版本变化。它是**社区项目**，不是 Remotion 官方核心功能。[S24]  
**最值得学**：选镜头如选成熟组件，先看预览再引用配方；复杂视觉需求不必从空白 div 开始。
**项目仓库**：https://github.com/Vincentwei1021/video-shotcraft

### 案例 J｜CodexVideo / BrewReel：流程参数化而不只是画面参数化

**看什么**：从 brief / 人群 / 痛点 / hook 到脚本、证据镜头、素材、配音、合成、审查，哪些阶段可以使用固定规则。  
**公开证实**：CodexVideo 项目明确公开多阶段 pipeline 与审批关卡；BrewReel 选择让语言模型只编排结构化故事板，再由既有组件负责合成。[S25][S26]  
**最值得学**：让 Agent 负责**选择成熟制作积木**，而非每条视频都重新发明底层渲染逻辑。注意这类开源项目质量、依赖及许可证须单独审查。  
**源码**：https://github.com/tengbot/codexvideo 和 https://github.com/Finderchangchang/brewreel

### 案例 K｜Lemo-Opuscar：把视觉风格做成可复用制作系统

**看什么**：不同风格为什么看起来不一样，以及风格 prompt、示例成片与实现代码如何相互对应。  
**公开证实**：仓库展示 99 种可用风格、15 个类别，每种具有示例影片与风格说明；数量随项目迭代可能变化。[S31]  
**最值得学**：把风格沉淀为可检索资产，而不是每次只写“高级、电影感”；先挑基线，再调整视觉规范和故事。  
**样片/风格库**：https://lemomo-ai.github.io/lemo-opuscar/ ｜ **源码**：https://github.com/lemomo-ai/lemo-opuscar

### 案例 L｜I'm Upping My P(doom)：从歌曲到完整的代码 MV

**看什么**：歌词与音乐结构、镜头时间轴、画面调度如何统一。  
**公开证实**：作者公开了概念、歌词对齐 / 音频分析、画面场景和渲染项目，说明了与 Claude Code 协作的流程。[S37]  
**最值得学**：音乐是时间基准，镜头按节拍和段落安排；将音乐分析、镜头资产、帧渲染分离，支持独立调整场景。  
**源码与说明**：https://github.com/mexicat/pdoom-video

### 案例 M｜ClaudeAnimationBase：角色表情 / 动作先资产化

**看什么**：手绘笔刷、固定角色外形、动作库和自动化渲染方式。  
**公开证实**：仓库以 p5.js + p5.brush 构建角色动画基础工程，带表情、动作和给编程 Agent 的制作说明。[S38]  
**最值得学**：预定义角色形象和动作模板，避免同一角色在不同镜头反复变形。  
**源码与指导**：https://github.com/JohnHeibel/ClaudeAnimationBase

### 案例 N｜Blender Python 桌面微缩 MV：不借助 Three.js 直接完成 3D 代码视频

**看什么**：微缩场景、玩具角色、桌面道具、电影感灯光与镜头。  
**公开证实**：作者公开了使用 Blender EEVEE 和 Python 脚本实现音乐视频的工程，附渲染所需信息；这是**真正的 Blender 独立渲染参考**。[S35]  
**最值得学**：对 3D 质感优先的短片，先用 Blender 在离线渲染中完成角色和镜头，再做音乐合成，不需为每一镜附加网页框架。  
**源码与作品入口**：https://github.com/IdkwhatImD0ing/claude-music-videos

### 案例阅读顺序（按你的使用场景）

1. Remotion 官方 AI 教程 / HyperFrames 示例 → 理解两种可编程渲染方式。
2. Presscut 产品演示与 3D 排行榜 → 学会让真实产品或数据成为主角。
3. video-shotcraft → 学模块化镜头配方与节奏设计。
4. 3Blue1Brown → 学可反复局部修改的制作方式。
5. Lemo-Opuscar → 学风格基线；P(doom) 音乐 MV / Blender 微缩 MV / ClaudeAnimationBase → 学完整工程、独立 3D 与角色复用；Sebastian Lague / CodeParade / The Coding Train → 学算法视觉奇观。

## 08｜历史技术案例 火柴人空间镜头

本节记录一项早期角色动画构想，供研究手脚接触、物体遮挡、群体运动和渲染对比。商业片可参考[软件发布片制作案例](软件发布片制作案例.md)和[软件产品宣传片设计与制作参考手册](软件产品宣传片设计与制作参考手册_v1.1.md)，再按当前项目简报定方向。

历史构想从繁忙的人工作业出发，经任务堆高、角色失控和机构分工，最终回到产品能力展示。下方功能为当时构想的镜头内容，实际产品能力以真实证据为准。

历史方案采用风格化卡通三维。用同一动作比较 Blender 离线渲染与 Blender 制作资产、Three.js 实时渲染的画质、修改成本和性能。复用背景、桌子与人物模型，通过物件堆积建立喜剧节奏，再切到规整的机械动作。

| 镜头组 | 建议画面 | 实施重点 | 风险 |
|---|---|---|---|
| S01 人工 | 坐凳的火柴人剪裁图片，左右两侧图片堆 | 标准化角色、手部和剪刀关键姿势 | 空挥剪刀没有接触反馈 |
| S02 堆积 | 其他火柴人高速搬来图片，开始使用梯子 | 群体复用、队列、纸堆高度与相机视线 | 图片堆穿模、遮挡主体 |
| S03 崩溃 | 主角头顶乱麻、燃烧 / 失控，以夸张方式跳起 | 情绪动画、轮廓可读性、音效峰值 | 视觉过于混乱 |
| S04 自动化 | 传送带与机械臂启动，左堆输入、右侧统一输出 | 预定义机械路径、物体运动状态机 | 各机械件动作不同步 |
| S05 六项能力 | 裁切、批量压缩、格式转换、尺寸统一、边距对齐、背景替换 | 一能力一镜头 / 图标 / 真实 UI 证据 | 演示功能不准确 |
| S06 收尾 | 拉远镜头、机器与主角同框、Logo 和简短 Slogan | 镜头缓出、品牌定格、安全区 | Logo 与主体抢注意力 |

**技术资产建议**：`Stickman.glb`（骨骼 / 关节统一）、`PaperCard.glb`、`Desk.glb`、`Scissors.glb`、`Ladder.glb`、`Conveyor.glb`、`RobotArm.glb`。大量相同图片卡片可实例化；角色群体可错峰播放动作。图片的裁切 / 压缩等变化最好配合**真实产品的输入输出示例**，避免只靠抽象动画讲不清能力。

这项构想可从 S01 和 S02 取 3–5 秒验证。检查人物脚底和剪刀接触、纸张交接和纸堆与桌面的关系，并核对搬运角色是否穿插以及机位、灯光与材质的一致性。

## 09｜Codex 项目结构与产物规范

以下结构为**推荐参考实现**，不是所有技术栈必须照搬；如果 Codex 查到现有项目已有更优结构，可先提出理由后微调。

```text
ai-code-video/
├─ docs/
│  ├─ creative_brief.md
│  ├─ reference_board.md
│  ├─ script.md
│  ├─ storyboard.md
│  ├─ style_bible.md
│  └─ qa_report.md
├─ public/assets/
│  ├─ 3d/          # glb / textures / baked animation
│  ├─ screenshots/ # real UI captures
│  ├─ images/
│  └─ audio/       # voice / sfx / music
├─ src/
│  ├─ Root.tsx
│  ├─ composition/ # edit timeline, opening, outro
│  ├─ shots/       # Shot01...ShotNN, independently renderable
│  ├─ components/  # Title, Card, Captions, overlays
│  ├─ three/       # scene, rig, camera, lighting
│  ├─ lib/         # timings, easing, seeded randomness
│  └─ data/        # shot schema, asset maps, brand tokens
├─ blender/        # optional: .blend / bpy / baked animation / render config
├─ html/           # optional: HyperFrames HTML compositions
├─ scripts/        # render, extract frames, QA
├─ output/
│  ├─ previews/
│  ├─ keyframes/
│  └─ final/
├─ package.json
└─ README.md
```

### 9.1 建议分镜数据协议（示意）

以下字段取自第 8 节的历史角色场景，可用实际项目的镜头、素材和状态替换。

```json
{
  "id": "S02",
  "title": "纸张堆高到必须爬梯子",
  "fps": 30,
  "durationFrames": 150,
  "objective": "用荒诞的堆积速度表现人工处理跟不上需求",
  "startState": "桌子左边已有一摞纸，主角坐着剪裁",
  "beats": [
    {"frame": 0, "action": "搬运角色开始入画"},
    {"frame": 45, "action": "纸堆快速增长，主体仍清晰可见"},
    {"frame": 100, "action": "出现梯子，角色上梯继续堆叠"},
    {"frame": 149, "action": "纸堆高耸，构图为下一镜头保留方向"}
  ],
  "camera": "轻微后退，保持桌面区域始终可见",
  "sharedAssets": ["Stickman.glb", "Desk.glb", "Ladder.glb", "PaperCard.glb"],
  "qaFrames": [0, 45, 100, 149],
  "status": "draft"
}
```

### 9.2 逐镜审阅记录

- 本次修改的文件清单和理由；不随意重构无关模块。
- 关键帧图片（建议至少起点、中点、终点及动作最复杂时刻）。
- 可播放的短镜头 / 粗剪视频；包含真实命令、路径和渲染参数。
- 简明 QA 结果：已通过、存在缺陷、下一步及可选改进。
- 不得仅以“代码可以运行”作为“视频视觉达标”的证据。

## 10｜技术开工信息与复现记录

可复制的开工说明见[制作与验收流程](制作与验收流程.md)。执行涉及代码或三维渲染的镜头时，可在项目记录中补充以下信息。

- 现有仓库、运行环境、依赖和素材。核对授权和原始来源，写清复用、改造或新建的理由，以及需要验证的技术假设。版本命令和库 API 按实际采用版本核对。
- 镜头实现所用的资源、相机、帧轴、颜色空间和编码参数。用固定演示数据或种子驱动逐帧动画。依赖历史状态的物理效果可先固定步长或烘焙轨迹。
- 可复现的预览、渲染和验收命令。记录实际检查的帧段、结果和问题，由复核者根据交付媒体判断画面与声音。

## 11｜验收清单：最后真正需要检查什么

用于[制作与验收流程](制作与验收流程.md)的验收交付阶段，按成片所用画面、素材和实际渠道选择检查项。

**脚本与产品**  
□ 3 秒内出现可理解的冲突 / 亮点；□ 一镜只有一个主信息；□ 展示真实能力，不夸大功能；□ 结尾品牌记忆点清楚。

**视觉与角色**  
□ 模型大小、比例、颜色不跳变；□ 光源方向基本一致；□ 人物手脚、工具、纸张接触关系自然；□ 无穿模、悬空、明显运动方向错误；□ 重要文案有足够停留时间。

**技术与视频**  
□ Blender 独立镜头可重复运行 Python / `.blend` 渲染；□ GLB 导出一致性通过；□ HTML 动画能任意 seek；□ 关键素材版权来源已记录；
□ 任意帧可以重复渲染；□ 关键帧无空白 / 闪烁；□ 帧率、分辨率、画幅符合交付目标；□ 字体和图片没有因未加载而缺失；□ 声画时间对齐；□ 音效没有突发过响或静音断层。

**传播与版权**  
□ 竖屏安全区、封面第一帧、无声观看可读性已检验；□ 第三方素材、音乐、模型和字体具有合适授权；□ 不泄露真实产品账号与用户资料；□ 源项目与各版本可复现。

**常见故障 → 优先排查**

| 故障 | 常见根因 | 优先解决 |
|---|---|---|
| 闪烁、不同机器效果不同 | 未使用确定性帧驱动、资源未就绪 | 固定 seed；帧号驱动；确保资源加载完成 |
| 人物僵硬 | 只有整体位移，无姿势与接触 | 给关键姿势 / 关节动画 / 缓冲动作 |
| 相机看不到重要动作 | 先写动作再随便摆机位 | 构图先行；为主视觉留空间 |
| 大量角色卡顿 | 重复模型和 draw call 过多 | 共享材质、实例化、分层渲染、必要时预渲染 |
| 粒子或物理一重渲染就错 | 连续模拟无法随机访问任意帧 | 固定步长、帧索引重建、轨迹缓存或烘焙 |
| 画面像 PPT | 动效仅做淡入淡出，缺少空间和节奏 | 加构图变化、遮挡、镜头语言和 SFX |
| UI 漂移或造假感 | 凭想象重绘 UI | 自动化截取真实页面，锁版本与输入数据 |
| 画面清楚但不吸引人 | 只有“功能介绍”，没有情绪变化 | 制造反差、升级、意外转折和结果 |
| 返工牵一发动全身 | 不分镜、素材和组件相互耦合 | 分镜独立、统一设计 token、冻结已验收镜头 |

## 12｜安装、Skills、工具与成本边界

### 12.1 经过官方文档核对的 Remotion 入门命令

前提：本机已安装 Node.js，终端 / 项目路径可读写；命令随版本更新，请让 Codex 在实际执行时重新核对。[S01][S02]

```bash
npx create-video --yes --blank my-video
cd my-video
npx remotion skills add
npm run dev
```

官方也提供 `npx skills add remotion-dev/skills` 等安装方式。Skills 是**技术最佳实践指引**，不会自动提供艺术指导、现成角色模型或有版权授权的音乐。应用第三方 Skill 前先检查来源、许可、依赖、是否运行外部脚本以及会修改哪些文件。

### 12.2 其他路线与可借鉴 Skill

- **HyperFrames**：https://github.com/heygen-com/hyperframes ，官方 README 提供面向 Agent 的 Skills；安装与使用须以当前仓库说明为准，优先选核心 Skills，检查是否需要在已有项目中执行。[S28][S29]
- **Blender（Codex 可控）**：https://docs.blender.org/api/current/info_quickstart.html 、https://docs.blender.org/manual/en/latest/advanced/command_line/render.html ；Codex 可通过 `bpy` 脚本建立、修改、渲染 Blender 场景，先用单帧验证环境和版本。[S33][S34]
- **Lemo-Opuscar 风格库**：https://github.com/lemomo-ai/lemo-opuscar ；先读具体风格目录和规则，不要把全部 demo 资产自动作为商用素材。[S31]
- **原始提示词与作品案例**：https://github.com/joeseesun/opus-video-prompts 、https://github.com/X-RayLuan/awesome-opus-5-5-video-prompts 。用于研究想法与技术，不直接假设每条案例都有可复现源码。[S32][S39]

### 12.3 最值得保留的资源

- **Remotion 官方 AI + Skills**：https://www.remotion.dev/docs/ai/coding-agents 、https://www.remotion.dev/docs/ai/skills
- **Remotion 3D 与动画时间轴**：https://www.remotion.dev/docs/three 、https://www.remotion.dev/docs/three-canvas
- **Remotion Prompt Showcase**：https://www.remotion.dev/prompts （有原始提示词，适合学习提需求）
- **Remotion Showcase / Resources**：https://www.remotion.dev/showcase 、https://www.remotion.dev/docs/resources （现成案例 / 社区积木）
- **Manim / Motion Canvas**：https://docs.manim.community/en/stable/ 、https://motioncanvas.io/docs/
- **Three.js / Blender**：https://threejs.org/docs/ 、https://docs.blender.org/manual/en/latest/
- **网页动画与特殊材质**：https://gsap.com/docs/v3/GSAP/Timeline/ 、https://animejs.com/documentation/timeline/ 、https://github.com/boytchev/tsl-textures 、https://boytchev.github.io/tsl-textures/
- **可选择性研究的社区工具**：https://github.com/Vincentwei1021/video-shotcraft 、https://github.com/tengbot/codexvideo 、https://github.com/GroMarketing/remotion-qa

### 12.4 成本与使用风险

- **不同框架的许可不同**：HyperFrames 仓库为 Apache-2.0，Remotion 有专门的许可条件，具体还要核对采用的字体、BGM、模型、图片与插件许可证。[S28][S27]
- **免费开源不等于所有使用均免费**。Remotion 官方许可允许个人及符合条件的小型团队在一定范围内免费商用；较大企业或某些自动化 / SaaS 场景可能涉及不同许可，请发布或商业部署前按当时的完整许可条款核对。[S27]
- **本地渲染不等于零成本**：复杂 3D、60fps、高清材质会吃 GPU / 内存 / 计算时间；云渲染和语音 / 生成素材 API 另有成本。
- **混合 AI 生成视频**只适合不需要精确几何一致性的氛围素材；角色连续动作、Logo、真实软件功能、可重复修改的镜头优先代码控制。
- **模仿学习与素材复用不同**：可以分析知名作品的镜头语言，但不能直接拿别人未授权的动画、配乐、品牌视觉用于发布。

## 13｜应优先积累的“长期资产”

比每次追最新模型 / Skill 更重要的是自己的三套库：

1. **镜头库**：片头、抽象转现实、3D 环绕、人物表演、UI 变焦、对比前后、Logo reveal，每个都有可预览样片和使用条件。
2. **角色 / 物件库**：从已验证镜头中保留可复用的角色、道具和机构，记录朝向、缩放、材质和绑定。
3. **审美与验证库**：喜欢的参考视频截图、镜头节奏标注、错误反例、验收截图、成功动效参数。每次制作复盘后存入，而非只留最终 MP4。

复盘时把可再次使用的镜头、资产、参数和验证结果补入案例或项目记录。后续项目按第 3 节选择适合素材和镜头的工具组合。

---

## 资料与案例来源索引（精选）

**官方技术文档**

- [S01] Remotion, Prompting videos with coding agents（2026-11-20 更新）｜https://www.remotion.dev/docs/ai/coding-agents
- [S02] Remotion, Agent Skills｜https://www.remotion.dev/docs/ai/skills
- [S03] Remotion, Three.js 集成与 ThreeCanvas｜https://www.remotion.dev/docs/three 、https://www.remotion.dev/docs/three-canvas
- [S04] Three.js, GLTFLoader / Animation System｜https://threejs.org/docs/pages/GLTFLoader.html 、https://threejs.org/manual/pages/animation-system.html
- [S05] Blender, 命令行渲染与 Geometry Nodes｜https://docs.blender.org/manual/en/latest/advanced/command_line/render.html 、https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/
- [S06] Remotion, random() 确定性随机数｜https://www.remotion.dev/docs/random
- [S07] Remotion, Flickering 与 frame 同步｜https://www.remotion.dev/docs/flickering
- [S08] Three.js, InstancedMesh｜https://threejs.org/docs/pages/InstancedMesh.html
- [S09] react-three-rapier, 固定步长与物理模拟｜https://pmndrs.github.io/react-three-rapier/
- [S10] Playwright, Screenshots｜https://playwright.dev/docs/screenshots
- [S11] FFmpeg, Filters / loudnorm / concat｜https://ffmpeg.org/ffmpeg-filters.html
- [S17] Remotion, Captions｜https://www.remotion.dev/docs/captions
- [S18] Remotion, Audio / Volume｜https://www.remotion.dev/docs/audio/volume
- [S19] Remotion, Rendering API / CLI｜https://www.remotion.dev/docs/api

**创作者与视频（优先观看）**

- [S12] 3Blue1Brown, How I animate 3Blue1Brown（作者本人）｜https://www.youtube.com/watch?v=rbu7Zu5X1zI
- [S13] 3Blue1Brown 源码仓库与真实工作流｜https://github.com/3b1b/videos
- [S14] The Coding Train, #145 / #146 Ray Casting｜https://thecodingtrain.com/challenges/145-ray-casting-2d/ 、https://thecodingtrain.com/challenges/146-rendering-ray-casting
- [S15] Sebastian Lague, Coding Adventure: Simulating Fluids｜https://www.youtube.com/watch?v=rSKMYc1CQHE
- [S16] CodeParade, Marble Marcher｜https://www.youtube.com/watch?v=9U0XVdvQwAI 、https://codeparade.itch.io/marblemarcher
- [S20] Remotion 官方教学视频, Create motion graphics with AI（2026）｜https://www.youtube.com/watch?v=5NRAOnKc3c8
- [S21] Remotion Prompt Showcase, Three.js 3D 排行榜（保留原始提示词）｜https://www.remotion.dev/prompts/threejs-top-20-games-sold-ranking-1
- [S22] Remotion Prompt Showcase, Presscut 产品演示（保留原始提示词）｜https://www.remotion.dev/prompts/product-demo-for-presscut
- [S23] Remotion Showcase, SuperMotion / Hackreels / Banger Show｜https://www.remotion.dev/showcase
- [S24] video-shotcraft 开源项目｜https://github.com/Vincentwei1021/video-shotcraft
- [S25] CodexVideo 多阶段生产工具｜https://github.com/tengbot/codexvideo
- [S26] BrewReel 结构化故事板与组件合成｜https://github.com/Finderchangchang/brewreel
- [S27] Remotion Licensing FAQ / Pricing｜https://www.remotion.dev/docs/license/faq 、https://www.remotion.dev/docs/license/pricing

**本版新增来源（2026-11-23 核查）**

- [S28] HyperFrames 官方 GitHub / 许可 / Agent Skills｜https://github.com/heygen-com/hyperframes
- [S29] HyperFrames 核心与渲染说明｜https://github.com/heygen-com/hyperframes/blob/main/packages/core/docs/core.md 、https://github.com/heygen-com/hyperframes/blob/main/docs/guides/rendering.mdx
- [S30] GSAP / Anime.js 时间轴 seek API｜https://gsap.com/docs/v3/GSAP/Timeline/seek()/ 、https://animejs.com/documentation/timeline/timeline-methods/seek/
- [S31] Lemo-Opuscar 官方风格工具箱及示例｜https://github.com/lemomo-ai/lemo-opuscar 、https://lemomo-ai.github.io/lemo-opuscar/
- [S32] Opus Video Prompts 案例与提示词｜https://github.com/joeseesun/opus-video-prompts
- [S33] Blender 官方 Python API Quickstart｜https://docs.blender.org/api/current/info_quickstart.html
- [S34] Blender 官方命令行渲染｜https://docs.blender.org/manual/en/latest/advanced/command_line/render.html
- [S35] Blender Python 独立制作音乐视频源码｜https://github.com/IdkwhatImD0ing/claude-music-videos
- [S36] Three.js TSL 官方技术说明及 TSL-Textures 开源纹理库｜https://threejs.org/docs/pages/TSL 、https://github.com/boytchev/tsl-textures
- [S37] I'm Upping My P(doom) MV 工程与过程说明｜https://github.com/mexicat/pdoom-video
- [S38] ClaudeAnimationBase 角色动作工程｜https://github.com/JohnHeibel/ClaudeAnimationBase
- [S39] Awesome Opus 5.5 Videos 案例 / 原提示词集合｜https://github.com/X-RayLuan/awesome-opus-5-5-video-prompts

**补充灵感池**：Remotion Prompt Showcase（https://www.remotion.dev/prompts）、Manim Community 示例（https://docs.manim.community/en/stable/examples.html）、The Coding Train Challenges（https://thecodingtrain.com/challenges）、程序化艺术 Demoscene（https://nanogems.demozoo.org/）。

**引用方法**：本文的 `[Sxx]` 指向上述来源；“选型建议 / 风险预案 / 示意分镜”是本文基于资料的工程判断，不应误认为全部来自某一位 UP 主的口述。
