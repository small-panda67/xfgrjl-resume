// 前端部署到 GitHub Pages 后，把这里替换为后端的 HTTPS 地址。
// 例如 window.RESUME_API_BASE_URL = 'https://api.example.com';
// 前端只读取视频列表，所有视频上传由后端 API 或服务器端工具完成。
window.RESUME_API_BASE_URL = window.RESUME_API_BASE_URL || (
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:3001'
    : ''
);

// 如果视频列表路径不是默认的 /api/videos，可以单独覆盖它。
// window.RESUME_VIDEO_LIST_ENDPOINT = 'https://api.example.com/api/videos';
