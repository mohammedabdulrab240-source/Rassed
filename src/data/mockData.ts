export type Lang = 'ar' | 'en';
export type BiText = { ar: string; en: string };

export const TARIFFS = {
  electricityAedPerKwh: 0.3,
  waterAedPerLiter: 0.01,
} as const;

export const VILLA_NAME: BiText = {
  ar: 'فيلا العائلة',
  en: 'Family Villa',
};

export const HERO_IMAGE_PATH = '/assets/aistudio/_______9bf2be10.png';

export const THIS_MONTH_SUMMARY = {
  electricityAed: 294,
  electricityKwh: 980,
  electricityExpectedAed: 560,
  electricityChangePct: 12,
  waterAed: 230,
  waterLiters: 23000,
  waterChangePct: 31,
  expectedMonthEndAed: 1010,
} as const;

export interface MonthlyBill {
  id: string;
  short: BiText;
  full: BiText;
  electricityAed: number;
  waterAed: number;
  totalAed: number;
  avgTemp: number;
  parts: {
    ac: number;
    kids: number;
    heater: number;
    appl: number;
    base: number;
    garden: number;
    leak: number;
  };
}

export const MONTHLY_BILLS: MonthlyBill[] = [
  {
    id: 'feb',
    short: { ar: 'فبر', en: 'Feb' },
    full: { ar: 'فبراير', en: 'February' },
    electricityAed: 240,
    waterAed: 240,
    totalAed: 480,
    avgTemp: 25,
    parts: { ac: 90, kids: 0, heater: 45, appl: 105, base: 200, garden: 40, leak: 0 },
  },
  {
    id: 'mar',
    short: { ar: 'مار', en: 'Mar' },
    full: { ar: 'مارس', en: 'March' },
    electricityAed: 285,
    waterAed: 250,
    totalAed: 535,
    avgTemp: 28,
    parts: { ac: 140, kids: 0, heater: 40, appl: 105, base: 200, garden: 50, leak: 0 },
  },
  {
    id: 'apr',
    short: { ar: 'أبر', en: 'Apr' },
    full: { ar: 'أبريل', en: 'April' },
    electricityAed: 360,
    waterAed: 270,
    totalAed: 630,
    avgTemp: 33,
    parts: { ac: 222, kids: 0, heater: 30, appl: 108, base: 205, garden: 65, leak: 0 },
  },
  {
    id: 'may',
    short: { ar: 'ماي', en: 'May' },
    full: { ar: 'مايو', en: 'May' },
    electricityAed: 426,
    waterAed: 295,
    totalAed: 721,
    avgTemp: 38,
    parts: { ac: 294, kids: 0, heater: 22, appl: 110, base: 210, garden: 85, leak: 0 },
  },
  {
    id: 'jun',
    short: { ar: 'يون', en: 'Jun' },
    full: { ar: 'يونيو', en: 'June' },
    electricityAed: 468,
    waterAed: 370,
    totalAed: 838,
    avgTemp: 41,
    parts: { ac: 335, kids: 0, heater: 18, appl: 115, base: 245, garden: 105, leak: 20 },
  },
  {
    id: 'jul',
    short: { ar: 'يول', en: 'Jul' },
    full: { ar: 'يوليو (متوقع)', en: 'July (est.)' },
    electricityAed: 525,
    waterAed: 485,
    totalAed: 1010,
    avgTemp: 44,
    parts: { ac: 373, kids: 19, heater: 15, appl: 118, base: 245, garden: 115, leak: 125 },
  },
];

export interface RoomDevice {
  id: string;
  name: BiText;
  kwh: number;
  note: BiText;
  highlight?: boolean;
}

export interface RoomUsage {
  id: 'majlis' | 'master' | 'kids' | 'kitchen' | 'laundry';
  name: BiText;
  flag?: BiText;
  flagged?: boolean;
  devices: RoomDevice[];
}

export const ROOMS_DATA: RoomUsage[] = [
  {
    id: 'majlis',
    name: { ar: 'المجلس', en: 'Majlis' },
    devices: [
      { id: 'majlis-ac', name: { ar: 'المكيف', en: 'AC' }, kwh: 240, note: { ar: '8 ساعات باليوم', en: '8 h/day' } },
      { id: 'majlis-lights', name: { ar: 'الإضاءة', en: 'Lights' }, kwh: 25, note: { ar: '6 ساعات', en: '6 hours' } },
      { id: 'majlis-tv', name: { ar: 'التلفزيون', en: 'TV' }, kwh: 15, note: { ar: '4 ساعات', en: '4 hours' } },
    ],
  },
  {
    id: 'master',
    name: { ar: 'غرفة النوم الرئيسية', en: 'Master bedroom' },
    devices: [
      { id: 'master-ac', name: { ar: 'المكيف', en: 'AC' }, kwh: 190, note: { ar: '9 ساعات باليوم', en: '9 h/day' } },
      { id: 'master-lights', name: { ar: 'الإضاءة', en: 'Lights' }, kwh: 12, note: { ar: '3 ساعات', en: '3 hours' } },
      {
        id: 'master-chargers',
        name: { ar: 'الشواحن والأجهزة', en: 'Chargers and devices' },
        kwh: 8,
        note: { ar: 'طول اليوم', en: 'All day' },
      },
    ],
  },
  {
    id: 'kids',
    name: { ar: 'غرفة الأطفال', en: "Kids' room" },
    flag: { ar: '↑35%', en: '↑35%' },
    flagged: true,
    devices: [
      {
        id: 'kids-ac',
        name: { ar: 'المكيف', en: 'AC' },
        kwh: 178,
        note: { ar: '14 ساعة باليوم · المعتاد 9', en: '14 h/day · usually 9' },
        highlight: true,
      },
      { id: 'kids-lights', name: { ar: 'الإضاءة', en: 'Lights' }, kwh: 10, note: { ar: '5 ساعات', en: '5 hours' } },
      {
        id: 'kids-screens',
        name: { ar: 'الشاشات والألعاب', en: 'Screens and games' },
        kwh: 12,
        note: { ar: '3 ساعات', en: '3 hours' },
      },
    ],
  },
  {
    id: 'kitchen',
    name: { ar: 'المطبخ', en: 'Kitchen' },
    devices: [
      { id: 'kitchen-fridge', name: { ar: 'الثلاجة', en: 'Fridge' }, kwh: 65, note: { ar: '24 ساعة', en: '24 hours' } },
      {
        id: 'kitchen-oven',
        name: { ar: 'الفرن والميكروويف', en: 'Oven and microwave' },
        kwh: 35,
        note: { ar: 'ساعة باليوم', en: '1 h/day' },
      },
      { id: 'kitchen-lights', name: { ar: 'الإضاءة', en: 'Lights' }, kwh: 13, note: { ar: '5 ساعات', en: '5 hours' } },
    ],
  },
  {
    id: 'laundry',
    name: { ar: 'الغسيل والسخان', en: 'Laundry and heater' },
    devices: [
      {
        id: 'laundry-heater',
        name: { ar: 'سخان الماء', en: 'Water heater' },
        kwh: 120,
        note: { ar: 'مجدول: الصبح والليل', en: 'Scheduled: morning and night' },
      },
      {
        id: 'laundry-washer',
        name: { ar: 'الغسالة والمجفف', en: 'Washer and dryer' },
        kwh: 57,
        note: { ar: '4 مرات بالأسبوع', en: '4 times a week' },
      },
    ],
  },
];

export const QUICK_DEVICE_CHIPS = [
  { id: 'window-ac', name: { ar: 'مكيف شباك', en: 'Window AC' }, watts: 1500, hours: 8 },
  { id: 'tv', name: { ar: 'تلفزيون', en: 'TV' }, watts: 120, hours: 4 },
  { id: 'coffee', name: { ar: 'سخان قهوة', en: 'Coffee maker' }, watts: 1000, hours: 1 },
  { id: 'led', name: { ar: 'لمبة LED', en: 'LED bulb' }, watts: 10, hours: 6 },
] as const;

export type FloorId = 'ground' | 'first';

export interface MapRoom {
  x: number;
  y: number;
  w: number;
  h: number;
  name: BiText;
  isGarden?: boolean;
}

export interface MapPipe {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WaterFixture {
  id: string;
  name: BiText;
  litersPerDay: number;
  note: BiText;
  kind?: 'normal' | 'leak' | 'minor';
}

export interface WaterSensorNode {
  id: string;
  x: number;
  y: number;
  name: BiText;
  location: BiText;
  readingLpm: number | null;
  offline?: boolean;
  isAggregator?: boolean;
  fixtures: WaterFixture[];
}

export interface FloorLeakInfo {
  severity: 'major' | 'minor';
  problemId: 1 | 2;
  segment: { x: number; y: number; w: number; h: number };
  marker: { x: number; y: number; size: number };
  badge: BiText;
  title: BiText;
  line: BiText;
  stats: {
    intoLabel: BiText;
    intoVal: string;
    reachesLabel: BiText;
    reachesVal: string;
    lostLabel: BiText;
    lostVal: string;
  };
}

export interface FloorMapData {
  id: FloorId;
  name: BiText;
  rooms: MapRoom[];
  pipes: MapPipe[];
  irrigationLine?: { x1: number; y1: number; x2: number; y2: number };
  sourceBadge: { x: number; y: number; label: BiText };
  leak: FloorLeakInfo;
  sensors: WaterSensorNode[];
}

export const WATER_FLOORS: Record<FloorId, FloorMapData> = {
  ground: {
    id: 'ground',
    name: { ar: 'الطابق الأرضي', en: 'Ground floor' },
    rooms: [
      { x: 12, y: 12, w: 150, h: 120, name: { ar: 'المطبخ', en: 'Kitchen' } },
      { x: 188, y: 12, w: 150, h: 120, name: { ar: 'الحمام 1', en: 'Bathroom 1' } },
      { x: 12, y: 144, w: 100, h: 80, name: { ar: 'الغسيل والسخان', en: 'Laundry and heater' } },
      { x: 124, y: 144, w: 214, h: 80, name: { ar: 'الصالة', en: 'Living room' } },
      { x: 12, y: 262, w: 326, h: 86, name: { ar: 'الحديقة', en: 'Garden' }, isGarden: true },
    ],
    pipes: [
      { x: 20, y: 238, w: 300, h: 4 },
      { x: 108, y: 60, w: 4, h: 180 },
      { x: 58, y: 180, w: 4, h: 60 },
      { x: 248, y: 60, w: 4, h: 180 },
      { x: 198, y: 240, w: 4, h: 80 },
    ],
    irrigationLine: { x1: 40, y1: 319, x2: 320, y2: 319 },
    sourceBadge: { x: 318, y: 226, label: { ar: 'عداد', en: 'Meter' } },
    leak: {
      severity: 'major',
      problemId: 1,
      segment: { x: 248, y: 84, w: 4, h: 94 },
      marker: { x: 250, y: 133, size: 30 },
      badge: { ar: 'تسريب', en: 'Leak' },
      title: { ar: 'تسريب في أنبوب الحمام 1', en: 'Leak in the bathroom 1 pipe' },
      line: {
        ar: 'بين S4 و S5 · ≈ 576 لتر/يوم · ~170 درهم/شهر',
        en: 'Between S4 and S5 · ≈ 576 L/day · ~170 AED/month',
      },
      stats: {
        intoLabel: { ar: 'يدخل S4', en: 'Into S4' },
        intoVal: '6.2',
        reachesLabel: { ar: 'يوصل S5', en: 'Reaches S5' },
        reachesVal: '5.8',
        lostLabel: { ar: 'الفاقد', en: 'Lost' },
        lostVal: '0.4',
      },
    },
    sensors: [
      {
        id: 'S1',
        x: 290,
        y: 240,
        name: { ar: 'حساس الخط الرئيسي', en: 'Main line sensor' },
        location: { ar: 'بعد العداد', en: 'After the meter' },
        readingLpm: 6.6,
        isAggregator: true,
        fixtures: [
          {
            id: 's1-f1',
            name: { ar: 'المطبخ', en: 'Kitchen' },
            litersPerDay: 218,
            note: { ar: 'S2 · المغسلة والصحون والفلتر', en: 'S2 · sink, dishwasher and filter' },
          },
          {
            id: 's1-f2',
            name: { ar: 'الحمام 1', en: 'Bathroom 1' },
            litersPerDay: 330,
            note: { ar: 'S4 و S5 · بدون التسريب', en: 'S4 and S5 · without the leak' },
          },
          { id: 's1-f3', name: { ar: 'الغسيل والسخان', en: 'Laundry and heater' }, litersPerDay: 290, note: { ar: 'S3', en: 'S3' } },
          {
            id: 's1-f4',
            name: { ar: 'الحديقة', en: 'Garden' },
            litersPerDay: 320,
            note: { ar: 'S6 · آخر قراءة', en: 'S6 · last reading' },
          },
          { id: 's1-f5', name: { ar: 'الطابق الأول', en: 'First floor' }, litersPerDay: 610, note: { ar: 'S7', en: 'S7' } },
          {
            id: 's1-f6',
            name: { ar: 'التسريب', en: 'The leak' },
            litersPerDay: 576,
            note: { ar: 'بين S4 و S5', en: 'Between S4 and S5' },
            kind: 'leak',
          },
        ],
      },
      {
        id: 'S2',
        x: 110,
        y: 100,
        name: { ar: 'حساس المطبخ', en: 'Kitchen sensor' },
        location: { ar: 'تحت المغسلة', en: 'Under the sink' },
        readingLpm: 0.0,
        fixtures: [
          {
            id: 's2-f1',
            name: { ar: 'المغسلة الرئيسية', en: 'Main sink' },
            litersPerDay: 160,
            note: { ar: 'تقريباً 25 مرة باليوم', en: 'About 25 times a day' },
          },
          {
            id: 's2-f2',
            name: { ar: 'غسالة الصحون', en: 'Dishwasher' },
            litersPerDay: 40,
            note: { ar: 'دورة وحدة باليوم', en: 'One cycle a day' },
          },
          {
            id: 's2-f3',
            name: { ar: 'فلتر ماء الشرب', en: 'Drinking water filter' },
            litersPerDay: 18,
            note: { ar: 'للشرب والطبخ', en: 'For drinking and cooking' },
          },
        ],
      },
      {
        id: 'S3',
        x: 60,
        y: 196,
        name: { ar: 'حساس سخان الماء', en: 'Water heater sensor' },
        location: { ar: 'غرفة الغسيل', en: 'Laundry room' },
        readingLpm: 0.4,
        fixtures: [
          {
            id: 's3-f1',
            name: { ar: 'سخان الماء', en: 'Water heater' },
            litersPerDay: 220,
            note: { ar: 'الماي الحار للحمامات والمطبخ', en: 'Hot water for bathrooms and kitchen' },
          },
          {
            id: 's3-f2',
            name: { ar: 'الغسالة', en: 'Washing machine' },
            litersPerDay: 70,
            note: { ar: '4 مرات بالأسبوع', en: '4 times a week' },
          },
        ],
      },
      {
        id: 'S4',
        x: 250,
        y: 196,
        name: { ar: 'حساس الحمام 1 – أسفل', en: 'Bathroom 1 sensor – low' },
        location: { ar: 'بداية خط الحمام', en: 'Start of bathroom line' },
        readingLpm: 6.2,
        fixtures: [
          {
            id: 's4-f1',
            name: { ar: 'السيفون', en: 'Toilet flush' },
            litersPerDay: 90,
            note: { ar: 'تقريباً 15 مرة باليوم', en: 'About 15 times a day' },
          },
          {
            id: 's4-f2',
            name: { ar: 'المغسلة', en: 'Sink' },
            litersPerDay: 40,
            note: { ar: 'غسيل اليدين والوضوء', en: 'Hand washing and wudu' },
          },
          {
            id: 's4-f3',
            name: { ar: 'التسريب', en: 'The leak' },
            litersPerDay: 576,
            note: { ar: 'وصلة تالفة خلف الجدار', en: 'Damaged joint behind the wall' },
            kind: 'leak',
          },
        ],
      },
      {
        id: 'S5',
        x: 250,
        y: 66,
        name: { ar: 'حساس الحمام 1 – أعلى', en: 'Bathroom 1 sensor – high' },
        location: { ar: 'قرب الدش', en: 'Near the shower' },
        readingLpm: 5.8,
        fixtures: [
          {
            id: 's5-f1',
            name: { ar: 'الدش', en: 'Shower' },
            litersPerDay: 180,
            note: { ar: '4 أشخاص · 7 دقايق للشخص', en: '4 people · 7 min each' },
          },
          { id: 's5-f2', name: { ar: 'الشطاف', en: 'Bidet spray' }, litersPerDay: 20, note: { ar: 'طول اليوم', en: 'All day' } },
        ],
      },
      {
        id: 'S6',
        x: 200,
        y: 300,
        name: { ar: 'حساس الري', en: 'Irrigation sensor' },
        location: { ar: 'خط الحديقة', en: 'Garden line' },
        readingLpm: null,
        offline: true,
        fixtures: [
          {
            id: 's6-f1',
            name: { ar: 'رشاشات الحديقة', en: 'Garden sprinklers' },
            litersPerDay: 300,
            note: { ar: 'آخر قراءة قبل يومين', en: 'Last reading 2 days ago' },
          },
          {
            id: 's6-f2',
            name: { ar: 'حنفية الحوش', en: 'Yard tap' },
            litersPerDay: 20,
            note: { ar: 'غسيل السيارة والحوش', en: 'Car and yard washing' },
          },
        ],
      },
    ],
  },
  first: {
    id: 'first',
    name: { ar: 'الطابق الأول', en: 'First floor' },
    rooms: [
      { x: 12, y: 12, w: 190, h: 128, name: { ar: 'غرفة النوم الرئيسية', en: 'Master bedroom' } },
      { x: 214, y: 12, w: 124, h: 128, name: { ar: 'حمام الماستر', en: 'Master bath' } },
      { x: 12, y: 156, w: 150, h: 110, name: { ar: 'غرفة الأطفال', en: "Kids' room" } },
      { x: 174, y: 156, w: 164, h: 110, name: { ar: 'حمام 3', en: 'Bath 3' } },
      { x: 12, y: 278, w: 326, h: 70, name: { ar: 'الممر', en: 'Hallway' } },
    ],
    pipes: [
      { x: 20, y: 146, w: 300, h: 4 },
      { x: 274, y: 40, w: 4, h: 108 },
      { x: 254, y: 148, w: 4, h: 92 },
      { x: 60, y: 148, w: 4, h: 40 },
    ],
    sourceBadge: { x: 314, y: 134, label: { ar: 'صاعد', en: 'Riser' } },
    leak: {
      severity: 'minor',
      problemId: 2,
      segment: { x: 274, y: 64, w: 4, h: 52 },
      marker: { x: 276, y: 90, size: 24 },
      badge: { ar: 'تسريب خفيف', en: 'Minor leak' },
      title: { ar: 'تسريب خفيف في حمام الماستر', en: 'Minor leak in the master bath' },
      line: {
        ar: 'بين S9 و S8 · ≈ 144 لتر/يوم · ~43 درهم/شهر',
        en: 'Between S9 and S8 · ≈ 144 L/day · ~43 AED/month',
      },
      stats: {
        intoLabel: { ar: 'يدخل S9', en: 'Into S9' },
        intoVal: '1.3',
        reachesLabel: { ar: 'يوصل S8', en: 'Reaches S8' },
        reachesVal: '1.2',
        lostLabel: { ar: 'الفاقد', en: 'Lost' },
        lostVal: '0.1',
      },
    },
    sensors: [
      {
        id: 'S7',
        x: 296,
        y: 148,
        name: { ar: 'حساس خط الطابق الأول', en: 'First floor line sensor' },
        location: { ar: 'بعد الصاعد', en: 'After the riser' },
        readingLpm: 1.3,
        isAggregator: true,
        fixtures: [
          { id: 's7-f1', name: { ar: 'حمام الماستر', en: 'Master bath' }, litersPerDay: 380, note: { ar: 'S8 و S9', en: 'S8 and S9' } },
          { id: 's7-f2', name: { ar: 'حمام 3', en: 'Bath 3' }, litersPerDay: 230, note: { ar: 'S10', en: 'S10' } },
          {
            id: 's7-f3',
            name: { ar: 'التسريب الخفيف', en: 'Minor leak' },
            litersPerDay: 144,
            note: { ar: 'حمام الماستر', en: 'Master bath' },
            kind: 'minor',
          },
        ],
      },
      {
        id: 'S8',
        x: 276,
        y: 50,
        name: { ar: 'حساس حمام الماستر – أعلى', en: 'Master bath sensor – high' },
        location: { ar: 'خلف المغسلة', en: 'Behind the sink' },
        readingLpm: 1.2,
        fixtures: [
          {
            id: 's8-f1',
            name: { ar: 'المغسلة المزدوجة', en: 'Double sink' },
            litersPerDay: 60,
            note: { ar: 'الصبح والليل', en: 'Morning and night' },
          },
          { id: 's8-f2', name: { ar: 'الدش', en: 'Shower' }, litersPerDay: 150, note: { ar: 'شخصين', en: '2 people' } },
        ],
      },
      {
        id: 'S9',
        x: 276,
        y: 126,
        name: { ar: 'حساس حمام الماستر – أسفل', en: 'Master bath sensor – low' },
        location: { ar: 'بداية الخط', en: 'Start of the line' },
        readingLpm: 1.3,
        fixtures: [
          {
            id: 's9-f1',
            name: { ar: 'السيفون', en: 'Toilet flush' },
            litersPerDay: 70,
            note: { ar: 'تقريباً 12 مرة باليوم', en: 'About 12 times a day' },
          },
          { id: 's9-f2', name: { ar: 'البانيو', en: 'Bathtub' }, litersPerDay: 50, note: { ar: 'مرتين بالأسبوع', en: 'Twice a week' } },
          {
            id: 's9-f3',
            name: { ar: 'التسريب الخفيف', en: 'Minor leak' },
            litersPerDay: 144,
            note: { ar: 'بين S9 و S8', en: 'Between S9 and S8' },
            kind: 'minor',
          },
        ],
      },
      {
        id: 'S10',
        x: 256,
        y: 228,
        name: { ar: 'حساس حمام 3', en: 'Bath 3 sensor' },
        location: { ar: 'تحت المغسلة', en: 'Under the sink' },
        readingLpm: 0.0,
        fixtures: [
          { id: 's10-f1', name: { ar: 'المغسلة', en: 'Sink' }, litersPerDay: 30, note: { ar: 'غسيل اليدين', en: 'Hand washing' } },
          { id: 's10-f2', name: { ar: 'الدش', en: 'Shower' }, litersPerDay: 120, note: { ar: 'الأطفال', en: 'The kids' } },
          {
            id: 's10-f3',
            name: { ar: 'السيفون', en: 'Toilet flush' },
            litersPerDay: 60,
            note: { ar: 'تقريباً 10 مرات باليوم', en: 'About 10 times a day' },
          },
        ],
      },
    ],
  },
};

export const QUICK_WATER_CHIPS = [
  { id: 'tap', name: { ar: 'حنفية', en: 'Tap' }, litersPerDay: 30 },
  { id: 'dishwasher', name: { ar: 'غسالة صحون', en: 'Dishwasher' }, litersPerDay: 40 },
  { id: 'filter', name: { ar: 'فلتر ماء', en: 'Water filter' }, litersPerDay: 15 },
  { id: 'shower', name: { ar: 'دش إضافي', en: 'Extra shower' }, litersPerDay: 120 },
] as const;

export interface AdvisorOption {
  id: string;
  kind: 'action' | 'steps';
  recommended?: boolean;
  title: BiText;
  cost: BiText;
  effect: BiText;
  risk: BiText;
  riskLevel: 'low' | 'medium' | 'high';
  cta: BiText;
  doneToast?: BiText;
  undoLabel?: BiText;
  undoToast?: BiText;
  steps?: BiText[];
  stepsFinishLabel?: BiText;
  stepsFinishToast?: BiText;
  sharedStateKey?: 'valveClosed.g' | 'acSet24' | 'techBooked';
}

export interface AdvisorProblem {
  id: 1 | 2 | 3;
  chipLabel: BiText;
  dotColor: 'red' | 'orange' | 'amber';
  badge: BiText;
  badgeTone: 'danger' | 'warning' | 'amber';
  title: BiText;
  where: BiText;
  analysis: BiText;
  placeLabel: BiText;
  targetScreen: 'water' | 'energy';
  targetFloor?: FloorId;
  options: AdvisorOption[];
}

export const ADVISOR_PROBLEMS: AdvisorProblem[] = [
  {
    id: 1,
    chipLabel: { ar: 'الحمام 1', en: 'Bathroom 1' },
    dotColor: 'red',
    badge: { ar: 'تسريب', en: 'Leak' },
    badgeTone: 'danger',
    title: { ar: 'تسريب في أنبوب الحمام 1', en: 'Leak in the bathroom 1 pipe' },
    where: {
      ar: 'الطابق الأرضي · بين S4 و S5 · ≈ 576 لتر/يوم',
      en: 'Ground floor · between S4 and S5 · ≈ 576 L/day',
    },
    analysis: {
      ar: 'الفرق بين الحساسين ثابت 0.4 ل/د حتى والحنفيات مسكّرة. السبب الأرجح وصلة تالفة خلف الجدار.',
      en: 'The gap between the two sensors stays at 0.4 L/min even with all taps closed. Most likely a damaged joint behind the wall.',
    },
    placeLabel: { ar: 'شوف المكان', en: 'See where' },
    targetScreen: 'water',
    targetFloor: 'ground',
    options: [
      {
        id: 'p1-o1',
        kind: 'action',
        recommended: true,
        title: { ar: 'اقفل خط الحمام واطلب سبّاك اليوم', en: 'Shut the bathroom line and get a plumber today' },
        cost: { ar: '150–250 درهم', en: '150–250 AED' },
        effect: { ar: 'يوقف 100%', en: 'Stops 100%' },
        risk: { ar: 'منخفض', en: 'Low' },
        riskLevel: 'low',
        cta: { ar: 'اقفل الخط واحجز سبّاك', en: 'Shut the line and book a plumber' },
        doneToast: {
          ar: 'تم قفل خط الحمام 1 وحجز سبّاك · يوصلك اليوم 4:00 العصر',
          en: 'Bathroom 1 line shut and plumber booked · arriving today at 4:00 PM',
        },
        undoLabel: { ar: 'افتح خط الحمام 1', en: 'Reopen bathroom 1 line' },
        undoToast: {
          ar: 'تم فتح خط الحمام 1 · السبّاك لسا محجوز',
          en: 'Bathroom 1 line reopened · the plumber is still booked',
        },
        sharedStateKey: 'valveClosed.g',
      },
      {
        id: 'p1-o2',
        kind: 'steps',
        title: { ar: 'إصلاح مؤقت بشريط عزل', en: 'Temporary fix with sealing tape' },
        cost: { ar: '~20 درهم', en: '~20 AED' },
        effect: { ar: 'يقلل ~70%', en: 'Cuts ~70%' },
        risk: { ar: 'متوسط', en: 'Medium' },
        riskLevel: 'medium',
        cta: { ar: 'اعرض خطوات الإصلاح المؤقت', en: 'Show the temporary fix steps' },
        steps: [
          { ar: 'سكّر محبس الحمام 1 (تحت المغسلة)', en: 'Close the bathroom 1 valve (under the sink)' },
          { ar: 'نشّف الأنبوب مكان التسريب بقطعة قماش', en: 'Dry the pipe at the leak with a cloth' },
          { ar: 'لف شريط العزل 5 لفات مشدودة فوق التسريب', en: 'Wrap the tape tightly 5 times over the leak' },
          { ar: 'افتح المحبس وراقب الفرق بين S4 و S5 ساعة', en: 'Open the valve and watch the S4–S5 gap for an hour' },
        ],
        stepsFinishLabel: { ar: 'خلصت الإصلاح', en: 'I finished the fix' },
        stepsFinishToast: {
          ar: 'تم! بنراقب S4 و S5 ونخبرك إذا التسريب وقف',
          en: "Done! We'll watch S4 and S5 and tell you if the leak stops",
        },
      },
      {
        id: 'p1-o3',
        kind: 'action',
        title: { ar: 'أجّل الإصلاح', en: 'Delay the fix' },
        cost: { ar: '0 الحين', en: '0 now' },
        effect: { ar: '−170 درهم/شهر', en: '−170 AED/month' },
        risk: { ar: 'عالي', en: 'High' },
        riskLevel: 'high',
        cta: { ar: 'ذكّرني بعد أسبوع', en: 'Remind me in a week' },
        doneToast: {
          ar: 'تم · بنذكّرك بعد أسبوع. التأجيل يكلفك ~40 درهم بالأسبوع',
          en: "Done · we'll remind you in a week. Waiting costs ~40 AED a week",
        },
        undoLabel: { ar: 'ألغِ التذكير', en: 'Cancel reminder' },
        undoToast: { ar: 'تم إلغاء التذكير', en: 'Reminder cancelled' },
      },
    ],
  },
  {
    id: 2,
    chipLabel: { ar: 'حمام الماستر', en: 'Master bath' },
    dotColor: 'orange',
    badge: { ar: 'تسريب خفيف', en: 'Minor leak' },
    badgeTone: 'warning',
    title: { ar: 'تسريب خفيف في حمام الماستر', en: 'Minor leak in the master bath' },
    where: {
      ar: 'الطابق الأول · بين S9 و S8 · ≈ 144 لتر/يوم',
      en: 'First floor · between S9 and S8 · ≈ 144 L/day',
    },
    analysis: {
      ar: 'فرق صغير 0.1 ل/د يصير حتى بالليل. غالباً وصلة المغسلة مرخية أو جلدة السيفون تسرّب نقط.',
      en: 'A small 0.1 L/min gap, even at night. Usually a loose sink joint or a dripping flush seal.',
    },
    placeLabel: { ar: 'شوف المكان', en: 'See where' },
    targetScreen: 'water',
    targetFloor: 'first',
    options: [
      {
        id: 'p2-o1',
        kind: 'steps',
        recommended: true,
        title: { ar: 'شد الوصلة أو غيّر جلدة السيفون بنفسك', en: 'Tighten the joint or replace the flush seal yourself' },
        cost: { ar: '~15 درهم', en: '~15 AED' },
        effect: { ar: 'يوقف ~90%', en: 'Stops ~90%' },
        risk: { ar: 'منخفض', en: 'Low' },
        riskLevel: 'low',
        cta: { ar: 'اعرض خطوات الإصلاح', en: 'Show the fix steps' },
        steps: [
          { ar: 'سكّر محبس المغسلة تحت الحوض', en: 'Close the sink valve under the basin' },
          { ar: 'شد صامولة الوصلة ربع لفة بالمفتاح', en: 'Tighten the joint nut a quarter turn with a wrench' },
          { ar: 'إذا التسريب من السيفون، غيّر الجلدة (~15 درهم)', en: 'If the leak is from the flush, replace the seal (~15 AED)' },
          { ar: 'افتح الماي وراقب الحساس S8 ربع ساعة', en: 'Turn the water on and watch sensor S8 for 15 min' },
        ],
        stepsFinishLabel: { ar: 'خلصت الإصلاح', en: 'I finished the fix' },
        stepsFinishToast: {
          ar: 'تم! بنراقب S9 و S8 ونخبرك إذا التسريب وقف',
          en: "Done! We'll watch S9 and S8 and tell you if the leak stops",
        },
      },
      {
        id: 'p2-o2',
        kind: 'action',
        title: { ar: 'اطلب سبّاك', en: 'Call a plumber' },
        cost: { ar: '100–150 درهم', en: '100–150 AED' },
        effect: { ar: 'يوقف 100%', en: 'Stops 100%' },
        risk: { ar: 'منخفض', en: 'Low' },
        riskLevel: 'low',
        cta: { ar: 'احجز سبّاك', en: 'Book a plumber' },
        doneToast: {
          ar: 'تم حجز سبّاك لحمام الماستر · بكرة 10:00 الصبح',
          en: 'Plumber booked for the master bath · tomorrow 10:00 AM',
        },
        undoLabel: { ar: 'ألغِ حجز السبّاك', en: 'Cancel the plumber' },
        undoToast: { ar: 'تم إلغاء حجز السبّاك', en: 'Plumber booking cancelled' },
      },
      {
        id: 'p2-o3',
        kind: 'action',
        title: { ar: 'أجّل الإصلاح', en: 'Delay the fix' },
        cost: { ar: '0 الحين', en: '0 now' },
        effect: { ar: '−43 درهم/شهر', en: '−43 AED/month' },
        risk: { ar: 'متوسط', en: 'Medium' },
        riskLevel: 'medium',
        cta: { ar: 'ذكّرني بعد أسبوع', en: 'Remind me in a week' },
        doneToast: { ar: 'تم · بنذكّرك بعد أسبوع', en: "Done · we'll remind you in a week" },
        undoLabel: { ar: 'ألغِ التذكير', en: 'Cancel reminder' },
        undoToast: { ar: 'تم إلغاء التذكير', en: 'Reminder cancelled' },
      },
    ],
  },
  {
    id: 3,
    chipLabel: { ar: 'مكيف الأطفال', en: "Kids' AC" },
    dotColor: 'amber',
    badge: { ar: 'استهلاك عالي', en: 'High usage' },
    badgeTone: 'amber',
    title: { ar: 'مكيف غرفة الأطفال زايد 35%', en: "Kids' room AC is up 35%" },
    where: {
      ar: 'الطابق الأول · حساس الدائرة E4 · 14 ساعة باليوم بدل 9',
      en: 'First floor · circuit sensor E4 · 14 h/day instead of 9',
    },
    analysis: {
      ar: 'الغرفة تاخذ وقت أطول عشان تبرد. السبب الأرجح الفلتر وسخ أو هوا حار داخل من الشباك.',
      en: 'The room takes longer to cool. Most likely a dirty filter or hot air from the window.',
    },
    placeLabel: { ar: 'شوف الغرفة', en: 'See the room' },
    targetScreen: 'energy',
    options: [
      {
        id: 'p3-o1',
        kind: 'steps',
        recommended: true,
        title: { ar: 'نظّف الفلتر بنفسك واضبطه على 24°', en: 'Clean the filter yourself and set it to 24°' },
        cost: { ar: 'مجاناً', en: 'Free' },
        effect: { ar: '−18 درهم/شهر', en: '−18 AED/month' },
        risk: { ar: 'منخفض', en: 'Low' },
        riskLevel: 'low',
        cta: { ar: 'اعرض خطوات تنظيف الفلتر', en: 'Show filter cleaning steps' },
        steps: [
          { ar: 'طفّ المكيف من الريموت', en: 'Switch the AC off with the remote' },
          { ar: 'طلّع الفلتر واغسله بماي وصابون', en: 'Take out the filter and wash it with soap and water' },
          { ar: 'نشّفه 30 دقيقة ورجّعه مكانه', en: 'Let it dry 30 min and put it back' },
          { ar: 'شغّل المكيف واضبطه على 24°', en: 'Turn the AC on and set it to 24°' },
        ],
        stepsFinishLabel: { ar: 'اضبط المكيف على 24°', en: 'Set the AC to 24°' },
        stepsFinishToast: {
          ar: 'تم ضبط مكيف غرفة الأطفال على 24° · توفير ~18 درهم/شهر',
          en: "Kids' room AC set to 24° · saves ~18 AED/month",
        },
        sharedStateKey: 'acSet24',
      },
      {
        id: 'p3-o2',
        kind: 'action',
        title: { ar: 'فني تكييف (تنظيف كامل)', en: 'AC technician (full clean)' },
        cost: { ar: '~80 درهم', en: '~80 AED' },
        effect: { ar: '−21 درهم/شهر', en: '−21 AED/month' },
        risk: { ar: 'منخفض', en: 'Low' },
        riskLevel: 'low',
        cta: { ar: 'احجز فني تكييف', en: 'Book an AC technician' },
        doneToast: {
          ar: 'تم حجز فني تكييف · بيتواصل معك خلال ساعة',
          en: 'AC technician booked · they will call within an hour',
        },
        undoLabel: { ar: 'ألغِ حجز الفني', en: 'Cancel the technician' },
        undoToast: { ar: 'تم إلغاء حجز فني التكييف', en: 'AC technician booking cancelled' },
        sharedStateKey: 'techBooked',
      },
      {
        id: 'p3-o3',
        kind: 'action',
        title: { ar: 'خلّه مثل ما هو', en: 'Leave it as it is' },
        cost: { ar: '0 الحين', en: '0 now' },
        effect: { ar: '+18 درهم/شهر', en: '+18 AED/month' },
        risk: { ar: 'متوسط', en: 'Medium' },
        riskLevel: 'medium',
        cta: { ar: 'ذكّرني بعد أسبوع', en: 'Remind me in a week' },
        doneToast: { ar: 'تم · بنذكّرك بعد أسبوع', en: "Done · we'll remind you in a week" },
        undoLabel: { ar: 'ألغِ التذكير', en: 'Cancel reminder' },
        undoToast: { ar: 'تم إلغاء التذكير', en: 'Reminder cancelled' },
      },
    ],
  },
];

export const WORKING_SENSORS_CHIPS: { id: string; label: BiText }[] = [
  { id: 'S1', label: { ar: 'الخط الرئيسي', en: 'Main line' } },
  { id: 'S2', label: { ar: 'المطبخ', en: 'Kitchen' } },
  { id: 'S3', label: { ar: 'سخان الماء', en: 'Water heater' } },
  { id: 'S7', label: { ar: 'خط الطابق الأول', en: 'First floor line' } },
  { id: 'S10', label: { ar: 'حمام 3', en: 'Bath 3' } },
  { id: 'E1', label: { ar: 'لوحة الكهرباء', en: 'Electrical panel' } },
  { id: 'E2', label: { ar: 'دائرة المجلس', en: 'Majlis circuit' } },
  { id: 'E3', label: { ar: 'دائرة غرفة النوم', en: 'Bedroom circuit' } },
  { id: 'E5', label: { ar: 'دائرة المطبخ', en: 'Kitchen circuit' } },
];

export const SENSOR_DETAIL_SPECS: { label: BiText; value: BiText }[] = [
  { label: { ar: 'يقيس', en: 'Measures' }, value: { ar: 'تدفق الماء باللتر/دقيقة', en: 'Water flow in L/min' } },
  { label: { ar: 'نطاق القياس', en: 'Range' }, value: { ar: '1 – 30 لتر/دقيقة', en: '1 – 30 L/min' } },
  { label: { ar: 'الاتصال', en: 'Connection' }, value: { ar: 'Wi‑Fi 2.4GHz', en: 'Wi‑Fi 2.4GHz' } },
  { label: { ar: 'الطاقة', en: 'Power' }, value: { ar: 'بطارية · حوالي سنة', en: 'Battery · about a year' } },
  { label: { ar: 'الحماية', en: 'Protection' }, value: { ar: 'مقاوم للماء والغبار', en: 'Water and dust resistant' } },
  { label: { ar: 'التركيب', en: 'Install' }, value: { ar: 'أنبوب ½ بوصة · 10 دقايق', en: '½ inch pipe · 10 min' } },
  { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'سنة واحدة', en: '1 year' } },
];

export interface StoreProduct {
  id: string;
  name: BiText;
  description: BiText;
  priceAed: number;
  badge?: BiText;
  tone: 'blue' | 'amber' | 'teal';
  icon: 'flow' | 'drop' | 'bolt' | 'valve';
}

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'flow-sensor',
    name: { ar: 'حساس تدفق الماء', en: 'Water flow sensor' },
    description: { ar: 'يركب على الأنبوب ويقيس اللتر', en: 'Fits on the pipe and measures liters' },
    priceAed: 120,
    badge: { ar: 'الأكثر طلباً', en: 'Most popular' },
    tone: 'blue',
    icon: 'flow',
  },
  {
    id: 'floor-leak',
    name: { ar: 'حساس تسريب أرضي', en: 'Floor leak sensor' },
    description: { ar: 'تحت المغسلة والسخان', en: 'Under the sink and heater' },
    priceAed: 60,
    tone: 'blue',
    icon: 'drop',
  },
  {
    id: 'power-clamp',
    name: { ar: 'مشبك الكهرباء', en: 'Power clamp' },
    description: { ar: 'على اللوحة بدون تمديدات', en: 'On the panel, no rewiring' },
    priceAed: 90,
    tone: 'amber',
    icon: 'bolt',
  },
  {
    id: 'smart-valve',
    name: { ar: 'صمام إغلاق ذكي', en: 'Smart shut-off valve' },
    description: { ar: 'يقفل الماي عند الكسر', en: 'Shuts the water if a pipe bursts' },
    priceAed: 180,
    tone: 'teal',
    icon: 'valve',
  },
];

export interface OptimizeAction {
  id: string;
  title: BiText;
  kind: 'kwh' | 'liters';
  saving: number;
}

export const OPTIMIZE_ACTIONS: OptimizeAction[] = [
  { id: 'ac24', title: { ar: 'المكيف على 24°', en: 'AC at 24°' }, kind: 'kwh', saving: 180 },
  { id: 'empty-ac', title: { ar: 'إطفاء المكيف في الغرف الفاضية', en: 'AC off in empty rooms' }, kind: 'kwh', saving: 70 },
  { id: 'heater-sched', title: { ar: 'جدولة سخان الماء', en: 'Schedule the water heater' }, kind: 'kwh', saving: 45 },
  { id: 'idle-off', title: { ar: 'إطفاء الأجهزة الخاملة', en: 'Switch off idle devices' }, kind: 'kwh', saving: 15 },
  { id: 'dawn-irrigation', title: { ar: 'الري وقت الفجر بدل الظهر', en: 'Water the garden at dawn, not noon' }, kind: 'liters', saving: 3800 },
  { id: 'leak-valve', title: { ar: 'تفعيل صمام التسريب', en: 'Turn on the leak valve' }, kind: 'liters', saving: 1400 },
];

export const NIGHT_FLOW_LPM = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
