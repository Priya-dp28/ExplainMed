import express from 'express';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const FIREBASE_CONFIG_PATH = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseProjectId: string = fs.existsSync(FIREBASE_CONFIG_PATH)
  ? String(JSON.parse(fs.readFileSync(FIREBASE_CONFIG_PATH, 'utf8')).projectId || '')
  : '';

const MODALITY_CLASSES: Record<string, string[]> = {
  xray: ['Normal', 'Pneumonia'],
  mri: ['Glioma', 'Meningioma', 'Pituitary', 'No tumor'],
  ct_scan: ['Normal', 'Pulmonary Nodule', 'Ground-Glass Opacity', 'Effusion'],
};

const MODALITY_LABELS: Record<string, string> = {
  xray: 'X-ray',
  mri: 'MRI',
  ct_scan: 'CT Scan',
};

const SUPPORTED_LANGUAGES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (हिन्दी)',
  ta: 'Tamil (தமிழ்)',
  te: 'Telugu (తెలుగు)',
  ml: 'Malayalam (മലയാളം)',
  kn: 'Kannada (ಕನ್ನಡ)',
  bn: 'Bengali (বাংলা)',
  mr: 'Marathi (मराठी)',
  es: 'Spanish (Español)',
  fr: 'French (Français)',
  de: 'German (Deutsch)',
  pt: 'Portuguese (Português)',
  ar: 'Arabic (العربية)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  zh: 'Simplified Chinese (中文)',
};

let cachedCerts: Record<string, string> = {};
let certsExpireAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpireAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!resp.ok) {
    throw new Error('Failed to fetch Firebase Auth public certificates.');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpireAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

async function verifyFirebaseIdToken(authHeader: string | undefined): Promise<{ uid: string; email?: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing Authorization Bearer token.');
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));

  if (header.alg !== 'RS256' || typeof header.kid !== 'string') {
    throw new Error('Unsupported token signing algorithm.');
  }

  const certs = await getFirebasePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('Unknown signing key identifier.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const validSig = verifier.verify(cert, Buffer.from(sigB64, 'base64url'));
  if (!validSig) {
    throw new Error('Invalid token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!firebaseProjectId) {
    throw new Error('Firebase project configuration is unavailable on the server.');
  }
  if (payload.aud !== firebaseProjectId) {
    throw new Error('Token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${firebaseProjectId}`) {
    throw new Error('Token issuer mismatch.');
  }
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Token subject missing.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Session token expired. Please sign in again.');
  }

  return { uid: payload.sub, email: typeof payload.email === 'string' ? payload.email : undefined };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ExplainMed',
      mode: 'gemini-multimodal-simulated',
      geminiConfigured: Boolean(getGeminiClient()),
      firebaseConfigured: Boolean(firebaseProjectId),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      try {
        await verifyFirebaseIdToken(req.headers.authorization);
      } catch (authErr: any) {
        return res.status(401).json({ error: authErr?.message || 'Authentication required.' });
      }

      const { imageBase64, mimeType, modality, language } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        modality?: string;
        language?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'Missing imageBase64 payload.' });
      }
      if (!modality || !(modality in MODALITY_CLASSES)) {
        return res.status(400).json({ error: 'Invalid or unsupported modality.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured in Settings > Secrets. Add GEMINI_API_KEY to run multimodal image analysis.',
        });
      }

      const cleanMime = mimeType && mimeType.startsWith('image/') ? mimeType : 'image/png';
      const classes = MODALITY_CLASSES[modality];
      const modalityLabel = MODALITY_LABELS[modality];
      const langCode = language && language in SUPPORTED_LANGUAGES ? language : 'en';
      const targetLanguageName = SUPPORTED_LANGUAGES[langCode];

      const schema = {
        type: 'object',
        properties: {
          predictedClass: { type: 'string', enum: classes },
          confidence: { type: 'number' },
          probabilities: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                label: { type: 'string' },
                probability: { type: 'number' },
              },
              required: ['label', 'probability'],
            },
          },
          attentionRegions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                xNorm: { type: 'number' },
                yNorm: { type: 'number' },
                radiusNorm: { type: 'number' },
                weight: { type: 'number' },
                regionLabel: { type: 'string' },
              },
              required: ['xNorm', 'yNorm', 'radiusNorm', 'weight', 'regionLabel'],
            },
          },
          naturalLanguageExplanation: { type: 'string' },
          clinicalObservation: { type: 'string' },
          modelComparison: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                architecture: { type: 'string', enum: ['ResNet50', 'DenseNet121', 'EfficientNet-B0'] },
                predictedClass: { type: 'string' },
                confidence: { type: 'number' },
                focusSummary: { type: 'string' },
                probabilities: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      label: { type: 'string' },
                      probability: { type: 'number' },
                    },
                    required: ['label', 'probability'],
                  },
                },
              },
              required: ['architecture', 'predictedClass', 'confidence', 'focusSummary', 'probabilities'],
            },
          },
        },
        required: [
          'predictedClass',
          'confidence',
          'probabilities',
          'attentionRegions',
          'naturalLanguageExplanation',
          'clinicalObservation',
          'modelComparison',
        ],
      };

      const prompt = [
        `You are an explainable medical imaging AI research simulator analyzing an ${modalityLabel} image.`,
        `Classify the visual findings strictly into one of: ${classes.join(', ')}. Keep predictedClass and probabilities[].label in exact English enum strings from [${classes.join(', ')}].`,
        `Important honesty and language rules:`,
        `1. Inspect the actual image carefully. Identify 1 to 3 normalized spatial attention regions (xNorm, yNorm in [0.1, 0.9], radiusNorm in [0.10, 0.28], weight in [0.3, 1.0]) corresponding to the exact anatomical regions or visual features visible in THIS image.`,
        `2. Provide calibrated probabilities summing to 1.0 across [${classes.join(', ')}].`,
        `3. Provide simulated comparison outputs for ResNet50, DenseNet121, and EfficientNet-B0 reflecting how these three architectures compare on this image.`,
        `4. Write naturalLanguageExplanation, clinicalObservation, attentionRegions[].regionLabel, and modelComparison[].focusSummary clearly in ${targetLanguageName} so a patient or student fluent in ${targetLanguageName} can easily understand what regions the model focused on and why—followed by a clear note that this is a simulated educational output and not a medical diagnosis.`,
      ].join('\n');

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      const isTransientError = (err: any): boolean => {
        const status = Number(err?.status || err?.code || 0);
        const msg = String(err?.message || '').toLowerCase();
        return (
          status === 503 ||
          status === 429 ||
          status === 500 ||
          status === 502 ||
          status === 504 ||
          msg.includes('503') ||
          msg.includes('high demand') ||
          msg.includes('unavailable') ||
          msg.includes('overloaded') ||
          msg.includes('temporarily')
        );
      };

      const attempts: Array<{ model: string; useThinkingLow: boolean; delayBeforeMs: number }> = [
        { model: 'gemini-4-hydrogen', useThinkingLow: true, delayBeforeMs: 0 },
        { model: 'gemini-4-hydrogen', useThinkingLow: true, delayBeforeMs: 1200 },
        { model: 'gemini-3.5-flash-lite', useThinkingLow: false, delayBeforeMs: 400 },
        { model: 'gemini-3.5-flash-lite', useThinkingLow: false, delayBeforeMs: 1600 },
      ];

      let interaction: any = null;
      let usedModel = 'gemini-4-hydrogen';
      let lastErr: any = null;

      for (const attempt of attempts) {
        if (attempt.delayBeforeMs > 0) {
          await sleep(attempt.delayBeforeMs);
        }
        try {
          usedModel = attempt.model;
          interaction = await ai.interactions.create({
            model: attempt.model,
            input: [
              {
                type: 'image',
                mime_type: cleanMime,
                data: imageBase64,
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
            system_instruction:
              'You provide objective, visual-feature-grounded educational medical image analysis JSON. Never claim clinical diagnosis.',
            ...(attempt.useThinkingLow ? { generation_config: { thinking_level: 'low' as const } } : {}),
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema,
            },
            store: false,
          });
          lastErr = null;
          break;
        } catch (err: any) {
          lastErr = err;
          if (!isTransientError(err)) {
            throw err;
          }
          console.warn(`Transient error on ${attempt.model}: ${err?.message || err}`);
        }
      }

      if (lastErr || !interaction) {
        throw lastErr || new Error('Gemini service is temporarily busy. Please try again in a few seconds.');
      }

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'Gemini returned an empty response.' });
      }

      const parsed = JSON.parse(rawText);
      const normalizeProbs = (arr: Array<{ label: string; probability: number }>) => {
        const map = new Map(arr.map((item) => [item.label, Math.max(0, Number(item.probability) || 0)]));
        const aligned = classes.map((cls) => ({ label: cls, probability: map.get(cls) ?? 0 }));
        const sum = aligned.reduce((acc, item) => acc + item.probability, 0);
        if (sum <= 0) {
          const even = 1 / classes.length;
          return classes.map((cls) => ({ label: cls, probability: even }));
        }
        return aligned.map((item) => ({ label: item.label, probability: item.probability / sum }));
      };

      const normProbs = normalizeProbs(parsed.probabilities || []);
      const top = normProbs.reduce((a, b) => (b.probability > a.probability ? b : a), normProbs[0]);

      const comparison = (parsed.modelComparison || []).map((m: any) => {
        const mProbs = normalizeProbs(m.probabilities || []);
        const mTop = mProbs.reduce((a, b) => (b.probability > a.probability ? b : a), mProbs[0]);
        return {
          architecture: m.architecture,
          predictedClass: mTop.label,
          confidence: mTop.probability,
          focusSummary: String(m.focusSummary || ''),
          probabilities: mProbs,
        };
      });

      return res.json({
        simulated: true,
        simulationSource: `Gemini Multimodal API (${usedModel})`,
        modality,
        modalityLabel,
        predictedClass: top.label,
        confidence: top.probability,
        probabilities: normProbs,
        attentionRegions: (parsed.attentionRegions || []).slice(0, 3),
        naturalLanguageExplanation: String(parsed.naturalLanguageExplanation || ''),
        clinicalObservation: String(parsed.clinicalObservation || ''),
        modelComparison: comparison,
        explanationLanguage: langCode,
        disclaimer: 'For research and education only. Not for clinical use.',
      });
    } catch (err: any) {
      console.error('Analyze error:', err?.message || err);
      const statusCode = err?.status && Number.isInteger(err.status) ? err.status : 500;
      const rawMsg = String(err?.message || 'Failed to analyze image with Gemini API.');
      const friendlyMsg =
        statusCode === 503 || rawMsg.toLowerCase().includes('high demand')
          ? 'The Gemini AI models are temporarily busy due to high demand (503). Please click Retry Analysis in a moment.'
          : rawMsg;
      return res.status(statusCode).json({
        error: friendlyMsg,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
<<<<<<< HEAD
    console.log(`ExplainMed server running at http://localhost:${PORT}`);
=======
    console.log(`ExplainMed Express + Vite server listening on http://0.0.0.0:${PORT}`);
>>>>>>> c102804503d55645fded5cbb8525901c716bfad5
  });
}

startServer().catch((err) => {
  console.error('Failed to start ExplainMed server:', err);
  process.exit(1);
});
