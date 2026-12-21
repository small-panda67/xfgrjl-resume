const body = document.body;
const themeToggle = document.querySelector('#themeToggle');
const printResume = document.querySelector('#printResume');
const menuToggle = document.querySelector('#menuToggle');
const nav = document.querySelector('.nav-links');
const videoInput = document.querySelector('#videoInput');
const videoDropzone = document.querySelector('#videoDropzone');
const videoGrid = document.querySelector('#videoGrid');
const videoProject = document.querySelector('#videoProject');
const videoCount = document.querySelector('#videoCount');
const clearVideos = document.querySelector('#clearVideos');
const uploadStatus = document.querySelector('#uploadStatus');
const apiBaseUrl = (window.RESUME_API_BASE_URL || '').replace(/\/$/, '');
const videoApiUrl = window.RESUME_VIDEO_UPLOAD_ENDPOINT || (apiBaseUrl ? `${apiBaseUrl}/api/videos` : '');
const mediaBaseUrl = apiBaseUrl || (() => {
  try {
    return videoApiUrl ? new URL(videoApiUrl, window.location.href).origin : '';
  } catch {
    return '';
  }
})();
const videoUrls = new Set();

const savedTheme = localStorage.getItem('resume-theme');
if (savedTheme === 'dark') body.classList.add('dark');

themeToggle?.addEventListener('click', () => {
  body.classList.toggle('dark');
  localStorage.setItem('resume-theme', body.classList.contains('dark') ? 'dark' : 'light');
  themeToggle.setAttribute('aria-label', body.classList.contains('dark') ? '切换浅色模式' : '切换深色模式');
});

printResume?.addEventListener('click', () => window.print());

menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

document.querySelector('#currentYear').textContent = new Date().getFullYear();

const formatBytes = (bytes) => {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
};

const updateVideoCount = () => {
  const count = videoGrid?.querySelectorAll('.video-card').length || 0;
  if (videoCount) videoCount.textContent = `${count} 个视频`;
  if (count && videoGrid) videoGrid.querySelector('.video-empty')?.remove();
  if (!count && videoGrid && !videoGrid.querySelector('.video-empty')) {
    videoGrid.innerHTML = '<div class="video-empty"><span>01</span><p>还没有视频作品</p><small>上传一段项目演示，让招聘方看到真实交互。</small></div>';
  }
};

const setUploadStatus = (message) => {
  if (uploadStatus) uploadStatus.textContent = message;
};

const supportedVideoExtensions = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg']);
const isVideoFile = (file) => {
  if (!file) return false;
  const extension = `.${(file.name || '').split('.').pop().toLowerCase()}`;
  return supportedVideoExtensions.has(extension) && (!file.type || file.type.startsWith('video/'));
};

const resolveMediaUrl = (value) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${mediaBaseUrl}${value.startsWith('/') ? value : `/${value}`}`;
};

const uploadVideo = async (file, project) => {
  if (!videoApiUrl) return null;
  const formData = new FormData();
  formData.append('video', file);
  formData.append('project', project);
  try {
    const response = await fetch(videoApiUrl, { method: 'POST', body: formData });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    setUploadStatus(`${file.name} 已上传到后端。`);
    return payload.video || payload.item || payload;
  } catch (error) {
    setUploadStatus(`后端上传失败，已保留本机预览。${error.message}`);
    return null;
  }
};

const createVideoCard = ({ src, title, project, sizeLabel, localUrl = '' }) => {
  const card = document.createElement('article');
  card.className = 'video-card';
  card.dataset.local = localUrl ? 'true' : 'false';
  card.innerHTML = '<video controls preload="metadata"></video><div class="video-card-body"><div class="video-card-meta"><span class="video-project"></span><span class="video-size"></span></div><h4></h4><button class="video-remove" type="button">移除视频</button></div>';
  card.querySelector('video').src = src;
  card.querySelector('.video-project').textContent = project;
  card.querySelector('.video-size').textContent = sizeLabel || '服务端视频';
  card.querySelector('h4').textContent = title;
  const removeButton = card.querySelector('.video-remove');
  if (localUrl) {
    removeButton.addEventListener('click', () => {
      URL.revokeObjectURL(localUrl);
      videoUrls.delete(localUrl);
      card.remove();
      updateVideoCount();
      setUploadStatus('视频已从本机预览中移除。');
    });
  } else {
    removeButton.textContent = '已保存到后端';
    removeButton.disabled = true;
  }
  videoGrid?.querySelector('.video-empty')?.remove();
  videoGrid?.appendChild(card);
  updateVideoCount();
  return card;
};

const addVideo = async (file) => {
  if (!isVideoFile(file)) return false;
  const project = videoProject?.value || 'Other';
  const localUrl = URL.createObjectURL(file);
  videoUrls.add(localUrl);
  const card = createVideoCard({ src: localUrl, title: file.name, project, sizeLabel: formatBytes(file.size), localUrl });
  const uploaded = await uploadVideo(file, project);
  if (uploaded?.url && card?.isConnected) {
    card.querySelector('video').src = resolveMediaUrl(uploaded.url);
    URL.revokeObjectURL(localUrl);
    videoUrls.delete(localUrl);
    card.dataset.local = 'false';
    const removeButton = card.querySelector('.video-remove');
    removeButton.textContent = '已保存到后端';
    removeButton.disabled = true;
    card.querySelector('.video-size').textContent = '服务端视频';
  }
  return true;
};

const handleVideoFiles = (files) => {
  const accepted = [...files].filter(isVideoFile);
  if (!accepted.length) {
    setUploadStatus('请选择 MP4、WebM 或 MOV 视频文件。');
    return;
  }
  accepted.forEach((file) => addVideo(file));
  if (!videoApiUrl) setUploadStatus(`已添加 ${accepted.length} 个视频，仅在当前浏览器预览。请配置后端地址后启用上传。`);
  if (videoInput) videoInput.value = '';
};

videoInput?.addEventListener('change', (event) => handleVideoFiles(event.target.files));
videoDropzone?.addEventListener('dragover', (event) => {
  event.preventDefault();
  videoDropzone.classList.add('is-dragover');
});
videoDropzone?.addEventListener('dragleave', () => videoDropzone.classList.remove('is-dragover'));
videoDropzone?.addEventListener('drop', (event) => {
  event.preventDefault();
  videoDropzone.classList.remove('is-dragover');
  handleVideoFiles(event.dataTransfer.files);
});
clearVideos?.addEventListener('click', () => {
  videoGrid?.querySelectorAll('.video-card[data-local="true"]').forEach((card) => card.remove());
  videoUrls.forEach((url) => URL.revokeObjectURL(url));
  videoUrls.clear();
  updateVideoCount();
  setUploadStatus('已清除本机视频预览，服务端视频仍然保留。');
});

const loadServerVideos = async () => {
  if (!videoApiUrl) {
    setUploadStatus('前端预览模式。配置 api-config.js 的后端地址后即可上传并读取服务端视频。');
    return;
  }
  try {
    const response = await fetch(videoApiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const items = Array.isArray(payload) ? payload : payload.items || payload.videos || [];
    items.forEach((item) => createVideoCard({
      src: resolveMediaUrl(item.url),
      title: item.title || item.originalName || '项目演示视频',
      project: item.project || 'Other',
      sizeLabel: item.size ? formatBytes(item.size) : '服务端视频'
    }));
    setUploadStatus(items.length ? `已从后端读取 ${items.length} 个视频。` : '后端已连接，暂时还没有视频。');
  } catch (error) {
    setUploadStatus(`后端暂时不可用，当前使用本机预览。${error.message}`);
  }
};

loadServerVideos();
