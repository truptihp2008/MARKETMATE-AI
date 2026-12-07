import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Phone,
  Sparkles,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import { WhatsAppVideoAdCard } from './WhatsAppVideoAdCard';
import type { GeneratedAd, LanguageOption, ShopProfile } from '../types';
import { Button, Card, PageHeader, Skeleton, useToast } from './ui';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface CreateAdTabProps {
  shop: ShopProfile;
  onUpdateShop: (next: ShopProfile) => void;
  language: LanguageOption;
  onChangeLanguage: (lang: LanguageOption) => void;
  generatedAd: GeneratedAd | null;
  lastProductPrompt: string;
  onAdGenerated: (promptText: string, ad: GeneratedAd) => void;
  onWhatsAppShared: () => void;
  onEditShop: () => void;
}

const LANGUAGES: Array<{ id: LanguageOption; label: string; speechCode: string }> = [
  { id: 'English', label: 'English', speechCode: 'en-IN' },
  { id: 'Kannada', label: 'ಕನ್ನಡ', speechCode: 'kn-IN' },
  { id: 'Hindi', label: 'हिन्दी', speechCode: 'hi-IN' },
];

const ROTATING_LOADING_MESSAGES: Record<LanguageOption, string[]> = {
  English: [
    'Writing your WhatsApp message...',
    'Adding local hashtags & emojis...',
    'Picking who will buy nearby...',
    'Designing your 9:16 video ad...',
  ],
  Kannada: [
    'ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಬರೆಯುತ್ತಿದೆ...',
    'ಸ್ಥಳೀಯ ಹ್ಯಾಶ್‌ಟ್ಯಾಗ್‌ಗಳನ್ನು ಸೇರಿಸುತ್ತಿದೆ...',
    'ಹತ್ತಿರದ ಗ್ರಾಹಕರನ್ನು ಹುಡುಕುತ್ತಿದೆ...',
    'ನಿಮ್ಮ 9:16 ವಿಡಿಯೋ ಜಾಹೀರಾತು ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
  ],
  Hindi: [
    'आपका व्हाट्सऐप संदेश लिखा जा रहा है...',
    'लोकल हैशटैग और इमोजी जोड़े जा रहे हैं...',
    'नज़दीकी ग्राहकों की पहचान हो रही है...',
    'आपका 9:16 वीडियो विज्ञापन तैयार हो रहा है...',
  ],
};

const HIGHLIGHT_PRESETS_BY_LANG: Record<LanguageOption, string[]> = {
  English: ['Today Special', 'Fresh Morning Stock', 'Weekend Offer', 'Festive Deal'],
  Kannada: ['ಇಂದಿನ ವಿಶೇಷ', 'ತಾಜಾ ಬೆಳಗ್ಗಿನ ಸ್ಟಾಕ್', 'ವಾರಾಂತ್ಯದ ಆಫರ್', 'ಹಬ್ಬದ ವಿಶೇಷ'],
  Hindi: ['आज का खास ऑफर', 'ताज़ा सुबह का स्टॉक', 'वीकेंड ऑफर', 'त्योहार स्पेशल'],
};

const QUICK_IDEAS_BY_LANG: Record<LanguageOption, Record<string, string[]>> = {
  English: {
    'Food / Cafe': ['Hot masala dosa + filter coffee combo', 'Fresh evening samosas and chai'],
    'Grocery / Fruits': ['Sweet Alphonso mangoes fresh farm stock', 'Fresh farm vegetables daily combo bag'],
    Clothing: ['Festive cotton kurtis new arrivals', 'Buy 2 shirts festive combo offer'],
    Salon: ['Haircut + head massage grooming combo', 'Glow facial & cleanup special package'],
    Electronics: ['Fast mobile charging cable + adapter combo', 'Free screen guard with any phone cover'],
    Other: ['Special weekend offer on all popular items', 'Fresh new stock arrived today in store'],
  },
  Kannada: {
    'Food / Cafe': ['ಬಿಸಿ ಮಸಾಲೆ ದೋಸೆ + ಫಿಲ್ಟರ್ ಕಾಫಿ ಕಾಂಬೋ', 'ಸಂಜೆಯ ತಾಜಾ ಸಮೋಸ ಮತ್ತು ಚಹಾ'],
    'Grocery / Fruits': ['ಸಿಹಿಯಾದ ತಾಜಾ ಅಲ್ಫೋನ್ಸೊ ಮಾವಿನಹಣ್ಣು', 'ತಾಜಾ ತರಕಾರಿಗಳ ದೈನಂದಿನ ಕಾಂಬೋ ಬ್ಯಾಗ್'],
    Clothing: ['ಹೊಸ ಹಬ್ಬದ ಕಾಟನ್ ಕುರ್ತಿಗಳು', '2 ಶರ್ಟ್ ಕೊಂಡರೆ ವಿಶೇಷ ಡಿಸ್ಕೌಂಟ್'],
    Salon: ['ಹೇರ್ ಕಟ್ + ಹೆಡ್ ಮಸಾಜ್ ಕಾಂಬೋ', 'ಫೇಶಿಯಲ್ ಮತ್ತು ಕ್ಲೀನಪ್ ವಿಶೇಷ ಪ್ಯಾಕೇಜ್'],
    Electronics: ['ಫಾಸ್ಟ್ ಮೊಬೈಲ್ ಚಾರ್ಜಿಂಗ್ ಕೇಬಲ್ + ಅಡಾಪ್ಟರ್', 'ಫೋನ್ ಕವರ್ ಜೊತೆ ಉಚಿತ ಸ್ಕ್ರೀನ್ ಗಾರ್ಡ್'],
    Other: ['ಎಲ್ಲಾ ಜನಪ್ರಿಯ ವಸ್ತುಗಳ ಮೇಲೆ ವಿಶೇಷ ಆಫರ್', 'ಅಂಗಡಿಗೆ ಇಂದು ಹೊಸ ತಾಜಾ ಸ್ಟಾಕ್ ಬಂದಿದೆ'],
  },
  Hindi: {
    'Food / Cafe': ['गरमागरम मसाला डोसा + फिल्टर कॉफी कॉम्बो', 'शाम के ताज़ा समोसे और चाय'],
    'Grocery / Fruits': ['ताज़ा मीठे अल्फांसो आम', 'ताज़ी सब्ज़ियों का डेली कॉम्बो बैग'],
    Clothing: ['त्योहार स्पेशल कॉटन कुर्तियाँ नया कलेक्शन', '2 शर्ट खरीदने पर खास छूट'],
    Salon: ['हेयरकट + हेड मसाज स्पेशल कॉम्बो', 'फेशियल और क्लीनअप खास पैकेज'],
    Electronics: ['फास्ट मोबाइल चार्जर केबल + एडॉप्टर कॉम्बो', 'फोन कवर के साथ फ्री स्क्रीन गार्ड'],
    Other: ['सभी लोकप्रिय सामान पर खास वीकेंड ऑफर', 'दुकान में आज नया ताज़ा स्टॉक आया है'],
  },
};

const AD_COPY_BY_LANG: Record<
  LanguageOption,
  {
    pageTitle: string;
    pageSubtitle: string;
    sec1Label: string;
    productPlaceholder: string;
    tapToSpeak: string;
    listening: string;
    quickExamples: string;
    priceLabel: string;
    pricePlaceholder: string;
    highlightLabel: string;
    highlightPlaceholder: string;
    quickPick: string;
    sec2Title: string;
    sec2Hint: string;
    changeCategory: string;
    shopNameLabel: string;
    shopNamePlaceholder: string;
    areaLabel: string;
    areaPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    hoursLabel: string;
    hoursPlaceholder: string;
    taglineLabel: string;
    taglinePlaceholder: string;
    submitIdle: string;
    submitLoading: string;
    errNoProduct: string;
    errNoShop: string;
    errMicUnsupported: string;
    errMicDenied: string;
    errMicRetry: string;
    errMicStart: string;
    readyBadgePrefix: string;
    messagesHeading: string;
    whatsappTab: string;
    socialTab: string;
    shareWhatsapp: string;
    copyCaption: string;
    copyMessage: string;
    copied: string;
    sharedNotice: string;
    whoWillBuy: string;
    offerIdea: string;
    campaignFallbackTitle: string;
  }
> = {
  English: {
    pageTitle: 'Create your business ad',
    pageSubtitle:
      'Add your product, price, and essential business details to build a complete WhatsApp ad, social caption, offer plan, and 9:16 video.',
    sec1Label: '1. What do you want to promote today? *',
    productPlaceholder: 'e.g. Fresh sweet Alphonso mangoes, or Hot masala dosa + filter coffee combo...',
    tapToSpeak: 'Tap to Speak',
    listening: 'Listening...',
    quickExamples: 'Quick examples:',
    priceLabel: 'Price or Offer Deal',
    pricePlaceholder: 'e.g. ₹120/kg or 20% OFF Today',
    highlightLabel: 'Ad Highlight / Occasion',
    highlightPlaceholder: 'e.g. Fresh Morning Stock or Weekend Deal',
    quickPick: 'Quick pick:',
    sec2Title: '2. Essential Business Details Included in Ad',
    sec2Hint: 'Pre-filled from your Business Account. Edit anything here and it updates automatically.',
    changeCategory: 'Change Category',
    shopNameLabel: 'Shop / Business Name *',
    shopNamePlaceholder: 'e.g. Sri Lakshmi Fruits',
    areaLabel: 'City / Area & Landmark',
    areaPlaceholder: 'e.g. Jayanagar 4th Block, Bengaluru',
    phoneLabel: 'WhatsApp / Phone Number',
    phonePlaceholder: 'e.g. 98765 43210',
    hoursLabel: 'Open Timings',
    hoursPlaceholder: 'e.g. 8:00 AM – 9:30 PM',
    taglineLabel: 'Delivery or Shop Specialty Note (Optional)',
    taglinePlaceholder: 'e.g. Free home delivery within 2 km & UPI accepted',
    submitIdle: 'Make My Business Ad',
    submitLoading: 'Building your business ad...',
    errNoProduct: 'Please type or speak what product or service you want to promote today.',
    errNoShop: 'Please enter your Shop / Business Name below so your ad includes your business identity.',
    errMicUnsupported: 'Voice typing is not supported in this browser. Please type above.',
    errMicDenied: 'Please allow microphone permission to speak your item.',
    errMicRetry: 'Could not hear clearly. Tap the mic and try again.',
    errMicStart: 'Could not start voice input. Please type what you are selling.',
    readyBadgePrefix: 'Ready Business Ad',
    messagesHeading: 'Promotional Messages & Captions',
    whatsappTab: 'WhatsApp',
    socialTab: 'IG / Facebook Caption',
    shareWhatsapp: 'Share on WhatsApp',
    copyCaption: 'Copy Caption',
    copyMessage: 'Copy Message',
    copied: 'Copied!',
    sharedNotice: 'Opened WhatsApp! You can track responses in the My Results tab.',
    whoWillBuy: 'Who will buy this?',
    offerIdea: 'Offer idea',
    campaignFallbackTitle: 'Today’s simple campaign & posting plan',
  },
  Kannada: {
    pageTitle: 'ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಜಾಹೀರಾತು ರಚಿಸಿ',
    pageSubtitle:
      'ನಿಮ್ಮ ವಸ್ತು, ಬೆಲೆ ಮತ್ತು ಅಗತ್ಯ ಅಂಗಡಿ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ ಸಂಪೂರ್ಣ ವಾಟ್ಸಾಪ್ ಜಾಹೀರಾತು, ಸೋಶಿಯಲ್ ಕ್ಯಾಪ್ಷನ್, ಆಫರ್ ಮತ್ತು 9:16 ವಿಡಿಯೋ ಪಡೆಯಿರಿ.',
    sec1Label: '1. ಇಂದು ನೀವು ಏನನ್ನು ಮಾರಾಟ ಮಾಡಲು ಬಯಸುತ್ತೀರಿ? *',
    productPlaceholder: 'ಉದಾ: ತಾಜಾ ಸಿಹಿ ಅಲ್ಫೋನ್ಸೊ ಮಾವಿನಹಣ್ಣು, ಅಥವಾ ಬಿಸಿ ಮಸಾಲೆ ದೋಸೆ ಕಾಂಬೋ...',
    tapToSpeak: 'ಮಾತನಾಡಲು ಒತ್ತಿ',
    listening: 'ಕೇಳಿಸಿಕೊಳ್ಳುತ್ತಿದೆ...',
    quickExamples: 'ತ್ವರಿತ ಉದಾಹರಣೆಗಳು:',
    priceLabel: 'ಬೆಲೆ ಅಥವಾ ಆಫರ್ ಡೀಲ್',
    pricePlaceholder: 'ಉದಾ: ₹120/ಕೆ.ಜಿ ಅಥವಾ ಇಂದು 20% ರಿಯಾಯಿತಿ',
    highlightLabel: 'ವಿಶೇಷ ಸಂದರ್ಭ / ಹೈಲೈಟ್',
    highlightPlaceholder: 'ಉದಾ: ಬೆಳಗ್ಗಿನ ತಾಜಾ ಸ್ಟಾಕ್ ಅಥವಾ ವಾರಾಂತ್ಯದ ಆಫರ್',
    quickPick: 'ತ್ವರಿತ ಆಯ್ಕೆ:',
    sec2Title: '2. ಜಾಹೀರಾತಿನಲ್ಲಿ ಸೇರಿಸಬೇಕಾದ ಅಗತ್ಯ ವ್ಯಾಪಾರ ವಿವರಗಳು',
    sec2Hint: 'ನಿಮ್ಮ ವ್ಯಾಪಾರ ಖಾತೆಯಿಂದ ತುಂಬಲಾಗಿದೆ. ಇಲ್ಲಿ ಬದಲಾಯಿಸಿದರೆ ತಕ್ಷಣ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ.',
    changeCategory: 'ವರ್ಗ ಬದಲಾಯಿಸಿ',
    shopNameLabel: 'ಅಂಗಡಿ / ವ್ಯಾಪಾರದ ಹೆಸರು *',
    shopNamePlaceholder: 'ಉದಾ: ಶ್ರೀ ಲಕ್ಷ್ಮೀ ಹಣ್ಣಿನ ಅಂಗಡಿ',
    areaLabel: 'ನಗರ / ಪ್ರದೇಶ ಮತ್ತು ಗುರುತು',
    areaPlaceholder: 'ಉದಾ: ಜಯನಗರ 4ನೇ ಬ್ಲಾಕ್, ಬೆಂಗಳೂರು',
    phoneLabel: 'ವಾಟ್ಸಾಪ್ / ಫೋನ್ ಸಂಖ್ಯೆ',
    phonePlaceholder: 'ಉದಾ: 98765 43210',
    hoursLabel: 'ಅಂಗಡಿ ಸಮಯ',
    hoursPlaceholder: 'ಉದಾ: ಬೆಳಗ್ಗೆ 8:00 – ರಾತ್ರಿ 9:30',
    taglineLabel: 'ಹೋಮ್ ಡೆಲಿವರಿ ಅಥವಾ ವಿಶೇಷ ಸೂಚನೆ (ಐಚ್ಛಿಕ)',
    taglinePlaceholder: 'ಉದಾ: 2 ಕಿ.ಮೀ ಒಳಗೆ ಉಚಿತ ಹೋಮ್ ಡೆಲಿವರಿ ಮತ್ತು UPI ಸ್ವೀಕಾರ',
    submitIdle: 'ನನ್ನ ವ್ಯಾಪಾರದ ಜಾಹೀರಾತು ಮಾಡಿ',
    submitLoading: 'ನಿಮ್ಮ ಕನ್ನಡ ವ್ಯಾಪಾರ ಜಾಹೀರಾತು ಸಿದ್ಧವಾಗುತ್ತಿದೆ...',
    errNoProduct: 'ದಯವಿಟ್ಟು ಇಂದು ನೀವು ಮಾರಾಟ ಮಾಡುವ ವಸ್ತು ಅಥವಾ ಸೇವೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ.',
    errNoShop: 'ದಯವಿಟ್ಟು ಕೆಳಗೆ ನಿಮ್ಮ ಅಂಗಡಿ / ವ್ಯಾಪಾರದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    errMicUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೇಲಿನ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ.',
    errMicDenied: 'ಮಾತನಾಡಲು ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನೀಡಿ.',
    errMicRetry: 'ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಬಟನ್ ಒತ್ತಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    errMicStart: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಆರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಟೈಪ್ ಮಾಡಿ.',
    readyBadgePrefix: 'ಸಿದ್ಧ ವ್ಯಾಪಾರ ಜಾಹೀರಾತು',
    messagesHeading: 'ಪ್ರಚಾರ ಸಂದೇಶಗಳು ಮತ್ತು ಕ್ಯಾಪ್ಷನ್‌ಗಳು',
    whatsappTab: 'ವಾಟ್ಸಾಪ್',
    socialTab: 'IG / ಫೇಸ್‌ಬುಕ್ ಕ್ಯಾಪ್ಷನ್',
    shareWhatsapp: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಶೇರ್ ಮಾಡಿ',
    copyCaption: 'ಕ್ಯಾಪ್ಷನ್ ಕಾಪಿ ಮಾಡಿ',
    copyMessage: 'ಸಂದೇಶ ಕಾಪಿ ಮಾಡಿ',
    copied: 'ಕಾಪಿ ಆಗಿದೆ!',
    sharedNotice: 'ವಾಟ್ಸಾಪ್ ತೆರೆಯಲಾಗಿದೆ! ಪ್ರತಿಕ್ರಿಯೆಗಳನ್ನು "My Results" ಟ್ಯಾಬ್‌ನಲ್ಲಿ ನೋಡಬಹುದು.',
    whoWillBuy: 'ಇದನ್ನು ಯಾರು ಖರೀದಿಸುತ್ತಾರೆ?',
    offerIdea: 'ಆಫರ್ ಐಡಿಯಾ',
    campaignFallbackTitle: 'ಇಂದಿನ ಸರಳ ಪ್ರಚಾರ ಮತ್ತು ಪೋಸ್ಟಿಂಗ್ ಯೋಜನೆ',
  },
  Hindi: {
    pageTitle: 'अपना बिज़नेस विज्ञापन बनाएं',
    pageSubtitle:
      'अपना प्रोडक्ट, कीमत और ज़रूरी दुकान की जानकारी भरें और तुरंत पूरा व्हाट्सऐप विज्ञापन, सोशल कैप्शन, ऑफर प्लान और 9:16 वीडियो पाएं।',
    sec1Label: '1. आज आप क्या बेचना या प्रचार करना चाहते हैं? *',
    productPlaceholder: 'जैसे: ताज़ा मीठे अल्फांसो आम, या गरमागरम मसाला डोसा + फिल्टर कॉफी कॉम्बो...',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहे हैं...',
    quickExamples: 'त्वरित उदाहरण:',
    priceLabel: 'कीमत या ऑफर डील',
    pricePlaceholder: 'जैसे: ₹120/किलो या आज 20% की छूट',
    highlightLabel: 'खास बात / अवसर',
    highlightPlaceholder: 'जैसे: ताज़ा सुबह का स्टॉक या वीकेंड ऑफर',
    quickPick: 'जल्दी चुनें:',
    sec2Title: '2. विज्ञापन में शामिल ज़रूरी बिज़नेस जानकारी',
    sec2Hint: 'आपके बिज़नेस अकाउंट से भरी हुई है। यहाँ बदलने पर तुरंत अपडेट हो जाएगी।',
    changeCategory: 'श्रेणी बदलें',
    shopNameLabel: 'दुकान / बिज़नेस का नाम *',
    shopNamePlaceholder: 'जैसे: श्री लक्ष्मी फ्रूट्स',
    areaLabel: 'शहर / इलाका और पहचान',
    areaPlaceholder: 'जैसे: जयनगर चौथा ब्लॉक, बेंगलुरु',
    phoneLabel: 'व्हाट्सऐप / फोन नंबर',
    phonePlaceholder: 'जैसे: 98765 43210',
    hoursLabel: 'दुकान खुलने का समय',
    hoursPlaceholder: 'जैसे: सुबह 8:00 – रात 9:30',
    taglineLabel: 'डिलीवरी या दुकान की खासियत (वैकल्पिक)',
    taglinePlaceholder: 'जैसे: 2 किमी तक फ्री होम डिलीवरी और UPI उपलब्ध',
    submitIdle: 'मेरा बिज़नेस विज्ञापन बनाएं',
    submitLoading: 'आपका हिंदी बिज़नेस विज्ञापन बन रहा है...',
    errNoProduct: 'कृपया टाइप करें या बोलें कि आप आज क्या बेचना या प्रचार करना चाहते हैं।',
    errNoShop: 'कृपया नीचे अपनी दुकान / बिज़नेस का नाम लिखें ताकि विज्ञापन में आपकी पहचान दिखे।',
    errMicUnsupported: 'इस ब्राउज़र में बोलकर टाइप करने की सुविधा नहीं है। कृपया ऊपर टाइप करें।',
    errMicDenied: 'बोलने के लिए कृपया माइक्रोफ़ोन की अनुमति दें।',
    errMicRetry: 'साफ़ सुनाई नहीं दिया। माइक बटन दबाकर फिर से बोलें।',
    errMicStart: 'वॉइस इनपुट शुरू नहीं हो सका। कृपया टाइप करें।',
    readyBadgePrefix: 'तैयार बिज़नेस विज्ञापन',
    messagesHeading: 'प्रचार संदेश और कैप्शन',
    whatsappTab: 'व्हाट्सऐप',
    socialTab: 'IG / फेसबुक कैप्शन',
    shareWhatsapp: 'व्हाट्सऐप पर शेयर करें',
    copyCaption: 'कैप्शन कॉपी करें',
    copyMessage: 'मैसेज कॉपी करें',
    copied: 'कॉपी हो गया!',
    sharedNotice: 'व्हाट्सऐप खुल गया है! आप "My Results" टैब में रिस्पॉन्स देख सकते हैं।',
    whoWillBuy: 'इसे कौन खरीदेगा?',
    offerIdea: 'ऑफर आइडिया',
    campaignFallbackTitle: 'आज की आसान प्रचार और पोस्टिंग योजना',
  },
};

function splitGraphemesSafe(text: string): string[] {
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

const inputClasses =
  'w-full min-h-[48px] px-4 py-2.5 text-base bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors';

export function CreateAdTab({
  shop,
  onUpdateShop,
  language,
  onChangeLanguage,
  generatedAd,
  lastProductPrompt,
  onAdGenerated,
  onWhatsAppShared,
  onEditShop,
}: CreateAdTabProps) {
  const [productPrompt, setProductPrompt] = useState(lastProductPrompt);
  const [priceDeal, setPriceDeal] = useState('');
  const [adHighlight, setAdHighlight] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sharedNotice, setSharedNotice] = useState(false);
  const [captionView, setCaptionView] = useState<'whatsapp' | 'social'>('whatsapp');
  const [typedText, setTypedText] = useState('');

  const { showToast } = useToast();
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollToResultsRef = useRef(false);

  const copy = AD_COPY_BY_LANG[language] ?? AD_COPY_BY_LANG.English;
  const highlightPresets =
    HIGHLIGHT_PRESETS_BY_LANG[language] ?? HIGHLIGHT_PRESETS_BY_LANG.English;
  const loadingMessages =
    ROTATING_LOADING_MESSAGES[language] ?? ROTATING_LOADING_MESSAGES.English;

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!isLoading) {
      setLoadingMsgIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [isLoading, loadingMessages.length]);

  useEffect(() => {
    if (!generatedAd || !shouldScrollToResultsRef.current) return;
    shouldScrollToResultsRef.current = false;

    const timer = window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);

    return () => window.clearTimeout(timer);
  }, [generatedAd]);

  const activeCopyText = useMemo(() => {
    if (!generatedAd) return '';
    return captionView === 'social'
      ? generatedAd.socialMediaCaption ||
          `${generatedAd.whatsappMessage ?? ''}\n\n#LocalShop #SupportLocal #TodaySpecial`
      : generatedAd.whatsappMessage ?? '';
  }, [generatedAd, captionView]);

  // Grapheme-safe Typewriter reveal for Kannada, Hindi & English
  useEffect(() => {
    if (!activeCopyText) {
      setTypedText('');
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedText(activeCopyText);
      return;
    }

    const clusters = splitGraphemesSafe(activeCopyText);
    const stepSize = Math.max(2, Math.ceil(clusters.length / 26));
    let cursor = 0;
    setTypedText('');

    const timer = window.setInterval(() => {
      cursor = Math.min(clusters.length, cursor + stepSize);
      setTypedText(clusters.slice(0, cursor).join(''));
      if (cursor >= clusters.length) {
        window.clearInterval(timer);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [activeCopyText]);

  const generateBusinessAd = async (targetLanguage: LanguageOption, scrollToResults: boolean) => {
    const activePrompt = productPrompt.trim() || lastProductPrompt.trim();
    const activeCopy = AD_COPY_BY_LANG[targetLanguage] ?? AD_COPY_BY_LANG.English;
    setErrorMsg(null);

    if (!activePrompt) {
      setErrorMsg(activeCopy.errNoProduct);
      return;
    }

    if (!shop.shopName.trim()) {
      setErrorMsg(activeCopy.errNoShop);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName: shop.ownerName,
          shopName: shop.shopName,
          cityArea: shop.cityArea,
          phone: shop.phone,
          openHours: shop.openHours,
          tagline: shop.tagline,
          category: shop.category,
          productPrompt: activePrompt,
          priceDeal: priceDeal.trim(),
          adHighlight: adHighlight.trim(),
          language: targetLanguage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create your ad. Please try again.');
      }

      const displayPrompt = priceDeal.trim()
        ? `${activePrompt} (${priceDeal.trim()})`
        : activePrompt;
      shouldScrollToResultsRef.current = scrollToResults;
      onAdGenerated(displayPrompt, data as GeneratedAd);
      showToast('Your business ad is ready!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageSelect = (nextLang: LanguageOption) => {
    onChangeLanguage(nextLang);
    setErrorMsg(null);
    if (
      nextLang !== language &&
      generatedAd &&
      (productPrompt.trim() || lastProductPrompt.trim()) &&
      shop.shopName.trim()
    ) {
      void generateBusinessAd(nextLang, false);
    }
  };

  const toggleVoiceInput = () => {
    setMicMessage(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicMessage(copy.errMicUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      const langConfig = LANGUAGES.find((l) => l.id === language) ?? LANGUAGES[0];
      recognition.lang = langConfig.speechCode;
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        if (fullTranscript.trim()) {
          setProductPrompt(fullTranscript.trim());
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setMicMessage(copy.errMicDenied);
        } else {
          setMicMessage(copy.errMicRetry);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setMicMessage(copy.errMicStart);
    }
  };

  const handleMakeAd = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateBusinessAd(language, true);
  };

  const handleCopyMessage = async () => {
    if (!activeCopyText) return;
    try {
      await navigator.clipboard.writeText(activeCopyText);
      setCopied(true);
      onWhatsAppShared();
      showToast(copy.copied);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setErrorMsg('Could not copy automatically. Please select the text and copy.');
    }
  };

  const handleWhatsAppShareClick = () => {
    setSharedNotice(true);
    onWhatsAppShared();
    showToast(copy.sharedNotice, 'info');
    setTimeout(() => setSharedNotice(false), 2500);
  };

  const langSuggestionsMap = QUICK_IDEAS_BY_LANG[language] ?? QUICK_IDEAS_BY_LANG.English;
  const suggestions = langSuggestionsMap[shop.category] ?? langSuggestionsMap.Other;
  const whatsappUrl = generatedAd
    ? `https://wa.me/?text=${encodeURIComponent(generatedAd.whatsappMessage)}`
    : '#';

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Step 2 · Instant Ad Studio"
        icon={<Sparkles className="w-4 h-4" />}
        title={copy.pageTitle}
        subtitle={copy.pageSubtitle}
        rightSlot={
          <div
            className="inline-flex items-center gap-1 p-1.5 bg-[#FFF4E8] dark:bg-slate-800 border border-[#E7DED3] dark:border-slate-700 rounded-[16px]"
            role="group"
            aria-label="Choose language"
          >
            {LANGUAGES.map((lang) => {
              const active = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => handleLanguageSelect(lang.id)}
                  disabled={isLoading}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                    active
                      ? 'bg-[#0F766E] text-white shadow-xs'
                      : 'text-[#1F2937] dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* Business Ad Builder Form */}
      <Card className="p-5 sm:p-7">
        <form onSubmit={handleMakeAd} className="space-y-6">
          {/* Section 1: Product & Offer Details */}
          <div className="space-y-4">
            <label
              htmlFor="sell-today-input"
              className="block font-display text-lg font-bold text-[#1F2937] dark:text-white"
            >
              {copy.sec1Label}
            </label>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <textarea
                id="sell-today-input"
                rows={2}
                value={productPrompt}
                onChange={(e) => setProductPrompt(e.target.value)}
                placeholder={copy.productPlaceholder}
                className="flex-1 px-4 py-3.5 text-base sm:text-lg bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors resize-none"
              />

              {/* Pulsing Microphone Button */}
              <div className="flex sm:flex-col items-center justify-center gap-2 shrink-0">
                <div className="relative flex items-center justify-center">
                  <span
                    className={`absolute inset-0 rounded-full pointer-events-none animate-mic-ripple ${
                      isListening ? 'bg-red-500/45' : 'bg-[#F25C3B]/35'
                    }`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    aria-label={isListening ? 'Stop voice input' : copy.tapToSpeak}
                    aria-pressed={isListening}
                    className={`relative z-10 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-md active:scale-95 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C3B] ${
                      isListening
                        ? 'bg-red-600 hover:bg-red-700'
                        : 'bg-[#F25C3B] hover:bg-[#DC4726]'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-7 h-7" aria-hidden="true" />
                    ) : (
                      <Mic className="w-7 h-7" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <span className="text-xs font-semibold text-[#4B5563] dark:text-slate-300 whitespace-nowrap">
                  {isListening ? copy.listening : copy.tapToSpeak}
                </span>
              </div>
            </div>

            {/* Helpful quick fill examples */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#4B5563] dark:text-slate-300">
              <span className="font-medium text-slate-500 dark:text-slate-400">{copy.quickExamples}</span>
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setProductPrompt(item)}
                  className="text-left underline decoration-[#F25C3B]/60 underline-offset-4 hover:text-[#F25C3B] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Price / Deal + Occasion Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="ad-price-deal"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <Tag className="w-4 h-4 text-[#F25C3B]" aria-hidden="true" />
                  <span>{copy.priceLabel}</span>
                </label>
                <input
                  id="ad-price-deal"
                  type="text"
                  value={priceDeal}
                  onChange={(e) => setPriceDeal(e.target.value)}
                  placeholder={copy.pricePlaceholder}
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ad-highlight"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <Sparkles className="w-4 h-4 text-[#0F766E] dark:text-teal-300" aria-hidden="true" />
                  <span>{copy.highlightLabel}</span>
                </label>
                <input
                  id="ad-highlight"
                  type="text"
                  value={adHighlight}
                  onChange={(e) => setAdHighlight(e.target.value)}
                  placeholder={copy.highlightPlaceholder}
                  className={inputClasses}
                />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{copy.quickPick}</span>
                  {highlightPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAdHighlight(preset)}
                      className="underline decoration-[#0F766E]/50 underline-offset-4 text-[#1F2937] dark:text-slate-200 hover:text-[#0F766E] dark:hover:text-teal-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Essential Business Details Included in Ad */}
          <div className="pt-5 border-t border-[#E7DED3] dark:border-slate-700 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1F2937] dark:text-white">
                  {copy.sec2Title}
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5563] dark:text-slate-300">
                  {copy.sec2Hint}
                </p>
              </div>
              <button
                type="button"
                onClick={onEditShop}
                className="text-xs sm:text-sm font-bold text-[#F25C3B] hover:underline cursor-pointer whitespace-nowrap"
              >
                {copy.changeCategory} ({shop.category})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="ad-shop-name"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <Store className="w-4 h-4 text-[#F25C3B]" aria-hidden="true" />
                  <span>{copy.shopNameLabel}</span>
                </label>
                <input
                  id="ad-shop-name"
                  type="text"
                  value={shop.shopName}
                  onChange={(e) => onUpdateShop({ ...shop, shopName: e.target.value })}
                  placeholder={copy.shopNamePlaceholder}
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ad-city-area"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <MapPin className="w-4 h-4 text-[#0F766E] dark:text-teal-300" aria-hidden="true" />
                  <span>{copy.areaLabel}</span>
                </label>
                <input
                  id="ad-city-area"
                  type="text"
                  value={shop.cityArea}
                  onChange={(e) => onUpdateShop({ ...shop, cityArea: e.target.value })}
                  placeholder={copy.areaPlaceholder}
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ad-shop-phone"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <Phone className="w-4 h-4 text-[#0F766E] dark:text-teal-300" aria-hidden="true" />
                  <span>{copy.phoneLabel}</span>
                </label>
                <input
                  id="ad-shop-phone"
                  type="tel"
                  value={shop.phone ?? ''}
                  onChange={(e) => onUpdateShop({ ...shop, phone: e.target.value })}
                  placeholder={copy.phonePlaceholder}
                  className={inputClasses}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ad-open-hours"
                  className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
                >
                  <Clock className="w-4 h-4 text-[#FFB400]" aria-hidden="true" />
                  <span>{copy.hoursLabel}</span>
                </label>
                <input
                  id="ad-open-hours"
                  type="text"
                  value={shop.openHours ?? ''}
                  onChange={(e) => onUpdateShop({ ...shop, openHours: e.target.value })}
                  placeholder={copy.hoursPlaceholder}
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ad-tagline"
                className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
              >
                <Sparkles className="w-4 h-4 text-[#F25C3B]" aria-hidden="true" />
                <span>{copy.taglineLabel}</span>
              </label>
              <input
                id="ad-tagline"
                type="text"
                value={shop.tagline ?? ''}
                onChange={(e) => onUpdateShop({ ...shop, tagline: e.target.value })}
                placeholder={copy.taglinePlaceholder}
                className={inputClasses}
              />
            </div>
          </div>

          {micMessage && (
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-[14px] px-4 py-2.5">
              {micMessage}
            </p>
          )}

          {errorMsg && (
            <p
              role="alert"
              className="text-sm font-medium text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-[14px] px-4 py-3"
            >
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            variant="coral"
            fullWidth
            isLoading={isLoading}
            loadingLabel={loadingMessages[loadingMsgIdx] ?? copy.submitLoading}
            className="min-h-[58px] text-lg sm:text-xl"
          >
            <Sparkles className="w-6 h-6" aria-hidden="true" />
            <span>{copy.submitIdle}</span>
          </Button>
        </form>
      </Card>

      {/* Shimmer Skeleton + Rotating Message while loading */}
      <div ref={resultsRef} className="scroll-mt-20">
        {isLoading ? (
          <Card className="p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#F25C3B] animate-pulse" aria-hidden="true" />
                <AnimatePresence mode="wait">
                  <motion.p
                    key={loadingMsgIdx}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="font-display font-bold text-base sm:text-lg text-[#0F766E] dark:text-teal-300"
                  >
                    {loadingMessages[loadingMsgIdx]}
                  </motion.p>
                </AnimatePresence>
              </div>
              <Skeleton className="h-6 w-24" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3">
                <Skeleton className="h-44 w-full rounded-[18px]" />
                <div className="grid grid-cols-2 gap-3">
                  <Skeleton className="h-12 w-full rounded-[16px]" />
                  <Skeleton className="h-12 w-full rounded-[16px]" />
                </div>
              </div>
              <div className="lg:col-span-5 space-y-3">
                <Skeleton className="h-28 w-full rounded-[18px]" />
                <Skeleton className="h-28 w-full rounded-[18px]" />
              </div>
            </div>
          </Card>
        ) : (
          <AnimatePresence mode="wait">
            {generatedAd && (
              <motion.div
                key={`${language}-${generatedAd.whatsappMessage}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                {/* Business Ad Header Summary */}
                <Card className="lg:col-span-12 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E] dark:text-teal-300">
                      {copy.readyBadgePrefix} · {shop.category}
                    </p>
                    <p className="font-display font-bold text-lg sm:text-xl text-[#1F2937] dark:text-white">
                      {shop.shopName.trim() || 'Your Local Shop'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#4B5563] dark:text-slate-300">
                    {shop.cityArea.trim() && <span>📍 {shop.cityArea.trim()}</span>}
                    {shop.phone?.trim() && <span>📞 {shop.phone.trim()}</span>}
                    {shop.openHours?.trim() && <span>🕒 {shop.openHours.trim()}</span>}
                  </div>
                </Card>

                {/* 1. Catchy WhatsApp & Social Media Captions Card with Typewriter */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-7 flex"
                >
                  <Card tone="teal" className="w-full p-6 sm:p-7 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300">
                            <MessageCircle className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <h2 className="font-display text-xl font-bold">{copy.messagesHeading}</h2>
                        </div>

                        <div
                          className="inline-flex items-center gap-1 p-1 bg-teal-100/80 dark:bg-slate-800 rounded-xl self-start"
                          role="group"
                          aria-label="Message format"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCaptionView('whatsapp');
                              setCopied(false);
                            }}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              captionView === 'whatsapp'
                                ? 'bg-white dark:bg-slate-900 text-[#0F766E] dark:text-teal-300 shadow-xs'
                                : 'text-[#0F766E] dark:text-slate-300 hover:text-slate-900'
                            }`}
                          >
                            {copy.whatsappTab}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCaptionView('social');
                              setCopied(false);
                            }}
                            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              captionView === 'social'
                                ? 'bg-white dark:bg-slate-900 text-[#0F766E] dark:text-teal-300 shadow-xs'
                                : 'text-[#0F766E] dark:text-slate-300 hover:text-slate-900'
                            }`}
                          >
                            {copy.socialTab}
                          </button>
                        </div>
                      </div>

                      <div className="bg-white/95 dark:bg-slate-900/90 border border-[#A7F3D0] dark:border-teal-800/70 rounded-[16px] p-4 sm:p-5 text-base sm:text-lg text-[#1F2937] dark:text-slate-100 leading-relaxed whitespace-pre-line min-h-[140px]">
                        {typedText || activeCopyText}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleWhatsAppShareClick}
                          className="min-h-[52px] px-5 py-3 rounded-[16px] bg-gradient-to-r from-[#0F766E] to-[#115E59] hover:from-[#0D655E] hover:to-[#0F504B] text-white font-display font-bold text-base flex items-center justify-center gap-2.5 shadow-[0_8px_20px_-6px_rgba(15,118,110,0.45)] active:scale-[0.98] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                        >
                          <MessageCircle className="w-5 h-5" aria-hidden="true" />
                          <span>{copy.shareWhatsapp}</span>
                        </a>

                        <Button
                          type="button"
                          variant="outline"
                          isSuccess={copied}
                          successLabel={copy.copied}
                          onClick={() => void handleCopyMessage()}
                          className="min-h-[52px]"
                        >
                          <Copy className="w-5 h-5" aria-hidden="true" />
                          <span>{captionView === 'social' ? copy.copyCaption : copy.copyMessage}</span>
                        </Button>
                      </div>

                      {sharedNotice && (
                        <p className="text-sm font-medium text-[#0F766E] dark:text-teal-300 text-center">
                          {copy.sharedNotice}
                        </p>
                      )}
                    </div>
                  </Card>
                </motion.div>

                {/* Right column stack: Who will buy + Offer idea */}
                <div className="lg:col-span-5 flex flex-col gap-5">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Card tone="sky" className="p-6 space-y-4">
                      <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
                          <Users className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="font-display text-xl font-bold">{copy.whoWillBuy}</h2>
                      </div>

                      <ul className="divide-y divide-sky-200/80 dark:divide-sky-800/60">
                        {generatedAd.whoWillBuy.map((item, idx) => (
                          <li key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-xl shrink-0 shadow-xs"
                              aria-hidden="true"
                            >
                              {item.emoji}
                            </span>
                            <div>
                              <p className="font-bold text-[#1F2937] dark:text-white text-base">
                                {item.group}
                              </p>
                              <p className="text-sm text-[#4B5563] dark:text-slate-300 leading-relaxed">
                                {item.reason}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Card tone="sunshine" className="p-6 space-y-3">
                      <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFB400]/25 text-amber-800 dark:text-amber-300">
                          <Tag className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="font-display text-xl font-bold">{copy.offerIdea}</h2>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-lg font-bold text-[#1F2937] dark:text-white">
                          {generatedAd.offerIdea.title}
                        </p>
                        <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
                          {generatedAd.offerIdea.detail}
                        </p>
                      </div>
                    </Card>
                  </motion.div>
                </div>

                {/* 4. Suggested Campaign & Best Time to Post */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-12"
                >
                  <Card tone="rose" className="p-6 sm:p-7 space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
                          <Clock className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <h2 className="font-display text-xl font-bold">
                          {generatedAd.campaignIdea?.title || copy.campaignFallbackTitle}
                        </h2>
                      </div>
                      {generatedAd.campaignIdea?.summary && (
                        <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed max-w-3xl">
                          {generatedAd.campaignIdea.summary}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-rose-200/80 dark:divide-rose-800/60 pt-2 border-t border-rose-200/70 dark:border-rose-800/60">
                      {generatedAd.bestTimeToPost.map((step, idx) => (
                        <div
                          key={idx}
                          className="pt-4 first:pt-0 md:pt-0 md:pl-5 md:first:pl-0 space-y-1.5"
                        >
                          <p className="text-sm font-bold text-rose-800 dark:text-rose-300">
                            {step.timeLabel}
                          </p>
                          <p className="text-base text-[#1F2937] dark:text-slate-200 leading-relaxed">
                            {step.action}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>
                </motion.div>

                {/* 5. Animated Video Ad for WhatsApp (9:16 Phone Mockup) */}
                <WhatsAppVideoAdCard
                  shop={shop}
                  generatedAd={generatedAd}
                  productPrompt={lastProductPrompt || productPrompt}
                  language={language}
                  onWhatsAppShared={onWhatsAppShared}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

export { CreateAdTab as CreateAd };
