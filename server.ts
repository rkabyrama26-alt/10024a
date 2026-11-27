import 'dotenv/config';
import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const CACHE_DIR = path.resolve(__dirname, '.sketchfab-cache');

const ALLOWED_UIDS = new Set<string>([
  '850b9cdb12c945569c4d1699dd058339',
  'c595152e07be4813861d96c9ad2791fe',
  '0fe0e6f08a99415d93741471e8ddbd15',
  'bb630d26096d4dffab6a21147e44d8cb',
  '1671685e1dd94b6e9216ead632f08f6e',
  '0b6775113093414c8174982c4d9337a4',
  '1c3ba52c66d04101b58bfb32170e62be',
  '88651d0440fa4217bdfb556757e88ae2',
  '860f239f722d4eb8a8cfb1880b1e1aab',
  '7e7b3c372e374dda98e70208d09cfdcf',
  'f945dc1fc12e4fd9a3c88a9676ff60a0',
  '10a16c96ca8b4ebc855915f5d5202046',
  '5a4e7e7e036e4f8cb4ac0d48bc8de352',
  'b218186dd7814606853c9d0f99a3e2dd',
  'e862680472b047528f1955683873181c',
  '7a64d0af78514a159877edab1ab2bccb',
  '07065c43bdb2459ca8faf7a99b075b9b',
  'c52bc2a8ddaa47caa34e94d69ff72d96',
  'bea0e85038e14d4599f11a3e062e40bd',
  'afb42573fa5f4fd2af09c9929d9ccd93',
  '280b03056863466798bcd92dd012432f',
  'f62b643bd7e64b3b8700bf73e2e44c0c',
]);

interface SketchfabDownloadResponse {
  glb?: { url?: string; size?: number };
  gltf?: { url?: string; size?: number };
}

const inFlightDownloads = new Map<string, Promise<Buffer>>();

function getSketchfabToken(): string {
  return (process.env.SKETCHFAB_API_TOKEN ?? '').trim();
}

async function fetchAndCacheSketchfabGlb(uid: string, token: string): Promise<Buffer> {
  const cachePath = path.join(CACHE_DIR, `${uid}.glb`);
  try {
    return await fs.readFile(cachePath);
  } catch {
    // Not cached yet; continue to download from Sketchfab API
  }

  const pending = inFlightDownloads.get(uid);
  if (pending) return pending;

  const task = (async (): Promise<Buffer> => {
    const metaRes = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json',
      },
    });
    if (!metaRes.ok) {
      const errText = await metaRes.text().catch(() => '');
      throw new Error(`Sketchfab API error ${metaRes.status}: ${errText.slice(0, 180)}`);
    }

    const payload = (await metaRes.json()) as SketchfabDownloadResponse;
    const glbUrl = payload.glb?.url;
    if (!glbUrl) {
      throw new Error(`Sketchfab model ${uid} has no direct GLB archive URL`);
    }

    const binRes = await fetch(glbUrl);
    if (!binRes.ok) {
      throw new Error(`Failed to fetch Sketchfab GLB binary (${binRes.status})`);
    }
    const arrayBuf = await binRes.arrayBuffer();
    const buf = Buffer.from(arrayBuf);

    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath, buf);
    return buf;
  })();

  inFlightDownloads.set(uid, task);
  try {
    return await task;
  } finally {
    inFlightDownloads.delete(uid);
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/sketchfab/status', (_req, res) => {
    const token = getSketchfabToken();
    res.json({
      enabled: token.length > 0,
      catalogCount: ALLOWED_UIDS.size,
      source: 'https://sketchfab.com',
    });
  });

  app.get('/api/sketchfab/model/:uid', async (req, res) => {
    const uid = String(req.params.uid ?? '').toLowerCase();
    if (!/^[a-f0-9]{32}$/.test(uid) || !ALLOWED_UIDS.has(uid)) {
      res.status(400).json({ error: 'Invalid or unapproved Sketchfab model UID' });
      return;
    }

    const token = getSketchfabToken();
    if (!token) {
      res.status(503).json({
        error: 'SKETCHFAB_API_TOKEN is not configured in environment variables',
      });
      return;
    }

    try {
      const glbBuffer = await fetchAndCacheSketchfabGlb(uid, token);
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(glbBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sketchfab download error';
      res.status(502).json({ error: msg });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
