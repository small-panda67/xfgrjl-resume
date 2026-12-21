const body = document.body;
const themeToggle = document.querySelector('#themeToggle');
const printResume = document.querySelector('#printResume');
const menuToggle = document.querySelector('#menuToggle');
const nav = document.querySelector('.nav-links');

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
