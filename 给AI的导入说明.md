# 给 ChatCut AI 的导入说明 · 口播动效库开源精选

> 这份文件写给 ChatCut 里的 AI 看。用户会对你说类似「按『下载』里 koubo-motion-kit-main/给AI的导入说明.md 把组件全部导入」。照下面做，不需要再问用户。

## 你要做的事
把本文件夹里 `manifest.json` 列出的 25 个 Motion Graphics 组件，逐个导入当前项目，再存成用户自己的模板（template），让它们出现在用户的模板库里，以后任何项目都能直接用。

## 准备
1. 本文件所在的文件夹就是组件包根目录（下面叫 ROOT）。所有路径都按 ROOT 拼成**绝对路径**再用。如果用户说的位置找不到，先在 `~/Downloads` 下找名字以「koubo-motion-kit」开头的文件夹；只找到同名 .zip 时，请用户双击解压后再说一次。
2. 读 `ROOT/manifest.json`，`components` 数组里每一项是一个组件。
3. 查已经导入过的：用 `browse_library`（category: "motion-graphics"，query: "动效库"），翻页（offset 每次加 limit）直到没有更多，记下所有已存在的模板名字。**名字已经存在的组件直接跳过**，这样中断后重跑不会重复。

## 逐个导入（每个组件两步）
对每个还没导入的组件 c：
1. `push_asset`：
   - filePath: `ROOT/` + `c.file`（绝对路径）
   - type: "motion-graphic"
   - name: `c.name`
   - width: `c.width`，height: `c.height`
   - duration: `c.durationMicroseconds`（单位是微秒）
   - properties: `c.properties`（原样传，不要改）
   - folder: `c.folder`
   导入时如果只有「property declared but not used in code」这类警告，忽略即可，组件是通过 `item.props` 读参数的，能正常工作。
2. `manage_template`，action: "save"，assetId: 上一步返回的 assetId，name: `c.template`。

不要把组件放上时间线，不要改组件代码。

## 收尾
- 某个组件失败：记下名字和报错，继续下一个，不要停。
- 全部结束后告诉用户：新导入几个、跳过几个（之前已有）、失败几个及名字；并提醒「在模板库搜『动效库』就能看到；用的时候跟我说『用动效库里的 XX，放在我说……那句』」。
