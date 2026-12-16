import { BiText, Lang, MONTHLY_BILLS, THIS_MONTH_SUMMARY } from '../data/mockData';

export type AdvisorLinkTarget =
  | { screen: 'sensors' }
  | { screen: 'energy'; openRoom?: 'kids' }
  | { screen: 'forecast' }
  | { screen: 'water'; floor?: 'ground' | 'first' }
  | { screen: 'optimize' };

export interface AdvisorRuleResult {
  ruleId: string;
  reply: BiText;
  link?: {
    label: BiText;
    target: AdvisorLinkTarget;
  };
  problem?: 1 | 2 | 3;
}

export function normalizeArabicAndEnglish(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

function tokenize(norm: string): string[] {
  return norm.split(/[^\u0600-\u06FFa-z0-9]+/).filter(Boolean);
}

export function evaluateAdvisorRule(rawQuestion: string): AdvisorRuleResult {
  const norm = normalizeArabicAndEnglish(rawQuestion);
  const tokens = tokenize(norm);

  const has = (...words: string[]) => words.some((w) => norm.includes(normalizeArabicAndEnglish(w)));
  const word = (...words: string[]) =>
    words.some((w) => {
      const nw = normalizeArabicAndEnglish(w);
      return tokens.includes(nw);
    });

  // 1. Sensors
  if (has('حساس', 'سنسر', 'سناسر', 's6', 'معطل', 'خربان', 'sensor', 'broken', 'offline')) {
    return {
      ruleId: 'sensors',
      reply: {
        ar: 'عندك 15 حساس: 9 تعمل، 5 تحتاج انتباه، و1 معطّل (S6 حساس الري بالحديقة، ما يستجيب من يومين). البديل ~120 درهم ويوصلك خلال يومين.',
        en: 'You have 15 sensors: 9 working, 5 need attention, and 1 offline (S6, the garden irrigation sensor, silent for 2 days). A replacement is ~120 AED and arrives in 2 days.',
      },
      link: {
        label: { ar: 'شوف الحساسات', en: 'See the sensors' },
        target: { screen: 'sensors' },
      },
    };
  }

  // 2. Bill
  if (has('فاتور', 'فواتير', 'مصروف', 'ادفع', 'دفع', 'bill', 'invoice', 'spend', 'pay')) {
    return {
      ruleId: 'bill',
      reply: {
        ar: 'فاتورتك هالشهر لين الحين 524 درهم: كهرباء 294 وماي 230. المتوقع آخر الشهر ~1,010 درهم. أكبر سببين: تسريب الحمام 1 (~170 درهم/شهر) ومكيف غرفة الأطفال (+35%).',
        en: "Your bill so far this month is 524 AED: 294 electricity and 230 water. Expected at month end: ~1,010 AED. The two biggest causes: the bathroom 1 leak (~170 AED/month) and the kids' room AC (+35%).",
      },
      link: {
        label: { ar: 'تفاصيل الكهرباء', en: 'Electricity details' },
        target: { screen: 'energy' },
      },
    };
  }

  // 3. Weather / forecast
  if (
    has('طقس', 'بكره', 'باجر', 'توقع', 'الجاي', 'المستقبل', 'الاسبوع', 'weather', 'tomorrow', 'forecast', 'predict', 'next week', 'future') ||
    word('جو', 'الجو')
  ) {
    return {
      ruleId: 'weather',
      reply: {
        ar: 'بكرة متوقع حر 46° (أعلى من المعدل)، فالمكيفات بتشتغل أكثر والكهرباء بتزيد. برّد البيت الصبح قبل الظهر واضبط المكيفات على 24°. ولو ما صلحت تسريب الحمام 1 بيروح ~720 لتر بكرة.',
        en: "Tomorrow is expected to hit 46° (above normal), so the ACs will run more and electricity will go up. Pre-cool the house in the morning and set the ACs to 24°. If the bathroom 1 leak isn't fixed, ~720 L will be lost tomorrow.",
      },
      link: {
        label: { ar: 'شوف التنبؤ', en: 'See the forecast' },
        target: { screen: 'forecast' },
      },
    };
  }

  // 4. Master bath
  if (has('ماستر', 'الطابق الاول', 'مغسله', 'سيفون', 'master', 'first floor', 'sink', 'toilet')) {
    return {
      ruleId: 'master-bath',
      reply: {
        ar: 'في حمام الماستر (الطابق الأول) تسريب خفيف بين S9 و S8: 0.1 ل/د ≈ 144 لتر/يوم (~43 درهم/شهر). غالباً وصلة المغسلة مرخية، وتقدر تصلحه بنفسك بـ ~15 درهم. حدّثت لك الحلول فوق.',
        en: "There's a minor leak in the master bath (first floor) between S9 and S8: 0.1 L/min ≈ 144 L/day (~43 AED/month). Usually a loose sink joint you can fix yourself for ~15 AED. I updated the options above.",
      },
      link: {
        label: { ar: 'شوف المكان', en: 'See where' },
        target: { screen: 'water', floor: 'first' },
      },
      problem: 2,
    };
  }

  // 5. Leak / water
  if (has('تسريب', 'تسرب', 'يسرب', 'ماي', 'ماء', 'مويه', 'حمام', 'انبوب', 'leak', 'water', 'pipe', 'bath')) {
    return {
      ruleId: 'leak',
      reply: {
        ar: 'أهم شي الحين تسريب الحمام 1 (الطابق الأرضي) بين S4 و S5: 576 لتر/يوم ≈ 170 درهم/شهر. أنصحك تقفل خط الحمام وتطلب سبّاك اليوم. وفي بعد تسريب خفيف في حمام الماستر (144 لتر/يوم).',
        en: "The most urgent issue is the bathroom 1 leak (ground floor) between S4 and S5: 576 L/day ≈ 170 AED/month. I suggest shutting the bathroom line and getting a plumber today. There's also a minor leak in the master bath (144 L/day).",
      },
      link: {
        label: { ar: 'شوف المكان', en: 'See where' },
        target: { screen: 'water', floor: 'ground' },
      },
      problem: 1,
    };
  }

  // 6. AC
  if (
    has('مكيف', 'تكييف', 'فلتر', 'حار', 'بارد', 'اطفال', 'air con', 'filter', 'kids', 'cooling') ||
    word('حر', 'برد', 'الحر', 'ac', 'hot', 'cold', 'heat')
  ) {
    return {
      ruleId: 'ac',
      reply: {
        ar: 'مكيف غرفة الأطفال يشتغل 14 ساعة باليوم بدل 9 (+35%). نظّف الفلتر واضبطه على 24° وبتوفر ~60 kWh (~18 درهم) بالشهر. حدّثت لك الحلول فوق.',
        en: "The kids' room AC runs 14 hours a day instead of 9 (+35%). Clean the filter and set it to 24° to save ~60 kWh (~18 AED) a month. I updated the options above.",
      },
      link: {
        label: { ar: 'شوف الغرفة', en: 'See the room' },
        target: { screen: 'energy', openRoom: 'kids' },
      },
      problem: 3,
    };
  }

  // 7. Saving
  if (has('وفر', 'توفير', 'قلل', 'خفض', 'احسن', 'تحسين', 'اقتصاد', 'save', 'saving', 'reduce', 'lower', 'optimi', 'cut')) {
    return {
      ruleId: 'saving',
      reply: {
        ar: 'أسرع 3 خطوات توفر لك ~231 درهم بالشهر: صلّح تسريب الحمام 1 (~170)، صلّح تسريب حمام الماستر (~43)، ونظّف فلتر مكيف الأطفال واضبطه 24° (~18).',
        en: "The 3 quickest steps save you ~231 AED a month: fix the bathroom 1 leak (~170), fix the master bath leak (~43), and clean the kids' AC filter and set it to 24° (~18).",
      },
      link: {
        label: { ar: 'حسّن استهلاكك', en: 'Optimize usage' },
        target: { screen: 'optimize' },
      },
    };
  }

  // 8. Money
  if (has('درهم', 'فلوس', 'سعر', 'غالي', 'money', 'cost', 'price', 'expensive', 'how much') || word('كم', 'بكم', 'aed')) {
    return {
      ruleId: 'money',
      reply: {
        ar: 'لين الحين صرفت 524 درهم هالشهر (كهرباء 294 + ماي 230)، والمتوقع ~1,010 درهم لو ما تغيّر شي.',
        en: "So far you've spent 524 AED this month (294 electricity + 230 water). Expected ~1,010 AED if nothing changes.",
      },
      link: {
        label: { ar: 'تفاصيل الكهرباء', en: 'Electricity details' },
        target: { screen: 'energy' },
      },
    };
  }

  // 9. Electricity / rooms
  if (has('كهربا', 'غرفه', 'مجلس', 'استهلاك', 'kwh', 'electric', 'room', 'majlis', 'usage', 'consum', 'power')) {
    return {
      ruleId: 'electricity',
      reply: {
        ar: 'استهلاك الكهرباء هالشهر 980 kWh. أكثر غرفة: المجلس 280 kWh، بعدها غرفة النوم الرئيسية 210، وغرفة الأطفال 200 (زايدة 35%).',
        en: "Electricity this month is 980 kWh. Top room: the majlis at 280 kWh, then the master bedroom at 210, and the kids' room at 200 (up 35%).",
      },
      link: {
        label: { ar: 'حسب الغرفة', en: 'By room' },
        target: { screen: 'energy' },
      },
    };
  }

  // 10. Greeting
  if (has('سلام', 'هلا', 'مرحبا', 'هاي', 'صباح', 'مساء', 'شلونك', 'كيفك', 'hello', 'hey', 'good morning', 'good evening') || word('hi')) {
    return {
      ruleId: 'greeting',
      reply: {
        ar: 'هلا والله! اسألني عن فاتورتك، التسريب، المكيفات، الحساسات، أو شو بيصير بكرة.',
        en: 'Hi there! Ask me about your bill, leaks, ACs, sensors, or what happens tomorrow.',
      },
    };
  }

  // 11. Default
  return {
    ruleId: 'default',
    reply: {
      ar: 'ما لقيت جواب دقيق لسؤالك. أقدر أساعدك في: الفاتورة، التسريب، المكيفات، الحساسات، التوفير، والتوقعات.',
      en: "I couldn't find an exact answer. I can help with: your bill, leaks, ACs, sensors, saving, and forecasts.",
    },
  };
}

export function getAdvisorRuleById(ruleId: string): AdvisorRuleResult {
  const sampleMap: Record<string, string> = {
    sensors: 'حساس',
    bill: 'فاتورة',
    weather: 'بكرة',
    'master-bath': 'ماستر',
    leak: 'تسريب',
    ac: 'مكيف',
    saving: 'توفير',
    money: 'درهم',
    electricity: 'كهرباء',
    greeting: 'هلا',
    default: '___unknown___',
  };
  return evaluateAdvisorRule(sampleMap[ruleId] ?? '___unknown___');
}

const HOME_SUMMARY_JSON = JSON.stringify({
  villa: 'Family Villa, Abu Dhabi',
  thisMonthSoFar: THIS_MONTH_SUMMARY,
  monthlyTotalsAed: MONTHLY_BILLS.map((m) => ({
    month: m.full.en,
    elec: m.electricityAed,
    water: m.waterAed,
    total: m.totalAed,
  })),
  issues: [
    'Major leak: Bathroom 1 pipe (Ground floor, S4-S5, 0.4 L/min = ~576 L/day, ~170 AED/month)',
    'Minor leak: Master bath (First floor, S9-S8, 0.1 L/min = ~144 L/day, ~43 AED/month)',
    "Kids' room AC (E4): +35%, 14 h/day instead of 9, dirty filter/open window, set to 24° saves ~60 kWh (~18 AED/month)",
    'Offline sensor: S6 garden irrigation sensor silent for 2 days, replacement ~120 AED',
  ],
  tomorrowForecast: { tempC: 46, leakLossL: 720 },
});

function getAvailableGeminiKey(): string | undefined {
  try {
    if (typeof process !== 'undefined' && process.env) {
      return process.env.API_KEY || process.env.GEMINI_API_KEY;
    }
  } catch {
    // ignore
  }
  return undefined;
}

export async function askAdvisor(
  question: string,
  _lang: Lang
): Promise<{ rule: AdvisorRuleResult; customText?: string; source: 'gemini' | 'local' }> {
  const rule = evaluateAdvisorRule(question);
  const apiKey = getAvailableGeminiKey();

  if (!apiKey) {
    return { rule, source: 'local' };
  }

  try {
    const mod = await import('@google/genai');
    const GoogleGenAI = mod.GoogleGenAI;
    if (!GoogleGenAI) return { rule, source: 'local' };

    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction =
      'You are NABD, a home energy & water advisor for a villa in Abu Dhabi. Answer ONLY from this JSON home data. Max 3 short sentences. Reply in Gulf Arabic if the user writes Arabic, otherwise English. Never invent numbers. ' +
      HOME_SUMMARY_JSON;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: question,
        config: {
          systemInstruction,
          abortSignal: controller.signal,
        },
      });
      clearTimeout(timeoutId);
      const text = response?.text?.trim();
      if (text) {
        return { rule, customText: text, source: 'gemini' };
      }
    } catch {
      clearTimeout(timeoutId);
    }
  } catch {
    // Silent fallback to local rule engine
  }

  return { rule, source: 'local' };
}
