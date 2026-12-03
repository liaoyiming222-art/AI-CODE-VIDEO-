# 4 秒带声 Canvas 示例

![第 60 帧，修改后的卡片高亮](../../assets/canvas-frame-study/sample.jpg)

这是一个独立的 1280 × 720、30 fps 示例。Canvas 根据帧号绘制，Playwright 捕获 PNG，FFmpeg 合成程序生成的音效。脚本检查乱序寻帧、改色后重渲染、编码与解码以及实际播放。

## 运行

准备 Node.js、npm、Google Chrome，以及命令行可调用的 FFmpeg 和 ffprobe。FFmpeg 需支持 libx264 和 AAC。进入此目录后运行：

```sh
npm install
npm run render
```

自定义安装路径可使用 `VIDEO_CHROME`、`VIDEO_FFMPEG` 和 `VIDEO_FFPROBE` 环境变量，值为对应的可执行文件路径。

导出 `frame-study.mp4`、第 60 帧修改前后的 PNG 以及 `verification.json`。改 `settings.cjs` 中的 `accent` 可以换高亮颜色；提示音由 `cueFrames` 指定触发帧。

[设计原理和原始验证记录](../../docs/4秒带声测试片实录.md)

[下载 4 秒带声样片](../../assets/canvas-frame-study/demo.mp4) · [查看本次验证结果](../../assets/canvas-frame-study/verification.json)
