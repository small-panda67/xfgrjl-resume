# xfgrjl Resume API

这个目录是简历网站的独立后端。前端仍然可以部署到 GitHub Pages，视频上传和视频列表由这个 Node.js 服务负责。后端需要部署到支持 Node.js 的服务器或云平台，不能部署到 GitHub Pages。

## 启动

```bash
cd server
npm install
copy .env.example .env
npm start
```

服务默认运行在 `http://localhost:3001`。生产环境请使用 HTTPS 反向代理，并把前端域名加入 `CLIENT_ORIGINS`。

## API

- `GET /api/health` 检查服务状态
- `GET /api/videos` 返回已上传的视频列表
- `POST /api/videos` 使用 `multipart/form-data` 上传视频

上传字段如下：

- `video` 视频文件
- `project` 可选值为 `WindHub`、`SooH`、`Kindergarten` 或 `Other`
- `title` 可选的视频标题

示例请求：

```bash
curl -X POST http://localhost:3001/api/videos \
  -F "video=@demo.mp4" \
  -F "project=WindHub" \
  -F "title=风枢项目演示"
```

上传文件保存在 `server/storage/videos`，视频信息保存在 `server/storage/videos.json`。生产环境建议把这两部分迁移到对象存储和数据库，并增加登录鉴权、限流和病毒扫描。

## 前端连接

前端配置文件是网站根目录的 `api-config.js`。部署后端后，把其中的地址改成后端 HTTPS 地址。前端只读取视频列表，上传工作由后端 API 或服务器端工具执行：

```js
window.RESUME_API_BASE_URL = 'https://api.example.com';
```

同时在 `.env` 的 `CLIENT_ORIGINS` 中加入前端域名。GitHub Pages 使用 HTTPS 时，后端也需要使用 HTTPS，否则浏览器会阻止上传请求。
