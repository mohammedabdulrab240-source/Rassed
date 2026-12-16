import { BiText, Lang } from '../data/mockData';

export function formatNum(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export function formatDec(n: number, digits = 1): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function pick(text: BiText, lang: Lang): string {
  return text[lang];
}

export function arrowChar(lang: Lang): string {
  return lang === 'ar' ? '←' : '→';
}

export const WEEKDAYS_SHORT: Record<Lang, string[]> = {
  ar: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

export const WEEKDAYS_FULL: Record<Lang, string[]> = {
  ar: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

export function arabicDayCount(n: number): string {
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومين';
  if (n >= 3 && n <= 10) return `${formatNum(n)} أيام`;
  return `${formatNum(n)} يوم`;
}

export function englishDayCount(n: number): string {
  return n === 1 ? '1 day' : `${formatNum(n)} days`;
}

export function dayCountPhrase(n: number, lang: Lang): string {
  return lang === 'ar' ? arabicDayCount(n) : englishDayCount(n);
}

export function formatWhen(
  lang: Lang,
  horizon: 1 | 7 | 30,
  groupIndex: number,
  weekdayIndex: number
): string {
  if (horizon === 30) {
    const w = groupIndex + 1;
    return lang === 'ar' ? `طول الأسبوع ${w}` : `for week ${w}`;
  }
  if (horizon === 1 || groupIndex === 0) {
    return lang === 'ar' ? 'بكرة' : 'tomorrow';
  }
  const dayName = WEEKDAYS_FULL[lang][weekdayIndex];
  return lang === 'ar' ? `يوم ${dayName}` : `on ${dayName}`;
}

export const STRINGS = {
  nav: {
    home: { ar: 'الرئيسية', en: 'Home' },
    energy: { ar: 'الطاقة', en: 'Energy' },
    ask: { ar: 'اسأل', en: 'Ask' },
    water: { ar: 'الماء', en: 'Water' },
    forecast: { ar: 'التنبؤ', en: 'Forecast' },
  },
  common: {
    back: { ar: 'رجوع', en: 'Back' },
    aed: { ar: 'درهم', en: 'AED' },
    aedShort: { ar: 'د', en: 'AED' },
    liters: { ar: 'لتر', en: 'L' },
    lShort: { ar: 'ل', en: 'L' },
    lpm: { ar: 'ل/د', en: 'L/min' },
    perDay: { ar: 'باليوم', en: '/day' },
    perMonth: { ar: 'بالشهر', en: '/month' },
    simulated: { ar: 'محاكاة', en: 'Simulated' },
    simulatedData: { ar: 'بيانات محاكاة', en: 'Simulated data' },
    cancel: { ar: 'إلغاء', en: 'Cancel' },
    add: { ar: 'أضف', en: 'Add' },
    all: { ar: 'الكل', en: 'All' },
    total: { ar: 'المجموع', en: 'Total' },
    seeWhere: { ar: 'شوف المكان', en: 'See where' },
    seeFix: { ar: 'شوف الحل', en: 'See the fix' },
  },
  home: {
    optimize: { ar: 'حسّن استهلاكك', en: 'Optimize usage' },
    uploadPlan: { ar: 'ارفع مخطط البيت', en: 'Upload House Plan' },
    morning: { ar: 'صباح الخير', en: 'Good morning' },
    evening: { ar: 'مساء الخير', en: 'Good evening' },
    alertChip: { ar: '3 تنبيهات في البيت · شوف المكان', en: '3 alerts at home · see where' },
    billTitle: { ar: 'فاتورة هذا الشهر حتى الآن', en: "This month's bill so far" },
    expectedPrefix: { ar: 'المتوقع ~', en: 'Expected ~' },
    electricity: { ar: 'الكهرباء', en: 'Electricity' },
    water: { ar: 'الماء', en: 'Water' },
    elecTrend: { ar: '↑ 12% عن الشهر الماضي', en: '↑ 12% vs last month' },
    waterTrend: { ar: '↑ 31% · بسبب التسريب', en: '↑ 31% · due to the leak' },
    chartTitle: { ar: 'الكهرباء والماء · آخر 6 أشهر', en: 'Last 6 months' },
    elecLegend: { ar: 'كهرباء', en: 'Electricity' },
    waterLegend: { ar: 'ماء', en: 'Water' },
    chartHint: { ar: 'مرّر الماوس أو اضغط على أي شهر', en: 'Hover or tap any month' },
    vsPrev: { ar: 'عن اللي قبله', en: 'vs prev.' },
    firstMonth: { ar: 'أول شهر', en: 'First month' },
    importantAlerts: { ar: 'تنبيهات مهمة', en: 'Important alerts' },
    alert1Title: { ar: 'تسريب في أنبوب الحمام 1', en: 'Leak in bathroom 1 pipe' },
    alert1Sub: { ar: 'الطابق الأرضي · ≈ 576 لتر/يوم', en: 'Ground floor · ≈ 576 L/day' },
    alert2Title: { ar: 'تسريب خفيف في حمام الماستر', en: 'Minor leak in master bath' },
    alert2Sub: { ar: 'الطابق الأول · ≈ 144 لتر/يوم', en: 'First floor · ≈ 144 L/day' },
    alert3Title: { ar: 'مكيف غرفة الأطفال +35%', en: "Kids' room AC +35%" },
    alert3Sub: { ar: 'أعلى من المعتاد · شوف الحل', en: 'Above normal · see the fix' },
    sensorStatus: { ar: 'حالة الحساسات', en: 'Sensor status' },
    sensorsWorking: { ar: '9 تعمل', en: '9 working' },
    sensorsAttention: { ar: '5 تحتاج انتباه', en: '5 need attention' },
    sensorsOffline: { ar: '1 معطّل', en: '1 offline' },
  },
  energy: {
    title: { ar: 'الكهرباء', en: 'Electricity' },
    subtitle: { ar: 'هذا الشهر حتى الآن · اضغط على أي غرفة', en: 'This month so far · tap any room' },
    spentSoFar: { ar: 'المصروف حتى الآن', en: 'Spent so far' },
    vsLastMonth: { ar: 'عن الشهر الماضي', en: 'vs last month' },
    headsUp: { ar: 'انتبه', en: 'Heads up' },
    kidsWarningTitle: { ar: 'مكيف غرفة الأطفال زايد 35%', en: "Kids' room AC is up 35%" },
    kidsWarningText: {
      ar: 'يشتغل 14 ساعة باليوم بدل 9. السبب الأرجح: الفلتر وسخ أو هوا حار داخل من الشباك.',
      en: 'Runs 14 hours a day instead of 9. Most likely a dirty filter or hot air coming in from the window.',
    },
    seeFix: { ar: 'شوف الحل', en: 'See the fix' },
    hideFix: { ar: 'إخفاء الحل', en: 'Hide the fix' },
    fixTitle: { ar: 'الحل في 3 خطوات', en: 'The fix in 3 steps' },
    step1: { ar: 'نظّف فلتر المكيف (10 دقايق، ماي وصابون)', en: 'Clean the AC filter (10 min, soap and water)' },
    step2: { ar: 'اضبط الحرارة على 24° بدل 21°', en: 'Set it to 24° instead of 21°' },
    step3: { ar: 'سكّر الشباك والستارة وقت الظهر', en: 'Close the window and curtain at midday' },
    expectedSaving: { ar: 'التوفير المتوقع', en: 'Expected saving' },
    savingAmount: { ar: '~60 kWh · ~18 درهم/شهر', en: '~60 kWh · ~18 AED/month' },
    acIs24: { ar: '✓ المكيف مضبوط على 24° الحين', en: '✓ The AC is set to 24° now' },
    setAc24: { ar: 'اضبط المكيف على 24°', en: 'Set the AC to 24°' },
    setAc21: { ar: 'رجّعه على 21°', en: 'Set it back to 21°' },
    toastAc24: { ar: 'تم ضبط مكيف غرفة الأطفال على 24° · توفير ~18 درهم/شهر', en: "Kids' room AC set to 24° · saves ~18 AED/month" },
    toastAc21: { ar: 'تم إرجاع مكيف غرفة الأطفال على 21°', en: "Kids' room AC set back to 21°" },
    bookTech: { ar: 'احجز فني تكييف', en: 'Book an AC technician' },
    cancelTech: { ar: 'ألغِ حجز الفني', en: 'Cancel the technician' },
    toastTechBook: { ar: 'تم حجز فني تكييف · بيتواصل معك خلال ساعة', en: 'AC technician booked · they will call within an hour' },
    toastTechCancel: { ar: 'تم إلغاء حجز فني التكييف', en: 'AC technician booking cancelled' },
    usageByRoom: { ar: 'الاستهلاك حسب الغرفة', en: 'Usage by room' },
    kwhAed: { ar: 'kWh · درهم', en: 'kWh · AED' },
    addDevice: { ar: 'أضف جهاز', en: 'Add a device' },
    addDeviceIn: { ar: 'أضف جهاز في', en: 'Add a device in' },
    deviceName: { ar: 'اسم الجهاز', en: 'Device name' },
    deviceNamePh: { ar: 'مثلاً: سخان قهوة', en: 'e.g. Coffee maker' },
    powerWatts: { ar: 'القدرة (واط)', en: 'Power (watts)' },
    hoursPerDay: { ar: 'ساعات باليوم', en: 'Hours per day' },
    willUseAbout: { ar: 'بيصرف تقريباً', en: 'Will use about' },
    addDeviceBtn: { ar: 'أضف الجهاز', en: 'Add device' },
    errName: { ar: 'اكتب اسم الجهاز', en: 'Type the device name' },
    errWatts: { ar: 'اكتب قدرة الجهاز بالواط', en: 'Type the device power in watts' },
    errHours: { ar: 'الساعات لازم تكون بين 0 و 24', en: 'Hours must be between 0 and 24' },
  },
  advisor: {
    title: { ar: 'المستشار الذكي', en: 'Smart advisor' },
    subtitle: { ar: 'يحلل كل مشكلة ويقارن الحلول، والقرار لك', en: 'Analyzes each problem and compares fixes. You decide.' },
    pickFix: { ar: 'اختر الحل المناسب', en: 'Pick the right fix' },
    recommended: { ar: 'ينصح به', en: 'Recommended' },
    cost: { ar: 'التكلفة', en: 'Cost' },
    effect: { ar: 'الأثر', en: 'Effect' },
    risk: { ar: 'الخطر', en: 'Risk' },
    hideSteps: { ar: 'إخفاء الخطوات', en: 'Hide steps' },
    askTitle: { ar: 'اسأل المستشار', en: 'Ask the advisor' },
    askSub: { ar: 'يجاوب من بيانات بيتك', en: "Answers from your home's data" },
    welcome: {
      ar: 'هلا! اسألني أي شي عن بيتك: الفاتورة، التسريب، المكيفات، الحساسات أو توقعات بكرة.',
      en: 'Hi! Ask me anything about your home: the bill, leaks, ACs, sensors or tomorrow\'s forecast.',
    },
    typing: { ar: 'المستشار يكتب…', en: 'Advisor is typing…' },
    placeholder: { ar: 'اكتب سؤالك… مثلاً: كم فاتورتي؟', en: 'Type a question… e.g. How much is my bill?' },
    send: { ar: 'إرسال', en: 'Send' },
    localTag: { ar: 'محلي', en: 'Local' },
    suggestions: [
      { id: 'bill', text: { ar: 'كم فاتورتي؟', en: 'How much is my bill?' } },
      { id: 'leak', text: { ar: 'وين التسريب؟', en: 'Where is the leak?' } },
      { id: 'save', text: { ar: 'كيف أوفّر؟', en: 'How can I save?' } },
      { id: 'tomorrow', text: { ar: 'شو بيصير بكرة؟', en: 'What happens tomorrow?' } },
    ],
  },
  water: {
    title: { ar: 'خريطة أنابيب البيت', en: 'Home pipe map' },
    sensorsTap: { ar: 'حساسات · اضغط على أي نقطة', en: 'sensors · tap any point' },
    leakLocation: { ar: 'مكان التسريب', en: 'Leak location' },
    sourcesCount: { ar: 'مصادر', en: 'sources' },
    clickDetails: { ar: 'اضغط عشان تشوف التفاصيل', en: 'Click to see details' },
    legendWorking: { ar: 'يعمل', en: 'Working' },
    legendLeak: { ar: 'تسريب', en: 'Leak' },
    legendMinor: { ar: 'تسريب خفيف', en: 'Minor leak' },
    legendOffline: { ar: 'معطّل', en: 'Offline' },
    legendPipe: { ar: 'أنبوب', en: 'Pipe' },
    shutWater: { ar: 'اقفل الماء الحين', en: 'Shut off water' },
    openWater: { ar: 'افتح الماء مرة ثانية', en: 'Turn the water back on' },
    shutBath: { ar: 'اقفل خط الحمام', en: 'Shut the bathroom line' },
    openBath: { ar: 'افتح خط الحمام', en: 'Open the bathroom line' },
    valveClosedLine: { ar: 'المحبس مقفول الحين · التسريب واقف', en: 'Valve is closed now · leak stopped' },
    whatsFix: { ar: 'وش الحل؟', en: "What's the fix?" },
    reading: { ar: 'القراءة', en: 'Reading' },
    status: { ar: 'الحالة', en: 'Status' },
    lastSeen: { ar: 'آخر اتصال', en: 'Last seen' },
    healthy: { ar: 'سليم', en: 'Healthy' },
    now: { ar: 'الحين', en: 'now' },
    twoDaysAgo: { ar: 'قبل يومين', en: '2 days ago' },
    notSending: { ar: ' · ما يرسل قراءات', en: ' · not sending readings' },
    orderReplacement: { ar: 'اطلب حساس بديل', en: 'Order a replacement sensor' },
    onThisSensor: { ar: 'وش موجود على هذا الحساس', en: "What's on this sensor" },
    whereWaterGoes: { ar: 'وين يروح الماي من هنا', en: 'Where the water goes from here' },
    addSourceOn: { ar: 'أضف مصدر ماء على', en: 'Add a water source on' },
    newSourceOn: { ar: 'مصدر جديد على', en: 'New source on' },
    whatIsIt: { ar: 'وش هو؟', en: 'What is it?' },
    whatIsItPh: { ar: 'مثلاً: حنفية المطبخ الثانية', en: 'e.g. Second kitchen tap' },
    howManyLiters: { ar: 'كم لتر باليوم تقريباً؟', en: 'About how many liters a day?' },
    aboutPerMonth: { ar: 'بالشهر تقريباً', en: 'About per month' },
    addedByYou: { ar: 'أضفته أنت', en: 'Added by you' },
    errName: { ar: 'اكتب اسم المصدر', en: 'Type the source name' },
    errLiters: { ar: 'اكتب كم لتر باليوم تقريباً', en: 'Type about how many liters a day' },
    toastGroundClose: { ar: 'تم قفل محبس الحمام 1 · التسريب وقف وبنراقب S5', en: 'Bathroom 1 valve closed · leak stopped, watching S5' },
    toastGroundOpen: { ar: 'تم فتح محبس الحمام 1 · انتبه، التسريب بيرجع', en: 'Bathroom 1 valve opened · careful, the leak will return' },
    toastFirstClose: { ar: 'تم قفل خط حمام الماستر · بنراقب S8', en: 'Master bath line closed · watching S8' },
    toastFirstOpen: { ar: 'تم فتح خط حمام الماستر · التسريب الخفيف بيرجع', en: 'Master bath line opened · the minor leak will return' },
  },
  forecast: {
    title: { ar: 'التنبؤ المستقبلي', en: 'Future forecast' },
    subtitle: { ar: 'Future Prediction · يحذرك بدري', en: 'Future Prediction · warns you early' },
    compareTitle: { ar: 'مقارنة بين شهرين', en: 'Compare two months' },
    pickAnyTwo: { ar: 'اختار أي شهرين', en: 'Pick any two months' },
    firstMonth: { ar: 'الشهر الأول', en: 'First month' },
    secondMonth: { ar: 'الشهر الثاني', en: 'Second month' },
    pickDifferent: { ar: 'اختار شهرين مختلفين', en: 'Pick two different months' },
    sameAmount: { ar: 'نفس المبلغ', en: 'Same amount' },
    whyUp: { ar: 'ليش زادت؟', en: 'Why it went up' },
    whyDown: { ar: 'ليش نقصت؟', en: 'Why it went down' },
    inAed: { ar: 'بالدرهم', en: 'in AED' },
    allReasons: { ar: 'كل الأسباب', en: 'All reasons' },
    showLess: { ar: 'أقل', en: 'Show less' },
    h1: { ar: 'بكرة', en: 'Tomorrow' },
    h7: { ar: '7 أيام', en: '7 days' },
    h30: { ar: '30 يوم', en: '30 days' },
    weather1: { ar: 'طقس بكرة وتأثيره على استهلاكك', en: "Tomorrow's weather and your usage" },
    weather7: { ar: 'طقس 7 أيام وتأثيره على استهلاكك', en: '7-day weather and your usage' },
    weather30: { ar: 'طقس 30 يوم · متوسط كل أسبوع', en: '30-day weather · weekly average' },
    actualUsage: { ar: 'الاستهلاك الفعلي', en: 'Actual usage' },
    expectedUsage: { ar: 'المتوقع', en: 'Expected' },
    tapChart: { ar: 'اضغط على الرسم', en: 'Tap the chart' },
    today: { ar: 'اليوم', en: 'Today' },
    thirtyDaysAgo: { ar: 'قبل 30 يوم', en: '30 days ago' },
    actualTag: { ar: 'فعلي', en: 'Actual' },
    expectedTag: { ar: 'متوقع', en: 'Expected' },
    whyForecast: { ar: 'ليش التوقع جي؟', en: 'Why this forecast?' },
    pushesUpDown: { ar: '· وش اللي يرفعه أو ينزّله', en: '· what pushes it up or down' },
    normalBaseline: { ar: 'المعدل العادي', en: 'Normal baseline' },
    heat: { ar: 'الحرارة', en: 'Heat' },
    weekdayPattern: { ar: 'نمط الأيام', en: 'Weekday pattern' },
    overallTrend: { ar: 'الاتجاه العام', en: 'Overall trend' },
    theLeak: { ar: 'التسريب', en: 'The leak' },
    earlyWarnings: { ar: 'تحذيرات مبكرة', en: 'Early warnings' },
    howWeForecast: { ar: 'كيف نتوقع؟', en: 'How do we forecast?' },
    howWeForecastBody: {
      ar: 'النموذج يتعلم من آخر 60 يوم: كم يزيد استهلاكك مع كل درجة حرارة، ونمط أيام الأسبوع، والاتجاه العام. بعدين يطبقها على توقعات الطقس. البيانات والطقس محاكاة.',
      en: 'The model learns from the last 60 days: how much your usage rises with each degree, your weekday pattern, and the overall trend. Then it applies that to the weather forecast. Data and weather are simulated.',
    },
  },
  sensors: {
    title: { ar: 'حالة الحساسات', en: 'Sensor status' },
    subtitle: { ar: '15 حساس · 10 للماء و5 للكهرباء', en: '15 sensors · 10 water, 5 electricity' },
    working: { ar: 'تعمل', en: 'Working' },
    needAttention: { ar: 'تحتاج انتباه', en: 'Need attention' },
    offline: { ar: 'معطّل', en: 'Offline' },
    workingNormally: { ar: 'تعمل بشكل طبيعي', en: 'Working normally' },
    notResponding: { ar: 'لا يستجيب من يومين', en: 'Not responding for 2 days' },
    seeWhereIs: { ar: 'شوف مكانه', en: 'See where it is' },
    storeLink: { ar: 'متجر الحساسات · اطلب حساس جديد', en: 'Sensor store · order a new sensor' },
  },
  sensorDetail: {
    title: { ar: 'تفاصيل الحساس', en: 'Sensor details' },
    subtitle: { ar: 'بديل S6 · حساس الري', en: 'S6 replacement · irrigation sensor' },
    svgAria: { ar: 'رسم حساس تدفق الماء', en: 'Drawing of a water flow sensor' },
    fitsSpot: { ar: '✓ متوافق مع مكان S6', en: '✓ Fits the S6 spot' },
    name: { ar: 'حساس تدفق الماء الذكي', en: 'Smart water flow sensor' },
    desc: { ar: 'يكشف التسريب من الفرق بين حساسين', en: 'Finds leaks from the difference between two sensors' },
    installTitle: { ar: 'طريقة التركيب', en: 'Installation' },
    selfInstall: { ar: 'أركّبه بنفسي (فيديو 5 دقايق)', en: "I'll install it (5 min video)" },
    free: { ar: 'مجاناً', en: 'Free' },
    techInstall: { ar: 'تركيب من فني', en: 'Technician install' },
    cancelOrder: { ar: 'ألغِ الطلب', en: 'Cancel order' },
    cancelToast: { ar: 'تم إلغاء طلب الحساس', en: 'Sensor order cancelled' },
  },
  store: {
    title: { ar: 'حساساتي والمتجر', en: 'My sensors and store' },
    subtitle: { ar: '15 حساس · 1 معطّل', en: '15 sensors · 1 offline' },
    s6Offline: { ar: 'S6 · حساس الري معطّل', en: 'S6 · irrigation sensor offline' },
    noReadings: { ar: 'ما يرسل قراءات من يومين', en: 'No readings for 2 days' },
    restart: { ar: 'أعد التشغيل', en: 'Restart' },
    restartToast: { ar: 'جاري إعادة تشغيل S6… ما استجاب، ننصح بالبديل', en: 'Restarting S6… no response, we recommend a replacement' },
    seeAll15: { ar: 'شوف حالة كل الحساسات (15)', en: 'See all sensor statuses (15)' },
    storeTitle: { ar: 'متجر الحساسات', en: 'Sensor store' },
    approxPrices: { ar: 'أسعار تقريبية', en: 'Approx. prices' },
    details: { ar: 'التفاصيل', en: 'Details' },
  },
  alerts: {
    title: { ar: 'التنبيهات', en: 'Alerts' },
    newBadge: { ar: '3 جديدة', en: '3 new' },
    intro: {
      ar: 'نقارن الفاتورة والعداد والحساسات، وننبهك إذا الأرقام ما تتطابق.',
      en: "We compare the bill, the meter and the sensors, and alert you when the numbers don't match.",
    },
  },
  optimize: {
    title: { ar: 'تم تحسين الاستهلاك', en: 'Usage optimized' },
    monthlySaving: { ar: 'توفير شهري', en: 'Monthly saving' },
    lessCo2: { ar: 'CO₂ أقل', en: 'Less CO₂' },
    kg: { ar: 'كغ', en: 'kg' },
    undo: { ar: 'تراجع', en: 'Undo' },
    saveReceipt: { ar: 'حفظ في إيصال الأثر', en: 'Save to impact receipt' },
    toastAllOff: { ar: 'تم التراجع عن كل الإجراءات', en: 'All actions undone' },
    toastAllOn: { ar: 'تم تفعيل كل الإجراءات', en: 'All actions turned on' },
    footer: { ar: 'أرقام تجريبية · تتغير حسب فاتورتك وتعرفتك', en: 'Sample numbers · depend on your bill and tariff' },
  },
} as const;
