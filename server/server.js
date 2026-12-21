import crypto from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const port = Number(process.env.PORT || 3001);
const storageRoot = path.resolve(__dirname, process.env.STORAGE_DIR || './storage');
const videoDirectory = path.join(storageRoot, 'videos');
const dataFile = path.join(storageRoot, 'videos.json');
const maxFileSize = Number(process.env.MAX_FILE_SIZE_MB || 200) * 1024 * 1024;
const allowedProjects = new Set(['WindHub', 'SooH', 'Kindergarten', 'Other']);
const allowedExtensions = new Set(['.mp4', '.webm', '.mov', '.m4v', '.ogg']);
const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:8000,http://127.0.0.1:8000,https://xfgrjl.com,https://www.xfgrjl.com')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

await fs.mkdir(videoDirectory, { recursive: true });

const readVideos = async () => {
  try {
    return JSON.parse(await fs.readFile(dataFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
};

const writeVideos = async (videos) => {
  await fs.mkdir(storageRoot, { recursive: true });
  const temporaryFile = `${dataFile}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(videos, null, 2), 'utf8');
  await fs.rename(temporaryFile, dataFile);
};

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('当前来源未加入 CLIENT_ORIGINS'));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
};

const uploadStorage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, videoDirectory),
  filename: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  }
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: maxFileSize, files: 1 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!file.mimetype.startsWith('video/') || !allowedExtensions.has(extension)) {
      callback(new Error('仅支持 MP4、WebM、MOV、M4V 或 OGG 视频文件'));
      return;
    }
    callback(null, true);
  }
});

app.use(cors(corsOptions));
app.use(express.json({ limit: '100kb' }));
app.use('/uploads/videos', express.static(videoDirectory, { maxAge: '1h' }));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', service: 'xfgrjl-resume-api' });
});

app.get('/api/videos', async (_request, response, next) => {
  try {
    const videos = await readVideos();
    response.json({ items: videos });
  } catch (error) {
    next(error);
  }
});

app.post('/api/videos', upload.single('video'), async (request, response, next) => {
  if (!request.file) {
    response.status(400).json({ message: '请上传视频文件，字段名需要是 video' });
    return;
  }

  const project = allowedProjects.has(request.body.project) ? request.body.project : 'Other';
  const title = String(request.body.title || request.file.originalname).trim().slice(0, 160);
  const video = {
    id: crypto.randomUUID(),
    title: title || request.file.originalname,
    project,
    originalName: request.file.originalname,
    mimeType: request.file.mimetype,
    size: request.file.size,
    url: `/uploads/videos/${encodeURIComponent(request.file.filename)}`,
    createdAt: new Date().toISOString()
  };

  try {
    const videos = await readVideos();
    videos.unshift(video);
    await writeVideos(videos);
    response.status(201).json({ video });
  } catch (error) {
    await fs.rm(path.join(videoDirectory, request.file.filename), { force: true });
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? `视频不能超过 ${process.env.MAX_FILE_SIZE_MB || 200} MB`
      : error.message;
    response.status(400).json({ message });
    return;
  }
  response.status(400).json({ message: error.message || '请求失败' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`xfgrjl resume API listening on http://localhost:${port}`);
});
