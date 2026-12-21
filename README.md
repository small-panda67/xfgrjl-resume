# 熊飞 · Web 全栈开发个人简历

这是一个响应式的个人简历和项目作品集网页。根目录是可部署到 GitHub Pages 的静态前端，`server/` 是独立的 Node.js 视频上传后端。

## 已更新内容

- 姓名、教育背景、求职方向、联系方式和技能栈来自个人简历文档
- 教育经历、学风建设项目负责人、班级就业委员、游戏开发工作室和实习经历
- 风枢 WindHub 风力电场数字孪生与科普交互平台
- SooH 校园跑腿微信小程序，包含用户端、跑腿端和 Web 管理后台
- 《幼园乐购》母婴电商全栈系统，包含 PC 管理后台与微信小程序用户端
- WindHub 项目截图和 SooH 项目标识已放在 `assets` 文件夹

## 已包含的功能

- 响应式布局，适配手机、平板和桌面端
- 深色模式，选择会保存在浏览器中
- 移动端导航菜单
- 打印简历按钮，可在浏览器中另存为 PDF
- 项目仓库链接和邮件、电话联系入口
- 项目视频上传区，支持拖拽或选择多个视频，先显示本机预览，再上传到独立后端
- 前后端分离，前端无框架依赖，可部署到 GitHub Pages、Vercel 或 Netlify

## 前后端分离和视频上传

GitHub Pages 只托管根目录的静态前端，不能运行 Node.js，也不能保存上传文件。视频接口位于 `server/`，启动方式和 API 说明见 [`server/README.md`](server/README.md)。

后端部署完成后，在 `api-config.js` 中写入后端 HTTPS 地址：

```js
window.RESUME_API_BASE_URL = 'https://你的后端域名.example.com';
```

页面会请求 `GET /api/videos` 读取视频列表，并使用 `POST /api/videos` 上传视频。上传字段是 `video`、`project` 和可选的 `title`。后端必须启用 HTTPS，并在 `CLIENT_ORIGINS` 中加入 `https://xfgrjl.com` 和 `https://www.xfgrjl.com`，否则浏览器会拦截跨域请求。

## 需要你确认或补充的内容

- 目前头像区域使用“熊”字占位，提供头像后可以替换
- WindHub 使用了项目截图，SooH 使用了项目图标，暂未添加《幼园乐购》的项目截图
- 页面中的邮箱和手机号来自你提供的简历，正式公开前建议确认是否保持公开
