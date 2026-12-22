# 代码视频制作知识库

把实际做过的代码视频拆成可复用的制作方法。这里记录怎样从产品取证、分镜和样片走到可逐帧修改、可重复导出的成片。

## 成片下载与案例索引

| 作品 | 画面与声音 | 制作记录 | MP4 原片 |
| --- | --- | --- | --- |
| ApplyFlow 校招填表助手 | 手绘水彩 · 木吉他 · 50 秒 | [逐段看制作](docs/ApplyFlow.md) | [下载 41.7 MB](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/applyflow-50s-b/applyflow-50s-b.mp4) |
| 提示词口袋 | 分层界面 · 爵士 · 30.93 秒 | [案例复盘](docs/软件发布片制作案例.md#prompt-pocket-case) | [下载 9.1 MB](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/prompt-pocket-30s/prompt-pocket-30s.mp4) |
| PixelFlow | 三维运镜 · 批量处理 · 50.3 秒 | [镜头与改稿](docs/软件发布片制作案例.md) | 仅提供关键帧 |

[全部发布与样片](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases) · [制作与验收流程](docs/制作与验收流程.md) · [AI 执行清单](docs/软件发布片制作流程-AI执行版.md)

## ApplyFlow · 一份简历，不必填写一百遍

<img src="assets/applyflow/frame-9.jpg" width="49%" alt="一份简历面对大量空白网申表"> <img src="assets/applyflow/frame-25.jpg" width="49%" alt="手绘连线把档案内容送入表单">

同一份简历如何在不同网申页面复用？从百张表单的手绘画面切到实际侧栏，再用三条薄荷绿连线展示字段匹配。[查看 14 镜时间线和声音制作](docs/ApplyFlow.md)

## 代表案例 · PixelFlow 光影精修 A 版

![PixelFlow 50.3 秒宣传片实际成片关键帧](assets/pixelflow/final-frames.jpg)

从一批散落的图片出发，用同一张橙色照片串起压缩、画幅分组、目录创建和找回原图。真实产品结果由 React 组件呈现，Three.js 负责片头片尾空间镜头，Remotion 把界面、镜头和声音编到同一时间轴。

[看成片拆解与改稿对照](docs/软件发布片制作案例.md) · [看 Blender 尝试为何停止](docs/PixelFlow-Blender宣传片失败案例.md)

## 代表案例 · 提示词口袋

![提示词口袋 30.93 秒宣传片实际成片关键帧](assets/prompt-pocket/final-frames.jpg)

同一条提示词历经保存、搜索、插入和版本回看。正片结合真实产品取证、棚拍风格素材和 HTML/CSS 界面分层。复盘说明为什么这条路线能做出清楚的立体层次，以及只换配乐时如何保留已通过的连线声。

[看案例复盘](docs/软件发布片制作案例.md#prompt-pocket-case) · [下载成片](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/prompt-pocket-30s/prompt-pocket-30s.mp4) · [下载连线样片](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/prompt-pocket-30s/prompt-pocket-line-audio.mp4)

## 从哪里开始

| 你要做什么 | 从这里开始 |
| --- | --- |
| 做一支 App 或网页宣传片 | [制作与验收流程](docs/制作与验收流程.md) · [软件宣传片设计手册](docs/软件产品宣传片设计与制作参考手册_v1.1.md) |
| 交给 AI 制作软件发布片 | [分阶段执行与验收清单](docs/软件发布片制作流程-AI执行版.md) |
| 为镜头选技术 | [图形、界面、2.5D 和三维选型](docs/技术路线与实现.md) · [技术手册与案例](docs/AI代码视频制作_技术工作流与案例参考_v2.1.md) |
| 动手验证逐帧渲染 | [4 秒 Canvas 带声示例](examples/canvas-frame-study/README.md) · [原始测试实录](docs/4秒带声测试片实录.md) |
| 从作者的制作过程学方法 | [制作教程搜索与实测](docs/制作教程搜索与实测.md) · [工具与依赖核对](docs/制作环境与依赖核对.md) |

新案例优先记录真实画面、选型原因、关键改稿和验收证据。关键帧随案例存放，公开视频从 Release 下载。完整制作工程与逐帧缓存保存在本地。
