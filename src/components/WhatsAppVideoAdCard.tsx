import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  MessageCircle,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { GeneratedAd, LanguageOption, ShopCategory, ShopProfile, VideoAdData } from '../types';
import { Button, Card, useToast } from './ui';

interface WhatsAppVideoAdCardProps {
  shop: ShopProfile;
  generatedAd: GeneratedAd;
  productPrompt: string;
  language: LanguageOption;
  onWhatsAppShared: () => void;
}

const CATEGORY_DEFAULT_EMOJIS: Record<ShopCategory, string[]> = {
  'Food / Cafe': ['🍛', '☕', '🥟'],
  'Grocery / Fruits': ['🥭', '🥬', '🍎'],
  Clothing: ['👕', '👗', '✨'],
  Salon: ['💇', '✨', '💆'],
  Electronics: ['📱', '🔌', '🎧'],
  Other: ['🛍️', '🎁', '⭐'],
};

const DEFAULT_CTA_BY_LANG: Record<LanguageOption, string> = {
  English: 'Call or Order Now!',
  Kannada: 'ಈಗಲೇ ಕರೆ / ಆರ್ಡರ್ ಮಾಡಿ!',
  Hindi: 'अभी कॉल / ऑर्डर करें!',
};

const DEFAULT_FOOTER_BY_LANG: Record<LanguageOption, string> = {
  English: 'Message or visit us today!',
  Kannada: 'ಇಂದೇ ಮೆಸೇಜ್ ಮಾಡಿ ಅಥವಾ ಭೇಟಿ ನೀಡಿ!',
  Hindi: 'आज ही मैसेज करें या दुकान आएं!',
};

const DEFAULT_PRICE_BY_LANG: Record<LanguageOption, string> = {
  English: 'Special Offer Today',
  Kannada: 'ಇಂದಿನ ವಿಶೇಷ ಆಫರ್!',
  Hindi: 'आज का खास ऑफर!',
};

const VIDEO_UI_COPY: Record<
  LanguageOption,
  {
    sectionTitle: string;
    sizeBadge: string;
    readyTitle: string;
    readyBody: string;
    replayBtn: string;
    downloadBtn: string;
    savingPrefix: string;
    savedBtn: string;
    shareBtn: string;
    savedNotice: string;
    fallbackShareNotice: string;
  }
> = {
  English: {
    sectionTitle: 'Animated Video Ad for WhatsApp',
    sizeBadge: '9:16 WhatsApp Status Size',
    readyTitle: 'Ready for your WhatsApp Status!',
    readyBody:
      "This moving video card shows your shop name, today's offer, bouncing product icons, sparkles, and an order button in the exact tall shape for WhatsApp Status.",
    replayBtn: 'Play / Replay Animation',
    downloadBtn: 'Download Video',
    savingPrefix: 'Saving',
    savedBtn: 'Video Saved!',
    shareBtn: 'Share to WhatsApp',
    savedNotice: 'Video saved! Now upload it to your WhatsApp Status or send to customers.',
    fallbackShareNotice:
      'WhatsApp opened with your message! Tap "Download Video" to attach this video to your Status.',
  },
  Kannada: {
    sectionTitle: 'ವಾಟ್ಸಾಪ್‌ಗಾಗಿ ಆನಿಮೇಟೆಡ್ ವಿಡಿಯೋ ಜಾಹೀರಾತು',
    sizeBadge: '9:16 ವಾಟ್ಸಾಪ್ ಸ್ಟೇಟಸ್ ಅಳತೆ',
    readyTitle: 'ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಸ್ಟೇಟಸ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ!',
    readyBody:
      'ಈ ಚಲಿಸುವ ವಿಡಿಯೋ ಕಾರ್ಡ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಅಂಗಡಿ ಹೆಸರು, ಇಂದಿನ ಆಫರ್, ಐಕಾನ್‌ಗಳು, ಮಿಂಚಿನ ಎಫೆಕ್ಟ್ ಮತ್ತು ಆರ್ಡರ್ ಬಟನ್ ಇರುತ್ತವೆ.',
    replayBtn: 'ವಿಡಿಯೋ ಮತ್ತೆ ಪ್ಲೇ ಮಾಡಿ',
    downloadBtn: 'ವಿಡಿಯೋ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
    savingPrefix: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ',
    savedBtn: 'ವಿಡಿಯೋ ಉಳಿಸಲಾಗಿದೆ!',
    shareBtn: 'ವಾಟ್ಸಾಪ್‌ಗೆ ಶೇರ್ ಮಾಡಿ',
    savedNotice: 'ವಿಡಿಯೋ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ! ಈಗ ಇದನ್ನು ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಸ್ಟೇಟಸ್‌ಗೆ ಹಾಕಿ.',
    fallbackShareNotice:
      'ನಿಮ್ಮ ಸಂದೇಶದೊಂದಿಗೆ ವಾಟ್ಸಾಪ್ ತೆರೆಯಲಾಗಿದೆ! ಸ್ಟೇಟಸ್‌ಗೆ ಹಾಕಲು "ವಿಡಿಯೋ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ" ಒತ್ತಿ.',
  },
  Hindi: {
    sectionTitle: 'व्हाट्सऐप के लिए एनिमेटेड वीडियो विज्ञापन',
    sizeBadge: '9:16 व्हाट्सऐप स्टेटस साइज़',
    readyTitle: 'आपके व्हाट्सऐप स्टेटस के लिए तैयार!',
    readyBody:
      'इस चलते हुए वीडियो कार्ड में आपकी दुकान का नाम, आज का ऑफर, प्रोडक्ट आइकन, चमक और ऑर्डर बटन बिल्कुल सही स्टेटस साइज़ में दिखते हैं।',
    replayBtn: 'वीडियो फिर से चलाएं',
    downloadBtn: 'वीडियो डाउनलोड करें',
    savingPrefix: 'सेव हो रहा है',
    savedBtn: 'वीडियो सेव हो गया!',
    shareBtn: 'व्हाट्सऐप पर शेयर करें',
    savedNotice: 'वीडियो सेव हो गया! अब इसे अपने व्हाट्सऐप स्टेटस पर लगाएं या ग्राहकों को भेजें।',
    fallbackShareNotice:
      'आपका मैसेज व्हाट्सऐप में खुल गया है! स्टेटस पर लगाने के लिए "वीडियो डाउनलोड करें" दबाएं।',
  },
};

function splitGraphemes(text: string): string[] {
  const IntlWithSegmenter = Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      options?: { granularity: 'grapheme' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };
  if (typeof IntlWithSegmenter.Segmenter === 'function') {
    const segmenter = new IntlWithSegmenter.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function clipToMaxWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const clusters = splitGraphemes(text);
  let out = '';
  for (const ch of clusters) {
    if (ctx.measureText(`${out}${ch}...`).width > maxWidth) break;
    out += ch;
  }
  return out ? `${out}...` : text;
}

function fitFontAndClip(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: string,
  fontStack: string
): string {
  for (let size = startSize; size >= minSize; size -= 2) {
    ctx.font = `${weight} ${size}px ${fontStack}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return text;
    }
  }
  ctx.font = `${weight} ${minSize}px ${fontStack}`;
  return clipToMaxWidth(ctx, text, maxWidth);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  rotation: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const outerX = Math.cos(angle) * size;
    const outerY = Math.sin(angle) * size;
    const innerAngle = angle + Math.PI / 4;
    const innerX = Math.cos(innerAngle) * (size * 0.28);
    const innerY = Math.sin(innerAngle) * (size * 0.28);
    if (i === 0) ctx.moveTo(outerX, outerY);
    else ctx.lineTo(outerX, outerY);
    ctx.lineTo(innerX, innerY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        lines.push(clipToMaxWidth(ctx, word, maxWidth));
        currentLine = '';
      }
    }
    if (lines.length >= maxLines) break;
  }

  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

export function WhatsAppVideoAdCard({
  shop,
  generatedAd,
  productPrompt,
  language,
  onWhatsAppShared,
}: WhatsAppVideoAdCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const animStartRef = useRef<number>(performance.now());
  const rafRef = useRef<number | null>(null);
  const { showToast } = useToast();

  const [isPlaying, setIsPlaying] = useState(true);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSecondsLeft, setExportSecondsLeft] = useState(0);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const uiCopy = VIDEO_UI_COPY[language] ?? VIDEO_UI_COPY.English;

  const resolvedVideoData: VideoAdData = useMemo(() => {
    if (generatedAd.videoAd?.headline) {
      return generatedAd.videoAd;
    }

    const priceMatch = productPrompt.match(/(?:₹|rs\.?)\s*\d+(?:\s*\/\s*[^\s]+)?|\d+%\s*off/i);
    return {
      headline: generatedAd.offerIdea?.title || productPrompt.slice(0, 36) || DEFAULT_PRICE_BY_LANG[language],
      priceHighlight: priceMatch ? priceMatch[0] : DEFAULT_PRICE_BY_LANG[language],
      emojis: CATEGORY_DEFAULT_EMOJIS[shop.category] ?? ['🛍️', '✨', '🎉'],
      callToAction: DEFAULT_CTA_BY_LANG[language] ?? 'Call or Order Now!',
    };
  }, [generatedAd, productPrompt, shop.category, language]);

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, elapsedMs: number) => {
      const W = 540;
      const H = 960;
      const sec = elapsedMs / 1000;
      const displayFontStack = '"Poppins", "Noto Sans Kannada", "Noto Sans Devanagari", sans-serif';
      const bodyFontStack = '"Inter", "Noto Sans Kannada", "Noto Sans Devanagari", sans-serif';

      ctx.clearRect(0, 0, W, H);

      // 1. Vibrant festive saffron-orange & coral gradient backdrop with subtle zoom
      const bgZoom = 1 + (Math.sin(sec * 0.7) * 0.5 + 0.5) * 0.08;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(bgZoom, bgZoom);
      ctx.translate(-W / 2, -H / 2);

      const bgGrad = ctx.createLinearGradient(0, 0, W * 0.6, H);
      bgGrad.addColorStop(0, '#F25C3B');
      bgGrad.addColorStop(0.5, '#D9480F');
      bgGrad.addColorStop(1, '#0F766E');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-30, -30, W + 60, H + 60);

      // Soft radial glow behind the middle offer area
      const glow = ctx.createRadialGradient(W / 2, H * 0.46, 30, W / 2, H * 0.46, 340);
      glow.addColorStop(0, 'rgba(255, 214, 102, 0.4)');
      glow.addColorStop(0.6, 'rgba(251, 146, 60, 0.16)');
      glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-30, -30, W + 60, H + 60);

      // Decorative subtle warm geometric circles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.beginPath();
      ctx.arc(80 + Math.sin(sec * 0.8) * 14, 240 + Math.cos(sec * 0.6) * 18, 95, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(470 + Math.cos(sec * 0.7) * 16, 690 + Math.sin(sec * 0.9) * 16, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Festive Sparkle Effects & Confetti
      const sparkles = [
        { x: 76, y: 195, size: 18, phase: 0.2, speed: 2.3 },
        { x: 468, y: 215, size: 22, phase: 1.1, speed: 2.0 },
        { x: 64, y: 545, size: 16, phase: 2.4, speed: 2.6 },
        { x: 472, y: 580, size: 20, phase: 0.8, speed: 1.9 },
        { x: 118, y: 745, size: 15, phase: 1.7, speed: 2.4 },
        { x: 432, y: 735, size: 18, phase: 3.1, speed: 2.1 },
        { x: 270, y: 170, size: 14, phase: 2.0, speed: 2.8 },
      ];
      for (const sp of sparkles) {
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(sec * sp.speed + sp.phase));
        const floatY = Math.sin(sec * 1.4 + sp.phase) * 8;
        drawSparkle(
          ctx,
          sp.x,
          sp.y + floatY,
          sp.size * (0.75 + twinkle * 0.35),
          twinkle,
          sec * 0.8 + sp.phase,
          '#FEF08A'
        );
      }

      // Floating warm confetti dots
      const confettiColors = ['#FFB400', '#BBF7D0', '#FFFFFF', '#FED7AA'];
      for (let i = 0; i < 12; i++) {
        const cx = ((i * 97 + 45) % (W - 60)) + 30;
        const speedY = 24 + (i % 4) * 9;
        const cy = H - ((sec * speedY + i * 85) % (H + 40)) + 20;
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = confettiColors[i % confettiColors.length];
        ctx.beginPath();
        ctx.arc(cx + Math.sin(sec * 1.5 + i) * 10, cy, 4 + (i % 3) * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Top Shop Name Banner
      const headerProgress = easeOutCubic(clamp01(sec / 0.55));
      const headerY = -90 + headerProgress * 158;
      const rawShop = shop.shopName.trim() || 'Our Local Shop';
      const shopTitle = language === 'English' ? rawShop.toUpperCase() : rawShop;
      const areaSubtitle = shop.cityArea.trim() || shop.category;

      ctx.save();
      ctx.globalAlpha = headerProgress;
      drawRoundedRect(ctx, 44, headerY, W - 88, 92, 26);
      ctx.fillStyle = 'rgba(255, 249, 242, 0.96)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = headerProgress;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1F2937';
      const fittedShop = fitFontAndClip(ctx, shopTitle, W - 124, 24, 17, '800', displayFontStack);
      ctx.fillText(fittedShop, W / 2, headerY + 40);

      ctx.fillStyle = '#F25C3B';
      const fittedArea = fitFontAndClip(
        ctx,
        `📍 ${areaSubtitle}`,
        W - 124,
        17,
        14,
        '700',
        bodyFontStack
      );
      ctx.fillText(fittedArea, W / 2, headerY + 70);
      ctx.restore();

      // 4. Bouncing / Floating Product Emojis
      const emojis =
        resolvedVideoData.emojis.length > 0
          ? resolvedVideoData.emojis
          : CATEGORY_DEFAULT_EMOJIS[shop.category];

      const emojiSlots = [
        { x: 145, y: 272, size: 68, phase: 0, amp: 14 },
        { x: 270, y: 248, size: 84, phase: 1.2, amp: 16 },
        { x: 395, y: 274, size: 68, phase: 2.3, amp: 13 },
        { x: 120, y: 655, size: 54, phase: 0.7, amp: 11 },
        { x: 420, y: 650, size: 54, phase: 1.9, amp: 12 },
      ];

      const emojiEntrance = easeOutBack(clamp01((sec - 0.12) / 0.6));
      emojiSlots.forEach((slot, idx) => {
        const emoji = emojis[idx % emojis.length];
        const bounceY = Math.sin(sec * 3.0 + slot.phase) * slot.amp;
        const tilt = Math.sin(sec * 2.1 + slot.phase) * 0.12;
        ctx.save();
        ctx.translate(slot.x, slot.y + bounceY);
        ctx.rotate(tilt);
        ctx.scale(emojiEntrance, emojiEntrance);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${slot.size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 6;
        ctx.fillText(emoji, 0, 0);
        ctx.restore();
      });

      // 5. Big Animated Offer Text & Price in the Middle
      const centerScale = easeOutBack(clamp01((sec - 0.22) / 0.65));
      const gentlePulse = 1 + Math.sin(sec * 2.6) * 0.02;

      ctx.save();
      ctx.translate(W / 2, 466);
      ctx.scale(centerScale * gentlePulse, centerScale * gentlePulse);

      drawRoundedRect(ctx, -225, -138, 450, 276, 34);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1F2937';

      let headlineFontSize = language === 'English' ? 36 : 31;
      ctx.font = `800 ${headlineFontSize}px ${displayFontStack}`;
      let headlineLines = wrapTextLines(ctx, resolvedVideoData.headline, 396, 3);
      if (headlineLines.length >= 3 && headlineFontSize > 26) {
        headlineFontSize = 27;
        ctx.font = `800 ${headlineFontSize}px ${displayFontStack}`;
        headlineLines = wrapTextLines(ctx, resolvedVideoData.headline, 396, 3);
      }

      const lineHeight = headlineFontSize + 10;
      const startTextY =
        headlineLines.length === 1
          ? -46
          : headlineLines.length === 2
          ? -64
          : -82;

      headlineLines.forEach((line, idx) => {
        ctx.fillText(line, 0, startTextY + idx * lineHeight);
      });

      const priceScale = 1 + Math.sin(sec * 3.8) * 0.04;
      ctx.save();
      ctx.translate(0, 68);
      ctx.scale(priceScale, priceScale);
      drawRoundedRect(ctx, -184, -36, 368, 72, 22);
      ctx.fillStyle = '#FEF08A';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F25C3B';
      ctx.stroke();

      ctx.fillStyle = '#9A3412';
      const priceText = resolvedVideoData.priceHighlight.trim() || DEFAULT_PRICE_BY_LANG[language];
      const fittedPrice = fitFontAndClip(ctx, priceText, 332, 30, 19, '800', displayFontStack);
      ctx.fillText(fittedPrice, 0, 2);
      ctx.restore();

      ctx.restore();

      // 6. Call / Order Now Badge at the Bottom
      const ctaEntrance = easeOutBack(clamp01((sec - 0.38) / 0.65));
      const ctaPulse = 1 + Math.sin(sec * 4.2) * 0.035;

      ctx.save();
      ctx.translate(W / 2, 818);
      ctx.scale(ctaEntrance * ctaPulse, ctaEntrance * ctaPulse);

      drawRoundedRect(ctx, -214, -48, 428, 96, 48);
      ctx.fillStyle = '#0F766E';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      ctx.fill();

      ctx.lineWidth = 4;
      ctx.strokeStyle = '#CCFBF1';
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      const fittedCta = fitFontAndClip(
        ctx,
        `📲 ${resolvedVideoData.callToAction}`,
        384,
        26,
        18,
        '800',
        displayFontStack
      );
      ctx.fillText(fittedCta, 0, -2);
      ctx.restore();

      // Small friendly footer inside video
      ctx.save();
      ctx.globalAlpha = clamp01(sec / 0.8) * 0.94;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFF9F2';
      const footerText = shop.phone?.trim()
        ? `📞 ${shop.phone.trim()}${shop.openHours?.trim() ? ` · ${shop.openHours.trim()}` : ''}`
        : shop.openHours?.trim()
        ? `🕒 ${shop.openHours.trim()}`
        : DEFAULT_FOOTER_BY_LANG[language];
      const fittedFooter = fitFontAndClip(ctx, footerText, W - 70, 18, 14, '600', bodyFontStack);
      ctx.fillText(fittedFooter, W / 2, 912);
      ctx.restore();
    },
    [
      shop.shopName,
      shop.cityArea,
      shop.category,
      shop.phone,
      shop.openHours,
      language,
      resolvedVideoData,
    ]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    animStartRef.current = performance.now();
    setIsPlaying(!prefersReduced);
  }, [generatedAd, shop.shopName, shop.cityArea, shop.category, language]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          drawFrame(ctx, performance.now() - animStartRef.current);
        }
      });
    }

    const renderLoop = (now: number) => {
      const elapsed = now - animStartRef.current;
      drawFrame(ctx, elapsed);
      if (progressBarRef.current) {
        const pct = ((elapsed % 5000) / 5000) * 100;
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.03, pct / 100)})`;
      }
      if (isPlaying) {
        rafRef.current = requestAnimationFrame(renderLoop);
      }
    };

    if (isPlaying) {
      rafRef.current = requestAnimationFrame(renderLoop);
    } else {
      drawFrame(ctx, 1800);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0.45)';
      }
    }

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [drawFrame, isPlaying]);

  const handleReplay = () => {
    animStartRef.current = performance.now();
    setIsPlaying(true);
    setHasPlayedOnce(true);
    setVideoNotice(null);
  };

  const captureVideoBlob = (): Promise<{ blob: Blob; ext: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        reject(new Error('Video preview is not ready yet.'));
        return;
      }

      if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        reject(new Error('Your browser does not support saving video files directly.'));
        return;
      }

      const preferredTypes = [
        { mime: 'video/mp4;codecs=avc1', ext: 'mp4' },
        { mime: 'video/mp4', ext: 'mp4' },
        { mime: 'video/webm;codecs=vp9', ext: 'webm' },
        { mime: 'video/webm;codecs=vp8', ext: 'webm' },
        { mime: 'video/webm', ext: 'webm' },
      ];

      const supported =
        preferredTypes.find((t) => MediaRecorder.isTypeSupported(t.mime)) ?? {
          mime: 'video/webm',
          ext: 'webm',
        };

      const stream = canvas.captureStream(30);
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: supported.mime,
        videoBitsPerSecond: 2_500_000,
      });

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onerror = () => {
        reject(new Error('Could not record the video. Please try again.'));
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: supported.mime });
        resolve({ blob, ext: supported.ext, mimeType: supported.mime });
      };

      animStartRef.current = performance.now();
      setIsPlaying(true);

      const durationSec = 5;
      setExportSecondsLeft(durationSec);
      const countdown = window.setInterval(() => {
        setExportSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);

      recorder.start(200);
      window.setTimeout(() => {
        window.clearInterval(countdown);
        setExportSecondsLeft(0);
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, durationSec * 1000);
    });
  };

  const handleDownloadVideo = async () => {
    if (isExporting) return;
    setVideoNotice(null);
    setDownloadSuccess(false);
    setIsExporting(true);

    try {
      const { blob, ext } = await captureVideoBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeShopSlug = (shop.shopName.trim() || 'marketmate')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.href = url;
      link.download = `${safeShopSlug || 'marketmate'}-whatsapp-status.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);

      setDownloadSuccess(true);
      setVideoNotice(uiCopy.savedNotice);
      showToast(uiCopy.savedBtn);
      window.setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err: unknown) {
      setVideoNotice(
        err instanceof Error ? err.message : 'Could not download video in this browser.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareVideoToWhatsApp = async () => {
    if (isExporting) return;
    setVideoNotice(null);
    onWhatsAppShared();

    const canShareFiles =
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function';

    if (canShareFiles) {
      try {
        setIsExporting(true);
        const { blob, ext, mimeType } = await captureVideoBlob();
        const file = new File([blob], `whatsapp-status-ad.${ext}`, { type: mimeType });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            text: generatedAd.whatsappMessage,
          });
          setIsExporting(false);
          return;
        }
      } catch (err: unknown) {
        setIsExporting(false);
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      } finally {
        setIsExporting(false);
      }
    }

    const waAnchor = document.createElement('a');
    waAnchor.href = `https://wa.me/?text=${encodeURIComponent(generatedAd.whatsappMessage)}`;
    waAnchor.target = '_blank';
    waAnchor.rel = 'noopener noreferrer';
    waAnchor.click();
    setVideoNotice(uiCopy.fallbackShareNotice);
    showToast('Opened WhatsApp!', 'info');
  };

  return (
    <Card tone="coral" className="lg:col-span-12 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F25C3B]/15 text-[#F25C3B]">
            <Film className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold">{uiCopy.sectionTitle}</h2>
        </div>
        <span className="text-sm font-semibold text-[#0F766E] dark:text-teal-300">
          {uiCopy.sizeBadge}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
        {/* Phone-Frame Mockup for Vertical 9:16 Video */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-full max-w-[292px] rounded-[42px] bg-[#1F2937] dark:bg-slate-950 p-2.5 shadow-[0_24px_48px_-14px_rgba(31,41,55,0.45)] border-2 border-slate-700/80">
            {/* Phone Notch */}
            <div
              aria-hidden="true"
              className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-slate-950/90 px-4 py-1 rounded-full border border-slate-700/70"
            >
              <span className="h-1.5 w-8 rounded-full bg-slate-600" />
              <span className="h-2 w-2 rounded-full bg-teal-400/70" />
            </div>

            {/* 5-second Status Progress Bar inside Phone Screen */}
            <div
              aria-hidden="true"
              className="absolute top-7 left-5 right-5 z-20 h-1 rounded-full bg-white/30 overflow-hidden"
            >
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-white rounded-full transition-transform duration-75"
                style={{ transform: 'scaleX(0.1)' }}
              />
            </div>

            <div className="relative aspect-[9/16] rounded-[32px] overflow-hidden bg-[#D9480F]">
              <canvas
                ref={canvasRef}
                width={540}
                height={960}
                aria-label="Vertical 9:16 animated WhatsApp video ad preview"
                className="w-full h-full block"
              />
            </div>
          </div>
        </div>

        {/* Controls & Plain-Language Explanation */}
        <div className="md:col-span-7 space-y-5">
          <div className="space-y-2">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#1F2937] dark:text-white">
              {uiCopy.readyTitle}
            </h3>
            <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
              {uiCopy.readyBody}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <Button type="button" variant="outline" onClick={handleReplay}>
              {hasPlayedOnce ? (
                <RotateCcw className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Play className="w-5 h-5" aria-hidden="true" />
              )}
              <span>{uiCopy.replayBtn}</span>
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                type="button"
                variant="coral"
                isLoading={isExporting}
                loadingLabel={`${uiCopy.savingPrefix} (${exportSecondsLeft}s)...`}
                isSuccess={downloadSuccess}
                successLabel={uiCopy.savedBtn}
                onClick={() => void handleDownloadVideo()}
              >
                <Download className="w-5 h-5" aria-hidden="true" />
                <span>{uiCopy.downloadBtn}</span>
              </Button>

              <Button
                type="button"
                variant="primary"
                disabled={isExporting}
                onClick={() => void handleShareVideoToWhatsApp()}
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>{uiCopy.shareBtn}</span>
              </Button>
            </div>
          </div>

          {videoNotice && (
            <p className="text-sm font-medium text-[#1F2937] dark:text-slate-100 bg-white/90 dark:bg-slate-800/90 border border-[#FFD1C4] dark:border-slate-700 rounded-[16px] px-4 py-3">
              {videoNotice}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
