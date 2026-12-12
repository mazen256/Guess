import { Animal, TraitCategory, TraitOption, TraitQuestion, TraitValue } from '../types/game';

export const ANIMALS: Animal[] = [
  // Row 1
  {
    id: 'orca',
    name: { en: 'Orca', ar: 'أوركا' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'black_white',
      home: ['water'],
      legs: '0',
      bodyCovering: 'smooth_skin',
      features: ['sharp_teeth', 'tail'],
      pattern: 'spotted',
    },
  },
  {
    id: 'camel',
    name: { en: 'Camel', ar: 'جمل' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'brown',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'lobster',
    name: { en: 'Lobster', ar: 'استاكوزا' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'red',
      home: ['water'],
      legs: '6_plus',
      bodyCovering: 'shell',
      features: ['claws', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'deer',
    name: { en: 'Deer', ar: 'غزال' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'brown',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['horns_antlers', 'tail'],
      pattern: 'spotted',
    },
  },
  {
    id: 'clownfish',
    name: { en: 'Clownfish', ar: 'سمكة المهرج' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'orange',
      home: ['water'],
      legs: '0',
      bodyCovering: 'scales',
      features: ['tail'],
      pattern: 'striped',
    },
  },

  // Row 2
  {
    id: 'scarlet_ibis',
    name: { en: 'Scarlet Ibis', ar: 'أبو منجل' },
    bgTheme: 'sky',
    traits: {
      mainColor: 'red',
      home: ['sky', 'land'],
      legs: '2',
      bodyCovering: 'feathers',
      features: ['wings', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'rhino',
    name: { en: 'Rhino', ar: 'وحيد القرن' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'gray',
      home: ['land'],
      legs: '4',
      bodyCovering: 'smooth_skin',
      features: ['horns_antlers', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'snake',
    name: { en: 'Snake', ar: 'ثعبان' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'green',
      home: ['land'],
      legs: '0',
      bodyCovering: 'scales',
      features: ['sharp_teeth', 'tail'],
      pattern: 'striped',
    },
  },
  {
    id: 'pigeon',
    name: { en: 'Pigeon', ar: 'حمامة' },
    bgTheme: 'sky',
    traits: {
      mainColor: 'gray',
      home: ['sky'],
      legs: '2',
      bodyCovering: 'feathers',
      features: ['wings', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'snail',
    name: { en: 'Snail', ar: 'حلزون' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'brown',
      home: ['land'],
      legs: '0',
      bodyCovering: 'shell',
      features: [],
      pattern: 'solid',
    },
  },

  // Row 3
  {
    id: 'goldfish',
    name: { en: 'Goldfish', ar: 'سمكة ذهبية' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'orange',
      home: ['water'],
      legs: '0',
      bodyCovering: 'scales',
      features: ['tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'walrus',
    name: { en: 'Walrus', ar: 'فظ البحر' },
    bgTheme: 'river',
    traits: {
      mainColor: 'brown',
      home: ['water', 'land'],
      legs: '0',
      bodyCovering: 'smooth_skin',
      features: ['sharp_teeth', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'giraffe',
    name: { en: 'Giraffe', ar: 'زرافة' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'yellow',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['horns_antlers', 'tail'],
      pattern: 'spotted',
    },
  },
  {
    id: 'panda',
    name: { en: 'Panda', ar: 'باندا' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'black_white',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['claws', 'tail'],
      pattern: 'spotted',
    },
  },
  {
    id: 'tortoise',
    name: { en: 'Tortoise', ar: 'سلحفاة' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'green',
      home: ['land'],
      legs: '4',
      bodyCovering: 'shell',
      features: ['claws', 'tail'],
      pattern: 'spotted',
    },
  },

  // Row 4
  {
    id: 'frog',
    name: { en: 'Frog', ar: 'ضفدع' },
    bgTheme: 'river',
    traits: {
      mainColor: 'green',
      home: ['land', 'water'],
      legs: '4',
      bodyCovering: 'smooth_skin',
      features: [],
      pattern: 'spotted',
    },
  },
  {
    id: 'cow',
    name: { en: 'Cow', ar: 'بقرة' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'black_white',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['horns_antlers', 'tail'],
      pattern: 'spotted',
    },
  },
  {
    id: 'shark',
    name: { en: 'Shark', ar: 'قرش' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'gray',
      home: ['water'],
      legs: '0',
      bodyCovering: 'smooth_skin',
      features: ['sharp_teeth', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'parrot',
    name: { en: 'Parrot', ar: 'ببغاء' },
    bgTheme: 'sky',
    traits: {
      mainColor: 'yellow',
      home: ['sky'],
      legs: '2',
      bodyCovering: 'feathers',
      features: ['wings', 'claws', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'crab',
    name: { en: 'Crab', ar: 'سلطعون' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'red',
      home: ['water', 'land'],
      legs: '6_plus',
      bodyCovering: 'shell',
      features: ['claws'],
      pattern: 'solid',
    },
  },

  // Row 5
  {
    id: 'tiger',
    name: { en: 'Tiger', ar: 'نمر' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'orange',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['sharp_teeth', 'claws', 'tail'],
      pattern: 'striped',
    },
  },
  {
    id: 'hippo',
    name: { en: 'Hippo', ar: 'فرس النهر' },
    bgTheme: 'river',
    traits: {
      mainColor: 'gray',
      home: ['land', 'water'],
      legs: '4',
      bodyCovering: 'smooth_skin',
      features: ['sharp_teeth', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'bongo',
    name: { en: 'Bongo', ar: 'بونجو' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'brown',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['horns_antlers', 'tail'],
      pattern: 'striped',
    },
  },
  {
    id: 'octopus',
    name: { en: 'Octopus', ar: 'أخطبوط' },
    bgTheme: 'ocean',
    traits: {
      mainColor: 'red',
      home: ['water'],
      legs: '6_plus',
      bodyCovering: 'smooth_skin',
      features: [],
      pattern: 'solid',
    },
  },
  {
    id: 'fox',
    name: { en: 'Fox', ar: 'ثعلب' },
    bgTheme: 'meadow',
    traits: {
      mainColor: 'orange',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['sharp_teeth', 'claws', 'tail'],
      pattern: 'solid',
    },
  },

  // Row 6
  {
    id: 'crocodile',
    name: { en: 'Crocodile', ar: 'تمساح' },
    bgTheme: 'river',
    traits: {
      mainColor: 'green',
      home: ['land', 'water'],
      legs: '4',
      bodyCovering: 'scales',
      features: ['sharp_teeth', 'claws', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'zebra',
    name: { en: 'Zebra', ar: 'حمار وحشي' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'black_white',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['tail'],
      pattern: 'striped',
    },
  },
  {
    id: 'golden_eagle',
    name: { en: 'Golden Eagle', ar: 'نسر ذهبي' },
    bgTheme: 'sky',
    traits: {
      mainColor: 'brown',
      home: ['sky'],
      legs: '2',
      bodyCovering: 'feathers',
      features: ['wings', 'claws', 'tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'elephant',
    name: { en: 'Elephant', ar: 'فيل' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'gray',
      home: ['land'],
      legs: '4',
      bodyCovering: 'smooth_skin',
      features: ['tail'],
      pattern: 'solid',
    },
  },
  {
    id: 'cheetah',
    name: { en: 'Cheetah', ar: 'فهد' },
    bgTheme: 'savanna',
    traits: {
      mainColor: 'yellow',
      home: ['land'],
      legs: '4',
      bodyCovering: 'fur',
      features: ['sharp_teeth', 'claws', 'tail'],
      pattern: 'spotted',
    },
  },
];

export const ANIMAL_BY_ID: Record<string, Animal> = Object.fromEntries(
  ANIMALS.map((a) => [a.id, a]),
);

export const TRAIT_CATEGORIES: {
  id: TraitCategory;
  label: { en: string; ar: string };
  title: { en: string; ar: string };
}[] = [
  {
    id: 'mainColor',
    label: { en: 'COLOR', ar: 'اللون' },
    title: { en: 'MAIN COLOR', ar: 'اللون الأساسي' },
  },
  {
    id: 'home',
    label: { en: 'HOME', ar: 'الموطن' },
    title: { en: 'HABITAT / HOME', ar: 'الموطن' },
  },
  {
    id: 'legs',
    label: { en: 'LEGS', ar: 'الأرجل' },
    title: { en: 'NUMBER OF LEGS', ar: 'عدد الأرجل' },
  },
  {
    id: 'bodyCovering',
    label: { en: 'BODY COVERING', ar: 'غطاء الجسم' },
    title: { en: 'BODY COVERING', ar: 'غطاء الجسم' },
  },
  {
    id: 'features',
    label: { en: 'FEATURES', ar: 'المميزات' },
    title: { en: 'SPECIAL FEATURES', ar: 'المميزات' },
  },
  {
    id: 'pattern',
    label: { en: 'PATTERN', ar: 'النمط' },
    title: { en: 'BODY PATTERN', ar: 'نمط الجسم' },
  },
];

export const TRAIT_OPTIONS: TraitOption[] = [
  // Main Color
  {
    category: 'mainColor',
    value: 'red',
    label: { en: 'RED', ar: 'أحمر' },
    question: { en: 'Is it mainly red?', ar: 'هل لونه الأساسي أحمر؟' },
    swatchColor: '#E53935',
  },
  {
    category: 'mainColor',
    value: 'orange',
    label: { en: 'ORANGE', ar: 'برتقالي' },
    question: { en: 'Is it mainly orange?', ar: 'هل لونه الأساسي برتقالي؟' },
    swatchColor: '#FB8C00',
  },
  {
    category: 'mainColor',
    value: 'yellow',
    label: { en: 'YELLOW', ar: 'أصفر' },
    question: { en: 'Is it mainly yellow?', ar: 'هل لونه الأساسي أصفر؟' },
    swatchColor: '#FDD835',
  },
  {
    category: 'mainColor',
    value: 'gray',
    label: { en: 'GRAY', ar: 'رمادي' },
    question: { en: 'Is it mainly gray?', ar: 'هل لونه الأساسي رمادي؟' },
    swatchColor: '#8D99AE',
  },
  {
    category: 'mainColor',
    value: 'brown',
    label: { en: 'BROWN', ar: 'بني' },
    question: { en: 'Is it mainly brown?', ar: 'هل لونه الأساسي بني؟' },
    swatchColor: '#8D5524',
  },
  {
    category: 'mainColor',
    value: 'green',
    label: { en: 'GREEN', ar: 'أخضر' },
    question: { en: 'Is it mainly green?', ar: 'هل لونه الأساسي أخضر؟' },
    swatchColor: '#43A047',
  },
  {
    category: 'mainColor',
    value: 'black_white',
    label: { en: 'BLACK & WHITE', ar: 'أبيض وأسود' },
    question: { en: 'Is it mainly black & white?', ar: 'هل لونه الأساسي أبيض وأسود؟' },
    swatchColor: 'bw',
  },

  // Home / Habitat
  {
    category: 'home',
    value: 'land',
    label: { en: 'LAND', ar: 'اليابسة' },
    question: { en: 'Does it live on land?', ar: 'هل يعيش على اليابسة؟' },
  },
  {
    category: 'home',
    value: 'water',
    label: { en: 'WATER / OCEAN', ar: 'الماء / البحر' },
    question: { en: 'Does it live in water?', ar: 'هل يعيش في الماء؟' },
  },
  {
    category: 'home',
    value: 'sky',
    label: { en: 'SKY / AIR', ar: 'السماء / الجو' },
    question: { en: 'Does it fly in the sky?', ar: 'هل يطير في السماء؟' },
  },

  // Legs
  {
    category: 'legs',
    value: '0',
    label: { en: '0 LEGS', ar: '٠ أرجل (بدون)' },
    question: { en: 'Does it have 0 legs?', ar: 'هل عدد أرجله صفر (بدون أرجل)؟' },
  },
  {
    category: 'legs',
    value: '2',
    label: { en: '2 LEGS', ar: 'رجلان (٢)' },
    question: { en: 'Does it have 2 legs?', ar: 'هل لديه رجلان (٢)؟' },
  },
  {
    category: 'legs',
    value: '4',
    label: { en: '4 LEGS', ar: '٤ أرجل' },
    question: { en: 'Does it have 4 legs?', ar: 'هل لديه ٤ أرجل؟' },
  },
  {
    category: 'legs',
    value: '6_plus',
    label: { en: '6+ LEGS', ar: '٦ أرجل أو أكثر' },
    question: { en: 'Does it have 6 or more legs?', ar: 'هل لديه ٦ أرجل أو أكثر؟' },
  },

  // Body Covering
  {
    category: 'bodyCovering',
    value: 'fur',
    label: { en: 'FUR', ar: 'فرو' },
    question: { en: 'Is it covered in fur?', ar: 'هل يغطي جسمه الفرو؟' },
  },
  {
    category: 'bodyCovering',
    value: 'scales',
    label: { en: 'SCALES', ar: 'حراشف' },
    question: { en: 'Is it covered in scales?', ar: 'هل يغطي جسمه الحراشف؟' },
  },
  {
    category: 'bodyCovering',
    value: 'feathers',
    label: { en: 'FEATHERS', ar: 'ريش' },
    question: { en: 'Is it covered in feathers?', ar: 'هل يغطي جسمه الريش؟' },
  },
  {
    category: 'bodyCovering',
    value: 'shell',
    label: { en: 'SHELL', ar: 'صدفة / قشرة' },
    question: { en: 'Does it have a hard shell?', ar: 'هل لديه صدفة أو قشرة صلبة؟' },
  },
  {
    category: 'bodyCovering',
    value: 'smooth_skin',
    label: { en: 'SMOOTH SKIN', ar: 'جلد أملس' },
    question: { en: 'Does it have smooth skin?', ar: 'هل لديه جلد أملس؟' },
  },

  // Features
  {
    category: 'features',
    value: 'horns_antlers',
    label: { en: 'HORNS / ANTLERS', ar: 'قرون' },
    question: { en: 'Does it have horns or antlers?', ar: 'هل لديه قرون؟' },
  },
  {
    category: 'features',
    value: 'sharp_teeth',
    label: { en: 'SHARP TEETH', ar: 'أسنان حادة' },
    question: { en: 'Does it have sharp teeth or tusks?', ar: 'هل لديه أسنان أو أنياب حادة؟' },
  },
  {
    category: 'features',
    value: 'wings',
    label: { en: 'WINGS', ar: 'أجنحة' },
    question: { en: 'Does it have wings?', ar: 'هل لديه أجنحة؟' },
  },
  {
    category: 'features',
    value: 'tail',
    label: { en: 'TAIL', ar: 'ذيل' },
    question: { en: 'Does it have a tail?', ar: 'هل لديه ذيل؟' },
  },
  {
    category: 'features',
    value: 'claws',
    label: { en: 'CLAWS', ar: 'مخالب' },
    question: { en: 'Does it have claws or pincers?', ar: 'هل لديه مخالب أو كماشات؟' },
  },

  // Pattern
  {
    category: 'pattern',
    value: 'solid',
    label: { en: 'SOLID', ar: 'لون سادة' },
    question: { en: 'Does it have a solid pattern?', ar: 'هل لون جسمه سادة (بدون خطوط أو بقع)؟' },
  },
  {
    category: 'pattern',
    value: 'striped',
    label: { en: 'STRIPED', ar: 'مخطط' },
    question: { en: 'Does it have stripes?', ar: 'هل جسمه مخطط؟' },
  },
  {
    category: 'pattern',
    value: 'spotted',
    label: { en: 'SPOTTED', ar: 'منقط / مبقع' },
    question: { en: 'Does it have spots or patches?', ar: 'هل جسمه منقط أو مبقع؟' },
  },
];

export function getTraitOption(category: TraitCategory, value: TraitValue): TraitOption | undefined {
  return TRAIT_OPTIONS.find((opt) => opt.category === category && opt.value === value);
}

export function getOptionsByCategory(category: TraitCategory): TraitOption[] {
  return TRAIT_OPTIONS.filter((opt) => opt.category === category);
}

export function animalMatchesTrait(animal: Animal, question: TraitQuestion): boolean {
  const { category, value } = question;
  switch (category) {
    case 'mainColor':
      return animal.traits.mainColor === value;
    case 'home':
      return animal.traits.home.includes(value as any);
    case 'legs':
      return animal.traits.legs === value;
    case 'bodyCovering':
      return animal.traits.bodyCovering === value;
    case 'features':
      return animal.traits.features.includes(value as any);
    case 'pattern':
      return animal.traits.pattern === value;
    default:
      return false;
  }
}
