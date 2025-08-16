# GitHub Download Proxy Extension

这是一个Chrome扩展程序，可以在GitHub页面上添加代理下载功能。

## 功能

1. 在代码页面的Clone区域添加代理URL
2. 在Release页面的Assets文件旁边添加代理下载按钮

## 安装

1. 打开Chrome浏览器，进入 `chrome://extensions/`
2. 开启右上角的"开发者模式"
3. 点击"加载已解压的扩展程序"
4. 选择本项目文件夹

## 使用

- 在GitHub代码页面，可以看到Clone URL下方新增了Proxy Clone URL，点击Copy按钮可以复制代理地址
- 在GitHub Release页面，每个Assets文件右侧会显示Proxy Download按钮，点击可以通过代理下载文件

## 开发

- `manifest.json` - 扩展配置文件
- `src/content.js` - 内容脚本，实现主要功能