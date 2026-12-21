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
const videoUploadEndpoint = window.RESUME_VIDEO_UPLOAD_ENDPOINT || '';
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

const uploadVideo = async (file, project) => {
  if (!videoUploadEndpoint) return;
  const formData = new FormData();
  formData.append('video', file);
  formData.append('project', project);
  try {
    const response = await fetch(videoUploadEndpoint, { method: 'POST', body: formData });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (uploadStatus) uploadStatus.textContent = `${file.name} 已上传到服务器。`;
  } catch (error) {
    if (uploadStatus) uploadStatus.textContent = `服务器上传失败，已保留本机预览。${error.message}`;
  }
};

const addVideo = (file) => {
  if (!file.type.startsWith('video/')) return false;
  const project = videoProject?.value || 'Other';
  const url = URL.createObjectURL(file);
  videoUrls.add(url);
  const card = document.createElement('article');
  card.className = 'video-card';
  card.innerHTML = '<video controls preload="metadata"></video><div class="video-card-body"><div class="video-card-meta"><span class="video-project"></span><span class="video-size"></span></div><h4></h4><button class="video-remove" type="button">移除视频</button></div>';
  card.querySelector('video').src = url;
  card.querySelector('.video-project').textContent = project;
  card.querySelector('.video-size').textContent = formatBytes(file.size);
  card.querySelector('h4').textContent = file.name;
  card.querySelector('.video-remove').addEventListener('click', () => {
    URL.revokeObjectURL(url);
    videoUrls.delete(url);
    card.remove();
    updateVideoCount();
    if (uploadStatus) uploadStatus.textContent = '视频已从本机预览中移除。';
  });
  videoGrid?.querySelector('.video-empty')?.remove();
  videoGrid?.appendChild(card);
  updateVideoCount();
  uploadVideo(file, project);
  return true;
};

const handleVideoFiles = (files) => {
  const accepted = [...files].filter((file) => file.type.startsWith('video/'));
  if (!accepted.length) {
    if (uploadStatus) uploadStatus.textContent = '请选择 MP4、WebM 或 MOV 视频文件。';
    return;
  }
  accepted.forEach(addVideo);
  if (uploadStatus && !videoUploadEndpoint) uploadStatus.textContent = `已添加 ${accepted.length} 个视频，仅在当前浏览器预览。`;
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
  videoUrls.forEach((url) => URL.revokeObjectURL(url));
  videoUrls.clear();
  if (videoGrid) videoGrid.innerHTML = '';
  updateVideoCount();
  if (uploadStatus) uploadStatus.textContent = '已清空本机视频预览。';
});
