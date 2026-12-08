import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import {
  changeServerAdminPassword,
  getCachedSiteDataSync,
  getCloudBackendName,
  getIndexNowKey,
  getLastIndexNowResult,
  isAuthorizedAdminEmail,
  loadInquiries,
  loadSiteData,
  needsAdminInitialSetup,
  pingIndexNow,
  saveInquiries,
  saveSiteData,
  setupInitialAdminPassword,
  verifyAdminPassword,
  verifyAdminToken,
  issueAdminToken,
} from './server/cmsStore.ts';
import {
  generateDynamicLlmsTxt,
  generateDynamicSitemapXml,
  injectDynamicSeoIntoHtml,
} from './server/seoRenderer.ts';
import { SITE_BASE_URL } from './src/utils/routing.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();

function resolvePublicBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const forwardedHost = (req.headers['x-forwarded-host'] as string | undefined)?.split(',')[0]?.trim();
  const host = forwardedHost || req.headers.host;
  if (host && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    const proto =
      (req.headers['x-forwarded-proto'] as string | undefined)?.split(',')[0]?.trim() || 'https';
    return `${proto}://${host}`;
  }
  return SITE_BASE_URL;
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const verified = verifyAdminToken(extractBearerToken(req));
  if (!verified) {
    res.status(401).json({ success: false, message: 'Administrator authentication required.' });
    return;
  }
  (req as Request & { adminEmail?: string }).adminEmail = verified.email;
  next();
}

async function startServer() {
  await loadSiteData();
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '15mb' }));

  // Connected SSE clients for real-time public + CMS updates
  const sseClients = new Set<Response>();
  const broadcastCmsUpdate = (payload: unknown) => {
    const eventChunk = `event: cms-update\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(eventChunk);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  // 1. Dynamic AI & Search Engine Sync Routes (always served fresh from Cloud DB)
  app.get('/llms.txt', async (req, res) => {
    const data = await loadSiteData();
    const baseUrl = resolvePublicBaseUrl(req);
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.send(generateDynamicLlmsTxt(data, baseUrl));
  });

  app.get('/sitemap.xml', async (req, res) => {
    const data = await loadSiteData();
    const baseUrl = resolvePublicBaseUrl(req);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    res.send(generateDynamicSitemapXml(data, baseUrl));
  });

  app.get('/site-data.json', async (_req, res) => {
    const data = await loadSiteData();
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.json(data);
  });

  // Dynamic IndexNow verification key file route (<key>.txt)
  app.get('/:keyFile', (req, res, next) => {
    const key = getIndexNowKey();
    if (req.params.keyFile === `${key}.txt`) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(key);
      return;
    }
    next();
  });

  // 2. Authentication API Routes
  app.get('/api/auth/status', (req, res) => {
    const verified = verifyAdminToken(extractBearerToken(req));
    res.json({
      needsInitialSetup: needsAdminInitialSetup(),
      authenticated: Boolean(verified),
      email: verified?.email || null,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }
    const current = getCachedSiteDataSync();
    const result = setupInitialAdminPassword(email, password, current.settings.officialEmail);
    if (!result.success) {
      res.status(400).json(result);
      return;
    }
    res.json({
      success: true,
      email: email.trim().toLowerCase(),
      token: result.token,
      message: result.message,
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }
    const current = getCachedSiteDataSync();
    const normalizedEmail = email.trim().toLowerCase();
    if (!isAuthorizedAdminEmail(normalizedEmail, current.settings.officialEmail)) {
      res.status(403).json({
        success: false,
        message: 'Invalid credentials. Access is restricted to authorized administrators only.',
      });
      return;
    }
    if (needsAdminInitialSetup()) {
      res.status(409).json({
        success: false,
        needsInitialSetup: true,
        message: 'First-run administrator password setup required.',
      });
      return;
    }
    if (!verifyAdminPassword(password)) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your administrator password.',
      });
      return;
    }
    const token = issueAdminToken(normalizedEmail);
    res.json({
      success: true,
      email: normalizedEmail,
      token,
    });
  });

  app.post('/api/auth/change-password', requireAdminAuth, (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      res.status(400).json({ success: false, message: 'Both current and new passwords are required.' });
      return;
    }
    const result = changeServerAdminPassword(currentPassword, newPassword);
    res.status(result.success ? 200 : 400).json(result);
  });

  // 3. Real-Time Cloud CMS API + SSE Stream + IndexNow Sync
  app.get('/api/cms', async (req, res) => {
    const data = await loadSiteData();
    const baseUrl = resolvePublicBaseUrl(req);
    const key = getIndexNowKey();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      data,
      cloudBackend: getCloudBackendName(),
      indexNowKeyLocation: `${baseUrl}/${key}.txt`,
      lastIndexNow: getLastIndexNowResult(),
    });
  });

  app.get('/api/cms/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    sseClients.add(res);
    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.put('/api/cms', requireAdminAuth, async (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || !body.settings || typeof body.settings !== 'object') {
      res.status(400).json({ success: false, message: 'Invalid CMS payload.' });
      return;
    }

    const { payload, backend } = await saveSiteData(body);
    broadcastCmsUpdate(payload);

    // Trigger IndexNow API ping in background whenever Admin updates CMS content
    const baseUrl = resolvePublicBaseUrl(req);
    const indexNow = await pingIndexNow(baseUrl);

    res.json({
      success: true,
      data: payload,
      cloudBackend: backend,
      indexNow,
    });
  });

  app.post('/api/indexnow', requireAdminAuth, async (req, res) => {
    const baseUrl = resolvePublicBaseUrl(req);
    const result = await pingIndexNow(baseUrl);
    res.json({ success: result.status !== 'error', indexNow: result });
  });

  // 4. Inquiries & Registrations Persistence
  app.get('/api/inquiries', requireAdminAuth, (_req, res) => {
    res.json({ success: true, ...loadInquiries() });
  });

  app.post('/api/inquiries/child', (req, res) => {
    const body = req.body || {};
    if (typeof body.childName !== 'string' || !body.childName.trim()) {
      res.status(400).json({ success: false, message: 'Child name is required.' });
      return;
    }
    const bundle = loadInquiries();
    const record = {
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : `reg-${Date.now()}`,
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
      status: 'pending' as const,
    };
    bundle.childRegistrations = [record, ...bundle.childRegistrations];
    saveInquiries(bundle);
    res.json({ success: true, record });
  });

  app.post('/api/inquiries/adult', (req, res) => {
    const body = req.body || {};
    if (typeof body.applicantName !== 'string' || !body.applicantName.trim()) {
      res.status(400).json({ success: false, message: 'Applicant name is required.' });
      return;
    }
    const bundle = loadInquiries();
    const record = {
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : `mem-${Date.now()}`,
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
      status: 'pending' as const,
    };
    bundle.adultMemberships = [record, ...bundle.adultMemberships];
    saveInquiries(bundle);
    res.json({ success: true, record });
  });

  app.post('/api/inquiries/contact', (req, res) => {
    const body = req.body || {};
    if (typeof body.name !== 'string' || typeof body.message !== 'string') {
      res.status(400).json({ success: false, message: 'Name and message are required.' });
      return;
    }
    const bundle = loadInquiries();
    const record = {
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : `msg-${Date.now()}`,
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
      read: false,
    };
    bundle.contactMessages = [record, ...bundle.contactMessages];
    saveInquiries(bundle);
    res.json({ success: true, record });
  });

  app.post('/api/inquiries/donor', (req, res) => {
    const body = req.body || {};
    if (typeof body.nameOrOrg !== 'string' || !body.nameOrOrg.trim()) {
      res.status(400).json({ success: false, message: 'Name or organization is required.' });
      return;
    }
    const bundle = loadInquiries();
    const record = {
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : `dinq-${Date.now()}`,
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
      status: 'new' as const,
    };
    bundle.donorInquiries = [record, ...bundle.donorInquiries];
    saveInquiries(bundle);
    res.json({ success: true, record });
  });

  app.post('/api/inquiries/partner', (req, res) => {
    const body = req.body || {};
    if (typeof body.orgName !== 'string' || !body.orgName.trim()) {
      res.status(400).json({ success: false, message: 'Organization name is required.' });
      return;
    }
    const bundle = loadInquiries();
    const record = {
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : `pinq-${Date.now()}`,
      dateSubmitted: body.dateSubmitted || new Date().toISOString().split('T')[0],
      status: 'new' as const,
    };
    bundle.partnershipInquiries = [record, ...bundle.partnershipInquiries];
    saveInquiries(bundle);
    res.json({ success: true, record });
  });

  app.patch('/api/inquiries/:type/:id', requireAdminAuth, (req, res) => {
    const { type, id } = req.params;
    const bundle = loadInquiries();
    if (type === 'child' && req.body?.status) {
      bundle.childRegistrations = bundle.childRegistrations.map((r) =>
        r.id === id ? { ...r, status: req.body.status } : r
      );
    } else if (type === 'adult' && req.body?.status) {
      bundle.adultMemberships = bundle.adultMemberships.map((m) =>
        m.id === id ? { ...m, status: req.body.status } : m
      );
    } else if (type === 'contact') {
      bundle.contactMessages = bundle.contactMessages.map((m) =>
        m.id === id ? { ...m, read: true } : m
      );
    } else if (type === 'donor' && req.body?.status) {
      bundle.donorInquiries = bundle.donorInquiries.map((d) =>
        d.id === id ? { ...d, status: req.body.status } : d
      );
    } else if (type === 'partner' && req.body?.status) {
      bundle.partnershipInquiries = bundle.partnershipInquiries.map((p) =>
        p.id === id ? { ...p, status: req.body.status } : p
      );
    }
    saveInquiries(bundle);
    res.json({ success: true });
  });

  app.delete('/api/inquiries/:type/:id', requireAdminAuth, (req, res) => {
    const { type, id } = req.params;
    const bundle = loadInquiries();
    if (type === 'child') {
      bundle.childRegistrations = bundle.childRegistrations.filter((r) => r.id !== id);
    } else if (type === 'adult') {
      bundle.adultMemberships = bundle.adultMemberships.filter((m) => m.id !== id);
    } else if (type === 'contact') {
      bundle.contactMessages = bundle.contactMessages.filter((m) => m.id !== id);
    } else if (type === 'donor') {
      bundle.donorInquiries = bundle.donorInquiries.filter((d) => d.id !== id);
    } else if (type === 'partner') {
      bundle.partnershipInquiries = bundle.partnershipInquiries.filter((p) => p.id !== id);
    }
    saveInquiries(bundle);
    res.json({ success: true });
  });

  // 5. Vite Dev Middleware / Production Static + Dynamic SSR Meta/JSON-LD HTML Injection
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const templatePath = path.join(ROOT_DIR, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf8');
        const data = await loadSiteData();
        const baseUrl = resolvePublicBaseUrl(req);
        template = injectDynamicSeoIntoHtml(template, req.path, data, baseUrl);
        const html = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.use('*', async (req, res) => {
      const distIndex = path.join(distDir, 'index.html');
      const rawHtml = fs.existsSync(distIndex)
        ? fs.readFileSync(distIndex, 'utf8')
        : fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
      const data = await loadSiteData();
      const baseUrl = resolvePublicBaseUrl(req);
      const html = injectDynamicSeoIntoHtml(rawHtml, req.path, data, baseUrl);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RKF full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
