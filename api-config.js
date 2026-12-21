// 前端部署到 GitHub Pages 后，把这里替换为后端的 HTTPS 地址。
// 例如 window.RESUME_API_BASE_URL = 'https://api.example.com';
// GitHub Pages 只能提供静态网页，视频文件和视频列表由这个独立 API 服务负责。
window.RESUME_API_BASE_URL = window.RESUME_API_BASE_URL || (
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:3001'
    : ''
);

// 如果上传接口路径不是默认的 /api/videos，可以单独覆盖它。
// window.RESUME_VIDEO_UPLOAD_ENDPOINT = 'https://api.example.com/api/videos';
