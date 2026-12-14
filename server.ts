import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/coach/analyze', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: 'Typing Coach requires GEMINI_API_KEY to be configured on the server.',
      });
    }

    const { question, summary, language } = req.body ?? {};
    if (!question || typeof question !== 'string' || question.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide a typing question or diagnostic request.' });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are the GlobalType Academy Typing Coach.',
        'Provide clear, practical, structured advice on typing technique, finger posture, accuracy habits, speed plateaus, and practice drills.',
        'Reference the learner metrics accurately if provided, without inventing statistics.',
        'Respond concisely in the requested interface language when possible.',
      ].join(' ');

      const contextText = summary
        ? `Learner snapshot: ${JSON.stringify(summary)}. Interface language: ${language || 'en'}.\n\nQuestion: ${question.trim()}`
        : `Interface language: ${language || 'en'}.\n\nQuestion: ${question.trim()}`;

      const callCoach = () => {
        const reqPromise = ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: contextText,
          config: {
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.MEDIUM,
            },
          },
        });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('503_TIMEOUT')), 22000)
        );
        return Promise.race([reqPromise, timeoutPromise]);
      };

      let response;
      try {
        response = await callCoach();
      } catch (firstErr: unknown) {
        const firstMsg = firstErr instanceof Error ? firstErr.message : '';
        if (/503|429|UNAVAILABLE|high demand|RESOURCE_EXHAUSTED|503_TIMEOUT/i.test(firstMsg)) {
          await new Promise((r) => setTimeout(r, 800));
          response = await callCoach();
        } else {
          throw firstErr;
        }
      }

      return res.json({
        answer: response.text ?? 'No coaching response was returned.',
        model: 'gemini-4-hydrogen',
      });
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'Unable to reach coaching service.';
      if (/503|429|UNAVAILABLE|high demand|RESOURCE_EXHAUSTED|503_TIMEOUT/i.test(rawMessage)) {
        return res.status(503).json({
          error: 'The Typing Coach service is temporarily busy. Please try again in a few seconds.',
        });
      }
      return res.status(500).json({ error: 'Unable to complete the Typing Coach request right now.' });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlobalType Academy listening on http://localhost:${PORT}`);
  });
}

startServer();
