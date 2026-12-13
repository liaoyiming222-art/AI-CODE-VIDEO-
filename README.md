# 代码视频制作知识库

把实际做过的代码视频拆成可复用的制作方法。这里记录怎样从产品取证、分镜和样片走到可逐帧修改、可重复导出的成片。

## 代表案例 · PixelFlow 光影精修 A 版

![PixelFlow 50.3 秒宣传片实际成片关键帧](assets/pixelflow/final-frames.jpg)

从一批散落的图片出发，用同一张橙色照片串起压缩、画幅分组、目录创建和找回原图。真实产品结果由 React 组件呈现，Three.js 负责片头片尾空间镜头，Remotion 把界面、镜头和声音编到同一时间轴。

[看成片拆解与改稿对照](docs/软件发布片制作案例.md) · [看 Blender 尝试为何停止](docs/PixelFlow-Blender宣传片失败案例.md)

### 从这到这，我做了什么？

![PixelFlow 实战教程关键帧。检索对比、压缩结果抽出、镜头与时间轴同步](assets/pixelflow/tutorial/overview.png)

同样是找原图，怎样让观众跟住结果，读完数字，再看到下一步操作？这支两分钟教程用两版宣传片拆解五个技巧，附一段可以用自己作品完成的六秒练习。

[看教程复盘与练习](docs/PixelFlow-代码视频实战教程.md) · [复制检查清单](docs/PixelFlow-代码视频实战教程.md#checklist)

## 代表案例 · 提示词口袋

![提示词口袋 30.93 秒宣传片实际成片关键帧](assets/prompt-pocket/final-frames.jpg)

同一条提示词历经保存、搜索、插入和版本回看。正片结合真实产品取证、棚拍风格素材和 HTML/CSS 界面分层。复盘说明为什么这条路线能做出清楚的立体层次，以及只换配乐时如何保留已通过的连线声。

[看案例复盘](docs/软件发布片制作案例.md#prompt-pocket-case) · [下载成片](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/prompt-pocket-30s/prompt-pocket-30s.mp4) · [下载连线样片](https://github.com/liaoyiming222-art/AI-CODE-VIDEO-/releases/download/prompt-pocket-30s/prompt-pocket-line-audio.mp4)

## 从哪里开始

| 你要做什么 | 从这里开始 |
| --- | --- |
| 做一支 App 或网页宣传片 | [制作与验收流程](docs/制作与验收流程.md) · [软件宣传片设计手册](docs/软件产品宣传片设计与制作参考手册_v1.1.md) |
| 交给 AI 制作软件发布片 | [分阶段执行与验收清单](docs/软件发布片制作流程-AI执行版.md) |
| 用自己的作品做实战教程 | [从案例对比到逐帧讲解](docs/PixelFlow-代码视频实战教程.md) |
| 为镜头选技术 | [图形、界面、2.5D 和三维选型](docs/技术路线与实现.md) · [技术手册与案例](docs/AI代码视频制作_技术工作流与案例参考_v2.1.md) |
| 动手验证逐帧渲染 | [4 秒 Canvas 带声示例](examples/canvas-frame-study/README.md) · [原始测试实录](docs/4秒带声测试片实录.md) |
| 从作者的制作过程学方法 | [制作教程搜索与实测](docs/制作教程搜索与实测.md) · [工具与依赖核对](docs/制作环境与依赖核对.md) |

新案例优先记录真实画面、选型原因、关键改稿和验收证据。关键帧随案例存放，公开视频从 Release 下载。完整制作工程与逐帧缓存保存在本地。
