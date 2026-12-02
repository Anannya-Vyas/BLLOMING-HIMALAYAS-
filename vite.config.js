import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function sharcoGeminiProxyPlugin() {
  return {
    name: 'sharco-gemini-proxy',
    configureServer(server) {
      server.middlewares.use('/api/contribute', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
          return;
        }

        const env = loadEnv(server.config.mode, process.cwd(), '');
        const driveUrl = (env.DRIVE_UPLOAD_URL || env.VITE_DRIVE_UPLOAD_URL || '').trim();

        if (!driveUrl) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, mode: 'local-only' }));
          return;
        }

        try {
          let bodyStr = '';
          for await (const chunk of req) {
            bodyStr += chunk;
          }
          const upstream = await fetch(driveUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: bodyStr,
          });
          const text = await upstream.text();
          res.statusCode = upstream.ok ? 200 : 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(text);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: err?.message || 'Forwarding error' }));
        }
      });

      server.middlewares.use('/api/sharco', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
          return;
        }

        const env = loadEnv(server.config.mode, process.cwd(), '');
        const groqKey = (env.GROQ_API_KEY || '').trim();
        const geminiKey = (env.GEMINI_API_KEY || '').trim();

        if (!groqKey && !geminiKey) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, configured: false }));
          return;
        }

        try {
          let bodyStr = '';
          for await (const chunk of req) {
            bodyStr += chunk;
          }
          const { query, speciesContext } = JSON.parse(bodyStr || '{}');
          if (!query || typeof query !== 'string') {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: 'Missing query' }));
            return;
          }

          const systemPrompt =
            'You are Sharco, an intelligent, friendly botanical and data-science assistant for the "Blooming Himalayas" interactive digital flora atlas. ' +
            'Answer concisely (3-6 sentences or clear bullet points) in a helpful, educational tone suitable for voice readout and classroom demonstration. ' +
            'Use the provided curated Himalayan dataset context accurately. Never invent geographic sightings, conservation statuses, or unverified scientific statistics; ' +
            'when something is uncertain or outside the curated dataset, clearly state that it requires external botanical verification (e.g., POWO, India Flora Online, BSI, or GBIF).\n\n' +
            'Curated Species Context:\n' +
            JSON.stringify(speciesContext || []);

          if (groqKey) {
            const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${groqKey}`,
              },
              body: JSON.stringify({
                model: 'openai/gpt-oss-20b',
                temperature: 0.4,
                max_tokens: 450,
                messages: [
                  { role: 'system', content: systemPrompt },
                  { role: 'user', content: query },
                ],
              }),
            });

            const groqData = await groqRes.json();
            const replyText = groqData?.choices?.[0]?.message?.content?.trim() || '';

            if (groqRes.ok && replyText) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({
                  ok: true,
                  configured: true,
                  reply: replyText,
                  mode: 'Sharco · Groq AI',
                })
              );
              return;
            }
          }

          if (!geminiKey) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, configured: true, error: 'Groq response empty' }));
            return;
          }

          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
              geminiKey
            )}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: 'user', parts: [{ text: query }] }],
                generationConfig: {
                  temperature: 0.4,
                  maxOutputTokens: 450,
                },
              }),
            }
          );

          const data = await geminiRes.json();
          const replyText =
            data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') ||
            '';

          if (!geminiRes.ok || !replyText) {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                configured: true,
                error: data?.error?.message || 'Gemini response empty',
              })
            );
            return;
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: true,
              configured: true,
              reply: replyText,
              mode: 'Sharco · Gemini AI',
            })
          );
        } catch (err) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              ok: false,
              configured: true,
              error: err?.message || 'Proxy error',
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sharcoGeminiProxyPlugin()],
});
