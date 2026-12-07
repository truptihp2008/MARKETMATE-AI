import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getLanguageInstruction(language: string): string {
  if (language === 'Kannada') {
    return 'CRITICAL: Write 100% of ALL text values in natural, warm, everyday spoken Kannada using Kannada script (ಕನ್ನಡ ಲಿಪಿ) ONLY. Translate/transliterate any English shop details, offer names, time labels (e.g. "ಬೆಳಗ್ಗೆ · 8:30 AM", "ಮಧ್ಯಾಹ್ನ · 1:00 PM", "ಸಂಜೆ · 5:30 PM"), video headlines, price text (e.g. "₹120 / ಕೆ.ಜಿ"), and call-to-action (e.g. "ಈಗಲೇ ಕರೆ ಅಥವಾ ಆರ್ಡರ್ ಮಾಡಿ!") into natural Kannada. NEVER leave English sentences or English marketing words.';
  }
  if (language === 'Hindi') {
    return 'CRITICAL: Write 100% of ALL text values in natural, warm, everyday spoken Hindi using Devanagari script (देवनागरी लिपि) ONLY. Translate/transliterate any English shop details, offer names, time labels (e.g. "सुबह · 8:30 AM", "दोपहर · 1:00 PM", "शाम · 5:30 PM"), video headlines, price text (e.g. "₹120 / किलो"), and call-to-action (e.g. "अभी कॉल या ऑर्डर करें!") into natural Hindi. NEVER leave English sentences or English marketing words.';
  }
  return 'Write ALL response text in simple, warm, everyday Indian English that any local shopkeeper can read in seconds. Never use marketing jargon.';
}

function getFriendlyErrorMessage(err: unknown, fallback: string): string {
  const raw = err instanceof Error ? err.message : fallback;
  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return 'Our AI helper is busy right now due to high demand. Please tap again in a few seconds.';
  }
  if (raw.includes('API_KEY') || raw.includes('GEMINI_API_KEY')) {
    return 'Gemini API key is missing or invalid. Please check Settings > Secrets.';
  }
  if (raw.startsWith('{') && raw.includes('"message"')) {
    try {
      const parsed = JSON.parse(raw);
      return parsed?.error?.message || parsed?.message || fallback;
    } catch {
      return fallback;
    }
  }
  return raw || fallback;
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('500') ||
    msg.includes('ECONNRESET') ||
    msg.includes('fetch failed')
  );
}

async function generateJsonContent(
  ai: GoogleGenAI,
  contents: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>
): Promise<string> {
  const attempts: Array<{ model: string; useThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 0 },
    { model: 'gemini-4-hydrogen', useThinking: true, delayMs: 500 },
    { model: 'gemini-3.1-flash-lite', useThinking: false, delayMs: 300 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents,
        config: {
          systemInstruction,
          ...(attempt.useThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      const text = response.text?.trim();
      if (text) return text;
    } catch (err) {
      lastError = err;
      if (!isRetryableError(err)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error('Could not generate response from Gemini.');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/generate-ad', async (req: Request, res: Response) => {
    try {
      const {
        ownerName,
        shopName,
        cityArea,
        phone,
        openHours,
        tagline,
        category,
        productPrompt,
        priceDeal,
        adHighlight,
        language,
      } = req.body ?? {};

      if (!productPrompt || typeof productPrompt !== 'string' || !productPrompt.trim()) {
        res.status(400).json({ error: 'Please type or speak what you want to sell today.' });
        return;
      }

      const safeOwner = typeof ownerName === 'string' && ownerName.trim() ? ownerName.trim() : '';
      const safeShop = typeof shopName === 'string' && shopName.trim() ? shopName.trim() : 'Our Local Shop';
      const safeArea = typeof cityArea === 'string' && cityArea.trim() ? cityArea.trim() : 'your neighbourhood';
      const safePhone = typeof phone === 'string' && phone.trim() ? phone.trim() : '';
      const safeHours = typeof openHours === 'string' && openHours.trim() ? openHours.trim() : '';
      const safeTagline = typeof tagline === 'string' && tagline.trim() ? tagline.trim() : '';
      const safeCategory = typeof category === 'string' && category.trim() ? category.trim() : 'Local Shop';
      const safePriceDeal = typeof priceDeal === 'string' && priceDeal.trim() ? priceDeal.trim() : '';
      const safeHighlight = typeof adHighlight === 'string' && adHighlight.trim() ? adHighlight.trim() : '';
      const safeLang = typeof language === 'string' && ['English', 'Kannada', 'Hindi'].includes(language) ? language : 'English';

      const ai = getGeminiClient();

      const langExampleBlock =
        safeLang === 'Kannada'
          ? `Kannada Script Style Guide:
- whatsappMessage: Write the full WhatsApp Business Ad in Kannada script (ಕನ್ನಡ), e.g., "🥭 ಶ್ರೀ ಲಕ್ಷ್ಮೀ ಹಣ್ಣುಗಳು — ಇಂದಿನ ವಿಶೇಷ ಆಫರ್!..." Include shop name, area, price, timings, and phone number naturally in Kannada.
- socialMediaCaption: Write the Instagram/Facebook caption in Kannada with Kannada/local hashtags like #ತಾಜಾಹಣ್ಣುಗಳು #ಸ್ಥಳೀಯಅಂಗಡಿ #ವಿಶೇಷಆಫರ್.
- bestTimeToPost timeLabel examples: "ಬೆಳಗ್ಗೆ · 8:30 AM", "ಮಧ್ಯಾಹ್ನ · 1:00 PM", "ಸಂಜೆ · 5:30 PM".
- videoAd examples: headline "ತಾಜಾ ಅಲ್ಫೋನ್ಸೊ ಮಾವು", priceHighlight "${safePriceDeal || '₹120 / ಕೆ.ಜಿ'}", callToAction "ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ!".`
          : safeLang === 'Hindi'
          ? `Hindi Script Style Guide:
- whatsappMessage: Write the full WhatsApp Business Ad in Hindi Devanagari script (हिन्दी), e.g., "🥭 श्री लक्ष्मी फ्रूट्स — आज का खास ऑफर!..." Include shop name, area, price, timings, and phone number naturally in Hindi.
- socialMediaCaption: Write the Instagram/Facebook caption in Hindi with Hindi/local hashtags like #ताज़ाफल #लोकलदुकान #आजकाऑफर.
- bestTimeToPost timeLabel examples: "सुबह · 8:30 AM", "दोपहर · 1:00 PM", "शाम · 5:30 PM".
- videoAd examples: headline "ताज़ा अल्फांसो आम", priceHighlight "${safePriceDeal || '₹120 / किलो'}", callToAction "अभी ऑर्डर करें!".`
          : `English Style Guide:
- bestTimeToPost timeLabel examples: "Morning · 8:30 AM", "Afternoon · 1:00 PM", "Evening · 5:30 PM".
- videoAd examples: headline "Sweet Alphonso Mangoes", priceHighlight "${safePriceDeal || 'Special Offer!'}", callToAction "Call or Order Now!".`;

      const systemInstruction = `You are MarketMate AI, a warm, helpful neighbour helping a small local shopkeeper write a complete, proper Business Ad.
${getLanguageInstruction(safeLang)}
ZERO marketing jargon (never say CTR, ROI, conversion, funnel, target demographic, CTA, engagement, branding, or USP).`;

      const prompt = `
Business Ad Details:
- Shop / Business Name: ${safeShop}
${safeOwner ? `- Owner Name: ${safeOwner}` : ''}
- City / Area & Landmark: ${safeArea}
- Shop Type: ${safeCategory}
${safePhone ? `- Phone / WhatsApp: ${safePhone} (include this contact number clearly in the WhatsApp & social ad)` : ''}
${safeHours ? `- Open Timings: ${safeHours} (mention timings clearly so customers know when to visit)` : ''}
${safeTagline ? `- Shop Specialty / Delivery Note: ${safeTagline}` : ''}
- What they want to sell today: ${productPrompt.trim()}
${safePriceDeal ? `- Exact Price or Offer Deal: ${safePriceDeal} (feature this prominently in the ad and videoAd.priceHighlight)` : ''}
${safeHighlight ? `- Occasion / Ad Highlight: ${safeHighlight}` : ''}

${langExampleBlock}

Create 7 helpful, super simple pieces for this proper Business Ad (EVERY field must be written in ${safeLang}):
1. whatsappMessage: A complete, well-formatted local Business Ad for WhatsApp with friendly emojis, clear shop name at the top, what is on offer + exact price/deal, area/landmark, shop timings, phone/WhatsApp number, and a warm invite to call, message, or walk in today.
2. socialMediaCaption: A ready-to-post Instagram & Facebook business post with friendly emojis, shop name, offer & price, location, timings/contact, and 3-4 simple local hashtags in ${safeLang}.
3. whoWillBuy: 3 simple everyday customer groups nearby who would love this today (each with a fitting emoji, short group name, and 1 short friendly reason in ${safeLang}).
4. offerIdea: 1 easy, practical discount or combo idea they can offer today without any apps or complicated rules (a short catchy title + 1 simple sentence explaining how in ${safeLang}).
5. campaignIdea: A simple tailored promotion plan based on this product and the customer groups above (title: 3-6 words; summary: 1-2 simple sentences on how to reach those buyers today in ${safeLang}).
6. bestTimeToPost: A simple 1-day plan with exactly 3 time slots (Morning, Afternoon, Evening) in ${safeLang} telling them what time to share on WhatsApp Status / social media and why in plain everyday words.
7. videoAd: Short, punchy text in ${safeLang} for a vertical WhatsApp Status video card (headline: 2-5 words; priceHighlight: short price or deal; emojis: 3 relevant product emojis; callToAction: 2-4 words).
`;

      const rawText = await generateJsonContent(ai, prompt, systemInstruction, {
        type: Type.OBJECT,
        properties: {
          whatsappMessage: {
            type: Type.STRING,
            description: `Complete Business Ad WhatsApp message in ${safeLang} with emojis.`,
          },
          socialMediaCaption: {
            type: Type.STRING,
            description: `Ready-to-post Instagram & Facebook caption in ${safeLang} with emojis and local hashtags.`,
          },
          whoWillBuy: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                emoji: { type: Type.STRING, description: 'One friendly emoji.' },
                group: { type: Type.STRING, description: `Customer group name in ${safeLang}.` },
                reason: { type: Type.STRING, description: `Simple 1-sentence reason in ${safeLang}.` },
              },
              required: ['emoji', 'group', 'reason'],
            },
            description: `3 simple customer groups nearby in ${safeLang}.`,
          },
          offerIdea: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: `Short easy offer title in ${safeLang}.` },
              detail: { type: Type.STRING, description: `1-2 simple sentences explaining the offer in ${safeLang}.` },
            },
            required: ['title', 'detail'],
          },
          campaignIdea: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: `Short promotion title in ${safeLang}.` },
              summary: { type: Type.STRING, description: `1-2 simple sentences in ${safeLang}.` },
            },
            required: ['title', 'summary'],
          },
          bestTimeToPost: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeLabel: { type: Type.STRING, description: `Time of day and clock time in ${safeLang}.` },
                action: { type: Type.STRING, description: `Simple 1-sentence instruction in ${safeLang}.` },
              },
              required: ['timeLabel', 'action'],
            },
            description: `3 simple 1-day posting steps in ${safeLang}.`,
          },
          videoAd: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING, description: `Big bold 2-5 word offer headline in ${safeLang}.` },
              priceHighlight: { type: Type.STRING, description: `Short price or deal text in ${safeLang}.` },
              emojis: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 relevant product emojis.',
              },
              callToAction: { type: Type.STRING, description: `Short 2-4 word order button text in ${safeLang}.` },
            },
            required: ['headline', 'priceHighlight', 'emojis', 'callToAction'],
          },
        },
        required: [
          'whatsappMessage',
          'socialMediaCaption',
          'whoWillBuy',
          'offerIdea',
          'campaignIdea',
          'bestTimeToPost',
          'videoAd',
        ],
      });

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      console.error('Error generating ad:', err);
      res.status(500).json({
        error: getFriendlyErrorMessage(err, 'Could not create your ad right now. Please try again.'),
      });
    }
  });

  app.post('/api/ai-tip', async (req: Request, res: Response) => {
    try {
      const { shopName, cityArea, category, peopleSaw, peopleMessaged, lastAdItem, language } = req.body ?? {};
      const safeShop = typeof shopName === 'string' && shopName.trim() ? shopName.trim() : 'your shop';
      const safeArea = typeof cityArea === 'string' && cityArea.trim() ? cityArea.trim() : 'your area';
      const safeCategory = typeof category === 'string' && category.trim() ? category.trim() : 'local shop';
      const safeLang = typeof language === 'string' && ['English', 'Kannada', 'Hindi'].includes(language) ? language : 'English';
      const saw = Number.isFinite(Number(peopleSaw)) ? Number(peopleSaw) : 0;
      const messaged = Number.isFinite(Number(peopleMessaged)) ? Number(peopleMessaged) : 0;
      const replyRate = saw > 0 ? Math.min(100, Math.round((messaged / saw) * 100)) : 0;

      const ai = getGeminiClient();

      const systemInstruction = `You are MarketMate AI, a kind, encouraging helper for a local shopkeeper.
ZERO marketing jargon! Never say metrics, conversion, engagement, funnel, ROI, or CTR.
${getLanguageInstruction(safeLang)}`;

      const prompt = `
Shop: ${safeShop} (${safeCategory}) in ${safeArea}
Latest item promoted: ${typeof lastAdItem === 'string' && lastAdItem.trim() ? lastAdItem.trim() : 'Daily shop offer'}
People who saw their offer: ${saw}
People who messaged or visited: ${messaged}
Replies out of 100 views: ${replyRate}%

Give in ${safeLang}:
1. encouragement: A cheerful 3 to 6 word praise/status line.
2. tip: ONE super practical, easy 2-sentence tip based on these exact numbers.
`;

      const rawText = await generateJsonContent(ai, prompt, systemInstruction, {
        type: Type.OBJECT,
        properties: {
          encouragement: { type: Type.STRING },
          tip: { type: Type.STRING },
        },
        required: ['encouragement', 'tip'],
      });

      res.json(JSON.parse(rawText));
    } catch (err: unknown) {
      console.error('Error generating AI tip:', err);
      res.status(500).json({
        error: getFriendlyErrorMessage(err, 'Could not load your AI tip right now.'),
      });
    }
  });

  app.post('/api/ask-assistant', async (req: Request, res: Response) => {
    try {
      const { question, shop, results, language } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        res.status(400).json({ error: 'Please type a question for MarketMate AI.' });
        return;
      }

      const safeShop =
        typeof shop?.shopName === 'string' && shop.shopName.trim()
          ? shop.shopName.trim()
          : 'your shop';
      const safeArea =
        typeof shop?.cityArea === 'string' && shop.cityArea.trim()
          ? shop.cityArea.trim()
          : 'your area';
      const safeCategory =
        typeof shop?.category === 'string' && shop.category.trim()
          ? shop.category.trim()
          : 'local shop';
      const safeLang =
        typeof language === 'string' && ['English', 'Kannada', 'Hindi'].includes(language)
          ? language
          : 'English';

      const saw = Number.isFinite(Number(results?.peopleSaw)) ? Number(results.peopleSaw) : 0;
      const messaged = Number.isFinite(Number(results?.peopleMessaged))
        ? Number(results.peopleMessaged)
        : 0;
      const adsCreated = Number.isFinite(Number(results?.adsCreated)) ? Number(results.adsCreated) : 0;
      const lastItem =
        typeof results?.lastAdItem === 'string' && results.lastAdItem.trim()
          ? results.lastAdItem.trim()
          : 'None yet';

      const ai = getGeminiClient();

      const systemInstruction = `You are MarketMate AI, a warm, helpful assistant for a small local shopkeeper.
ZERO marketing jargon! Keep your reply super simple, practical, and easy to read in 2 to 4 short sentences.
${getLanguageInstruction(safeLang)}`;

      const prompt = `
Use the shop's real context below if the user asks about their sales, views, stock, or pricing.

Shop Context:
- Shop Name: ${safeShop}
- City / Area: ${safeArea}
- Shop Category: ${safeCategory}
- People who saw latest offers: ${saw}
- People who messaged or visited: ${messaged}
- Ads created so far: ${adsCreated}
- Latest item promoted: ${lastItem}

Shopkeeper's question: ${question.trim()}
`;

      const rawText = await generateJsonContent(ai, prompt, systemInstruction, {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description: `Clear, friendly, practical 2-4 sentence answer in ${safeLang} with zero jargon.`,
          },
          suggestedAction: {
            type: Type.STRING,
            description: 'One of: create_ad, my_results, my_shop, or none.',
          },
        },
        required: ['answer', 'suggestedAction'],
      });

      res.json(JSON.parse(rawText));
    } catch (err: unknown) {
      console.error('Error in ask-assistant:', err);
      res.status(500).json({
        error: getFriendlyErrorMessage(err, 'Could not reach MarketMate AI right now.'),
      });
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
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MarketMate AI listening on http://localhost:${PORT}`);
  });
}

createServer();
