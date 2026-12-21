const body = document.body;
const themeToggle = document.querySelector('#themeToggle');
const printResume = document.querySelector('#printResume');
const menuToggle = document.querySelector('#menuToggle');
const nav = document.querySelector('.nav-links');
const videoGrid = document.querySelector('#videoGrid');
const videoCount = document.querySelector('#videoCount');
const apiBaseUrl = (window.RESUME_API_BASE_URL || '').replace(/\/$/, '');
const videoListUrl = window.RESUME_VIDEO_LIST_ENDPOINT || (apiBaseUrl ? `${apiBaseUrl}/api/videos` : '');
const mediaBaseUrl = apiBaseUrl || (() => {
  try {
    return videoListUrl ? new URL(videoListUrl, window.location.href).origin : '';
  } catch {
    return '';
  }
})();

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
    videoGrid.innerHTML = '<div class="video-empty"><span>01</span><p>还没有视频作品</p><small>后端上传视频后，会自动出现在这里。</small></div>';
  }
};

const resolveMediaUrl = (value) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${mediaBaseUrl}${value.startsWith('/') ? value : `/${value}`}`;
};

const createVideoCard = ({ src, title, project, sizeLabel }) => {
  const card = document.createElement('article');
  card.className = 'video-card';
  card.innerHTML = '<video controls preload="metadata"></video><div class="video-card-body"><div class="video-card-meta"><span class="video-project"></span><span class="video-size"></span></div><h4></h4></div>';
  card.querySelector('video').src = src;
  card.querySelector('.video-project').textContent = project;
  card.querySelector('.video-size').textContent = sizeLabel || '服务端视频';
  card.querySelector('h4').textContent = title;
  videoGrid?.querySelector('.video-empty')?.remove();
  videoGrid?.appendChild(card);
  updateVideoCount();
  return card;
};

const loadServerVideos = async () => {
  if (!videoListUrl) return;
  try {
    const response = await fetch(videoListUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const items = Array.isArray(payload) ? payload : payload.items || payload.videos || [];
    items.forEach((item) => createVideoCard({
      src: resolveMediaUrl(item.url),
      title: item.title || item.originalName || '项目演示视频',
      project: item.project || 'Other',
      sizeLabel: item.size ? formatBytes(item.size) : '服务端视频'
    }));
  } catch (error) {
    console.warn('视频列表暂时无法读取', error);
  }
};

loadServerVideos();
