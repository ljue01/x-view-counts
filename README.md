# X View Counts

在 X（Twitter）时间线、个人主页、搜索结果等地方重新显示推文浏览量。

**不发送额外请求，不收集任何数据**。

## 安装方式

#### greasyfork 安装方法

1. 先安装 [篡改猴 Tampermonkey](https://www.tampermonkey.net)
2. 打开 [greasyfork](https://greasyfork.org/zh-CN/scripts/613066-x-view-counts)
3. 点击 **安装此脚本**
4. 打开或刷新 x.com 即可看到浏览量

#### 本地安装方法（Chrome / Edge / Brave / Arc 等）

1. 点击本页面右上角绿色的 **Code** → **Download ZIP**
2. 解压下载的 ZIP 文件
3. 打开浏览器，地址栏输入 `chrome://extensions`（Edge 是 `edge://extensions`）
4. 打开右上角的 **开发者模式**
5. 点击 **加载未打包的扩展程序**
6. 选择刚才解压出来的文件夹（包含 `manifest.json` 的那个文件夹）
7. 打开或刷新 x.com 即可看到浏览量

## 功能

- 在推文操作栏显示浏览量（带图表图标）
- 支持首页、个人主页、搜索、回复等
- 性能优化版（防抖 + 可见性检测，不会让风扇狂转）
- 纯本地运行，无隐私风险

## 注意事项

- 部分旧推文、社群推文本身没有浏览量数据
- X 前端结构变化后可能需要更新代码
- 本扩展与 X 官方无关

## 更新

#### 本地更新
以后有更新直接重新下载 ZIP 覆盖原文件夹，然后在扩展管理页面点「重新加载」即可。

或者移除插件，重新安装。

#### greasyfork 更新
在 greasyfork 插件信息页面点击 **reinstall version**/**重新安装** 即可。

## 免责声明

本扩展仅用于学习交流，请勿用于商业用途。开发者不对因使用本扩展而造成的任何后果负责。