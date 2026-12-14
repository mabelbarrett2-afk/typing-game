import type { LanguageCode, PracticeDifficulty, PracticeMode, TestDifficulty } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  samplePreview: string;
  uiTranslationStatus: 'complete' | 'core';
  hasTypingContent: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    dir: 'ltr',
    samplePreview: 'Practice steady rhythm and accurate keystrokes every day.',
    uiTranslationStatus: 'complete',
    hasTypingContent: true,
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    dir: 'rtl',
    samplePreview: 'روزانہ باقاعدگی سے مشق کریں اور درستگی بہتر بنائیں۔',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'ar',
    englishName: 'Arabic',
    nativeName: 'العربية',
    dir: 'rtl',
    samplePreview: 'تدرّب يومياً بإيقاع ثابت لتحسين السرعة والدقة.',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'es',
    englishName: 'Spanish',
    nativeName: 'Español',
    dir: 'ltr',
    samplePreview: 'Practica cada día con ritmo constante y buena precisión.',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'fr',
    englishName: 'French',
    nativeName: 'Français',
    dir: 'ltr',
    samplePreview: 'Entraînez-vous chaque jour avec régularité et précision.',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'de',
    englishName: 'German',
    nativeName: 'Deutsch',
    dir: 'ltr',
    samplePreview: 'Üben Sie täglich mit ruhigem Rhythmus und hoher Genauigkeit.',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'zh',
    englishName: 'Chinese',
    nativeName: '中文',
    dir: 'ltr',
    samplePreview: '每天保持稳定节奏练习，逐步提升打字速度与准确率。',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'ja',
    englishName: 'Japanese',
    nativeName: '日本語',
    dir: 'ltr',
    samplePreview: '毎日安定したリズムで練習し、正確さと速度を高めましょう。',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'hi',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    samplePreview: 'प्रतिदिन नियमित अभ्यास से अपनी टाइपिंग गति और सटीकता बढ़ाएँ।',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
  {
    code: 'pt',
    englishName: 'Portuguese',
    nativeName: 'Português',
    dir: 'ltr',
    samplePreview: 'Pratique todos os dias com ritmo constante e boa precisão.',
    uiTranslationStatus: 'core',
    hasTypingContent: true,
  },
];

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export type TranslationKey =
  | 'nav.dashboard'
  | 'nav.learn'
  | 'nav.practice'
  | 'nav.tests'
  | 'nav.games'
  | 'nav.progress'
  | 'nav.settings'
  | 'cta.startLearning'
  | 'cta.exploreGames'
  | 'cta.continue'
  | 'home.heroTitle'
  | 'home.heroSubtitle'
  | 'local.savedNote'
  | 'welcome.heading';

const TRANSLATIONS: Record<LanguageCode, Record<TranslationKey, string>> = {
  en: {
    'nav.dashboard': 'Dashboard',
    'nav.learn': 'Learn',
    'nav.practice': 'Practice',
    'nav.tests': 'Tests',
    'nav.games': 'Games',
    'nav.progress': 'Progress',
    'nav.settings': 'Settings',
    'cta.startLearning': 'Start Learning',
    'cta.exploreGames': 'Explore Games',
    'cta.continue': 'Continue',
    'home.heroTitle': 'Build Typing Speed. Unlock Your Potential.',
    'home.heroSubtitle':
      'Free structured typing lessons, distraction-free timed tests, local progress tracking, and seven original 3D typing games across 10 languages.',
    'local.savedNote': 'Saved on this device',
    'welcome.heading': 'Welcome to GlobalType Academy',
  },
  ur: {
    'nav.dashboard': 'ڈیش بورڈ',
    'nav.learn': 'اسباق',
    'nav.practice': 'مشق',
    'nav.tests': 'ٹیسٹ',
    'nav.games': 'گیمز',
    'nav.progress': 'پیش رفت',
    'nav.settings': 'ترتیبات',
    'cta.startLearning': 'سیکھنا شروع کریں',
    'cta.exploreGames': 'گیمز دیکھیں',
    'cta.continue': 'جاری رکھیں',
    'home.heroTitle': 'ٹائپنگ کی رفتار بڑھائیں۔ اپنی صلاحیت نکھاریں۔',
    'home.heroSubtitle':
      'دس زبانوں میں مفت منظم اسباق، ٹائپنگ ٹیسٹ، مقامی پیش رفت اور سات اصل تھری ڈی ٹائپنگ گیمز۔',
    'local.savedNote': 'اس ڈیوائس پر محفوظ',
    'welcome.heading': 'گلوبل ٹائپ اکیڈمی میں خوش آمدید',
  },
  ar: {
    'nav.dashboard': 'لوحة التحكم',
    'nav.learn': 'الدروس',
    'nav.practice': 'التدريب',
    'nav.tests': 'الاختبارات',
    'nav.games': 'الألعاب',
    'nav.progress': 'التقدم',
    'nav.settings': 'الإعدادات',
    'cta.startLearning': 'ابدأ التعلم',
    'cta.exploreGames': 'استكشف الألعاب',
    'cta.continue': 'متابعة',
    'home.heroTitle': 'طوّر سرعة الكتابة. أطلق إمكاناتك.',
    'home.heroSubtitle':
      'دروس كتابة مجانية منظمة، واختبارات موقوتة، وتتبع محلي للتقدم، وسبع ألعاب ثلاثية الأبعاد بعشر لغات.',
    'local.savedNote': 'محفوظ على هذا الجهاز',
    'welcome.heading': 'مرحباً بك في أكاديمية GlobalType',
  },
  es: {
    'nav.dashboard': 'Panel',
    'nav.learn': 'Aprender',
    'nav.practice': 'Práctica',
    'nav.tests': 'Pruebas',
    'nav.games': 'Juegos',
    'nav.progress': 'Progreso',
    'nav.settings': 'Ajustes',
    'cta.startLearning': 'Empezar a aprender',
    'cta.exploreGames': 'Explorar juegos',
    'cta.continue': 'Continuar',
    'home.heroTitle': 'Aumenta tu velocidad al escribir. Libera tu potencial.',
    'home.heroSubtitle':
      'Lecciones gratuitas estructuradas, pruebas cronometradas, progreso local y siete juegos 3D de mecanografía en 10 idiomas.',
    'local.savedNote': 'Guardado en este dispositivo',
    'welcome.heading': 'Bienvenido a GlobalType Academy',
  },
  fr: {
    'nav.dashboard': 'Tableau de bord',
    'nav.learn': 'Apprendre',
    'nav.practice': 'Pratique',
    'nav.tests': 'Tests',
    'nav.games': 'Jeux',
    'nav.progress': 'Progrès',
    'nav.settings': 'Paramètres',
    'cta.startLearning': 'Commencer',
    'cta.exploreGames': 'Explorer les jeux',
    'cta.continue': 'Continuer',
    'home.heroTitle': 'Gagnez en vitesse de frappe. Libérez votre potentiel.',
    'home.heroSubtitle':
      'Leçons structurées gratuites, tests chronométrés sans distraction, suivi local et sept jeux de frappe 3D en 10 langues.',
    'local.savedNote': 'Enregistré sur cet appareil',
    'welcome.heading': 'Bienvenue sur GlobalType Academy',
  },
  de: {
    'nav.dashboard': 'Übersicht',
    'nav.learn': 'Lernen',
    'nav.practice': 'Üben',
    'nav.tests': 'Tests',
    'nav.games': 'Spiele',
    'nav.progress': 'Fortschritt',
    'nav.settings': 'Einstellungen',
    'cta.startLearning': 'Lernen starten',
    'cta.exploreGames': 'Spiele entdecken',
    'cta.continue': 'Weiter',
    'home.heroTitle': 'Tippgeschwindigkeit steigern. Potenzial entfalten.',
    'home.heroSubtitle':
      'Kostenlose strukturierte Lektionen, fokussierte Zeittests, lokaler Fortschritt und sieben 3D-Tipp-Spiele in 10 Sprachen.',
    'local.savedNote': 'Auf diesem Gerät gespeichert',
    'welcome.heading': 'Willkommen bei GlobalType Academy',
  },
  zh: {
    'nav.dashboard': '学习概览',
    'nav.learn': '课程',
    'nav.practice': '练习',
    'nav.tests': '测试',
    'nav.games': '游戏区',
    'nav.progress': '进度',
    'nav.settings': '设置',
    'cta.startLearning': '开始学习',
    'cta.exploreGames': '探索游戏',
    'cta.continue': '继续',
    'home.heroTitle': '提升打字速度，释放学习潜能。',
    'home.heroSubtitle':
      '免费系统化打字课程、专注计时测试、本地进度记录以及十种语言界面与七款原创 3D 打字游戏。',
    'local.savedNote': '已保存在本设备',
    'welcome.heading': '欢迎来到 GlobalType Academy',
  },
  ja: {
    'nav.dashboard': 'ダッシュボード',
    'nav.learn': 'レッスン',
    'nav.practice': '練習',
    'nav.tests': 'テスト',
    'nav.games': 'ゲーム',
    'nav.progress': '進捗',
    'nav.settings': '設定',
    'cta.startLearning': '学習を始める',
    'cta.exploreGames': 'ゲームを見る',
    'cta.continue': '続ける',
    'home.heroTitle': 'タイピング速度を高め、可能性を広げよう。',
    'home.heroSubtitle':
      '無料の段階的レッスン、集中できるタイピングテスト、端末内保存、7つの3Dタイピングゲームを提供。',
    'local.savedNote': 'この端末に保存',
    'welcome.heading': 'GlobalType Academy へようこそ',
  },
  hi: {
    'nav.dashboard': 'डैशबोर्ड',
    'nav.learn': 'सीखें',
    'nav.practice': 'अभ्यास',
    'nav.tests': 'परीक्षण',
    'nav.games': 'गेम्स',
    'nav.progress': 'प्रगति',
    'nav.settings': 'सेटिंग्स',
    'cta.startLearning': 'सीखना शुरू करें',
    'cta.exploreGames': 'गेम्स देखें',
    'cta.continue': 'जारी रखें',
    'home.heroTitle': 'टाइपिंग गति बढ़ाएँ। अपनी क्षमता अनलॉक करें।',
    'home.heroSubtitle':
      '10 भाषाओं में मुफ़्त संरचित टाइपिंग पाठ, समयबद्ध परीक्षण, स्थानीय प्रगति और सात 3D टाइपिंग गेम्स।',
    'local.savedNote': 'इस डिवाइस पर सहेजा गया',
    'welcome.heading': 'GlobalType Academy में आपका स्वागत है',
  },
  pt: {
    'nav.dashboard': 'Painel',
    'nav.learn': 'Aprender',
    'nav.practice': 'Praticar',
    'nav.tests': 'Testes',
    'nav.games': 'Jogos',
    'nav.progress': 'Progresso',
    'nav.settings': 'Configurações',
    'cta.startLearning': 'Começar a aprender',
    'cta.exploreGames': 'Explorar jogos',
    'cta.continue': 'Continuar',
    'home.heroTitle': 'Aumente sua velocidade de digitação.',
    'home.heroSubtitle':
      'Lições estruturadas gratuitas, testes cronometrados, progresso local e sete jogos 3D de digitação em 10 idiomas.',
    'local.savedNote': 'Salvo neste dispositivo',
    'welcome.heading': 'Bem-vindo à GlobalType Academy',
  },
};

export function t(lang: LanguageCode, key: TranslationKey): string {
  return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key];
}

const CONTENT_PROMPTS: Record<LanguageCode, Record<PracticeMode, Record<'easy' | 'medium' | 'hard', string[]>>> = {
  en: {
    words: {
      easy: [
        'home desk hand fast word read line key blue mint play goal time step note',
        'calm clear focus learn type speed spark track score badge trail boost',
      ],
      medium: [
        'keyboard rhythm accuracy steady posture finger pattern milestone progress',
        'practice session improvement balance velocity horizon navigator precision',
      ],
      hard: [
        'synchronization characteristic extraordinary equilibrium kaleidoscope',
        'quintessential multidimensional architecture perpendicular resilience',
      ],
    },
    sentences: {
      easy: [
        'Keep your fingers relaxed on the home row keys as you type.',
        'Steady rhythm helps build strong typing habits without rushing.',
      ],
      medium: [
        'Consistent daily practice trains muscle memory so your eyes stay on the screen.',
        'Aim for high accuracy first because speed naturally follows clean keystrokes.',
      ],
      hard: [
        'Mastering complex punctuation, mixed capitalization, and technical vocabulary builds confidence under timed pressure.',
        'Evaluating per-key accuracy trends reveals subtle finger transitions worth refining during deliberate warmups.',
      ],
    },
    paragraph: {
      easy: [
        'Learning to type well opens a smoother way to study, write notes, and finish daily work. Sit upright, rest your wrists gently, and let each finger return to the home row after every keystroke.',
      ],
      medium: [
        'Typing speed grows fastest when you focus on smooth, even rhythm rather than bursts of rushed keystrokes. Whenever you make a mistake, slow down slightly for two words, regain accuracy, and continue at a comfortable pace.',
      ],
      hard: [
        'International keyboard fluency requires adaptability across scripts, punctuation conventions, and varying word lengths. By separating accuracy drills from timed assessments, learners develop both calm precision and sustained endurance across longer passages.',
      ],
    },
  },
  ur: {
    words: {
      easy: ['کتاب قلم گھر دوست وقت صبح روشنی سفر علم مشق'],
      medium: ['توجہ رفتار درستگی کیبورڈ اکیڈمی مہارت تسلسل کامیابی'],
      hard: ['مستقل مزاجی پیش رفت ہم آہنگی ذمہ داری تخلیقی صلاحیت'],
    },
    sentences: {
      easy: ['روزانہ پانچ منٹ مشق کرنے سے ٹائپنگ آسان ہو جاتی ہے۔'],
      medium: ['پہلے درستگی پر توجہ دیں کیونکہ رفتار خود بخود بہتر ہو جاتی ہے۔'],
      hard: ['باقاعدہ مشق اور صحیح انگلیوں کی ترتیب سے آپ طویل عبارت بھی تیزی سے لکھ سکتے ہیں۔'],
    },
    paragraph: {
      easy: ['ٹائپنگ سیکھنے کے لیے پرسکون رہیں اور ہر حرف کو دھیان سے دبائیں۔ وقت کے ساتھ آپ کی انگلیاں خود درست جگہ تلاش کر لیں گی۔'],
      medium: ['مسلسل مشق آپ کے اعتماد اور رفتار دونوں کو مضبوط بناتی ہے۔ غلطی ہونے پر گھبرائیں نہیں بلکہ رفتار ہلکی رکھ کر تسلسل بحال کریں۔'],
      hard: ['مختلف زبانوں میں روانی کے ساتھ لکھنا تعلیم اور کام دونوں میں مدد دیتا ہے۔ روزانہ کے چھوٹے اہداف طے کریں اور اپنی پیش رفت کا جائزہ لیتے رہیں۔'],
    },
  },
  ar: {
    words: {
      easy: ['قلم كتاب بيت نور وقت درس علم سرعة دقة عمل'],
      medium: ['مهارة إيقاع تركيز ممارسة لوحة مفاتيح تقدم إنجاز'],
      hard: ['استمرارية احترافية تنسيق استيعاب إبداعية مسؤولية'],
    },
    sentences: {
      easy: ['التدريب الهادئ كل يوم يحسن سرعتك في الكتابة بوضوح.'],
      medium: ['ركّز على الدقة أولاً لأن السرعة تأتي مع تكرار الحركات الصحيحة.'],
      hard: ['إتقان الكتابة باللمس يمنحك قدرة أكبر على التركيز في الأفكار بدلاً من البحث عن المفاتيح.'],
    },
    paragraph: {
      easy: ['ابدأ بوضع أصابعك على صف الارتكاز وحافظ على جلسة مريحة. مع كل جلسة قصيرة ستلاحظ تحسناً ثابتاً في انسيابية الكتابة.'],
      medium: ['تتطور مهارة الكتابة عندما تجمع بين الإيقاع المنتظم والمراجعة الهادئة للأخطاء. اجعل التدريب اليومي عادة بسيطة تدوم طويلاً.'],
      hard: ['يتطلب الوصول إلى سرعة عالية مع دقة مستقرة تدريباً متوازناً يجمع بين الدروس المنظمة والاختبارات الموقوتة والتمارين التفاعلية.'],
    },
  },
  es: {
    words: {
      easy: ['casa mesa mano ritmo tecla paso meta tiempo libro claro'],
      medium: ['teclado precisión práctica progreso constante memoria visual'],
      hard: ['sincronización extraordinario arquitectura responsabilidad'],
    },
    sentences: {
      easy: ['Mantén tus manos relajadas sobre la fila guía mientras escribes.'],
      medium: ['La práctica diaria constante mejora la memoria muscular y evita mirar el teclado.'],
      hard: ['Dominar los signos de puntuación y las palabras largas fortalece tu fluidez bajo presión.'],
    },
    paragraph: {
      easy: ['Escribir con soltura te ayuda a estudiar y trabajar con mayor comodidad. Avanza paso a paso cuidando cada pulsación desde el principio.'],
      medium: ['La velocidad sostenible nace de la precisión. Cuando mantienes un ritmo uniforme, cometes menos errores y completas textos más largos sin fatiga.'],
      hard: ['Alternar lecciones técnicas con pruebas cronometradas permite medir tu progreso real sin perder la calma ni sacrificar la ortografía.'],
    },
  },
  fr: {
    words: {
      easy: ['main livre temps rythme touche clair bleu calme jeu but'],
      medium: ['clavier précision pratique progrès régulier équilibre méthode'],
      hard: ['synchronisation extraordinaire architecture persévérance'],
    },
    sentences: {
      easy: ['Gardez vos doigts détendus sur la rangée de base du clavier.'],
      medium: ['Un entraînement quotidien régulier renforce la mémoire musculaire durablement.'],
      hard: ['Maîtriser la ponctuation et les accents améliore nettement votre aisance rédactionnelle.'],
    },
    paragraph: {
      easy: ['Apprendre à taper sans regarder les touches demande un peu de patience. Commencez lentement en veillant à la bonne position de chaque doigt.'],
      medium: ['La régularité l’emporte toujours sur la précipitation. Quelques minutes attentives chaque jour suffisent pour gagner en fluidité et en assurance.'],
      hard: ['En combinant exercices ciblés et tests chronométrés, vous identifiez rapidement les touches difficiles et stabilisez votre cadence.'],
    },
  },
  de: {
    words: {
      easy: ['haus hand wort zeit taste ruhe ziel weg klar lern'],
      medium: ['tastatur genauigkeit übung fortschritt rhythmus ausdauer'],
      hard: ['synchronisation außergewöhnlich verantwortung architektur'],
    },
    sentences: {
      easy: ['Halten Sie Ihre Finger ruhig über der Grundreihe der Tastatur.'],
      medium: ['Regelmäßiges Üben stärkt das Muskelgedächtnis und erhöht die Sicherheit.'],
      hard: ['Sichere Großschreibung und präzise Zeichensetzung bilden die Basis für flüssiges Schreiben.'],
    },
    paragraph: {
      easy: ['Wer sauber tippen lernt, spart jeden Tag wertvolle Zeit. Achten Sie auf eine aufrechte Haltung und gleichmäßige Tastenanschläge.'],
      medium: ['Genauigkeit steht immer vor Tempo. Sobald Ihre Finger die Positionen sicher treffen, steigt die Geschwindigkeit ganz von selbst.'],
      hard: ['Durch kurze, konzentrierte Trainingseinheiten und regelmäßige Rückblicke auf schwächere Tasten entsteht eine verlässliche Schreibroutine.'],
    },
  },
  zh: {
    words: {
      easy: ['学习 练习 节奏 准确 键盘 目标 进步 专注 清晰 速度'],
      medium: ['稳定 习惯 记忆 挑战 效率 平衡 坚持 技巧 耐心'],
      hard: ['协调性 精准度 里程碑 系统化 持续性 创造力'],
    },
    sentences: {
      easy: ['保持手指放松，按照平稳的节奏完成每一次按键练习。'],
      medium: ['每天坚持十分钟高质量练习，比偶尔长时间突击更有效。'],
      hard: ['先确保准确率稳定在高水平，再逐步提升整体输入速度。'],
    },
    paragraph: {
      easy: ['良好的打字习惯可以帮助你更专注于思考与表达。坐在舒适的位置，让双手自然放在基准键位上。'],
      medium: ['当你在练习中遇到不熟悉的字词时，先放慢速度看清结构，再恢复流畅节奏，这样更容易建立稳定记忆。'],
      hard: ['结合基础课程、自由练习和计时测试，你可以全面了解自己的输入表现，并持续记录每一步成长。'],
    },
  },
  ja: {
    words: {
      easy: ['練習 速度 正確 キー 時間 目標 学習 集中 リズム 成長'],
      medium: ['安定 継続 記録 姿勢 記憶 課題 丁寧 改善'],
      hard: ['一貫性 正確無比 集中力 持続可能 基礎定着'],
    },
    sentences: {
      easy: ['ホームポジションに指を置いて、落ち着いて入力しましょう。'],
      medium: ['毎日の短い練習を続けることで、自然と正しい指の動きが身につきます。'],
      hard: ['まずは正確さを優先し、安定したリズムを保ちながら少しずつ速度を上げましょう。'],
    },
    paragraph: {
      easy: ['正しい姿勢とリラックスした手首を保つことで、長時間の入力でも疲れにくくなります。一文字ずつ丁寧に入力しましょう。'],
      medium: ['間違いを減らす意識を持つと、結果として全体の入力時間が短くなります。毎日の目標に合わせて無理なく練習を続けましょう。'],
      hard: ['レッスンで基礎を固め、自由練習とタイピングテストで実力を確かめることで、確かな成長を実感できます。'],
    },
  },
  hi: {
    words: {
      easy: ['किताब समय अभ्यास गति सटीकता लक्ष्य ध्यान नियम सरल'],
      medium: ['कीबोर्ड संतुलन प्रगति निरंतरता कौशल आत्मविश्वास'],
      hard: ['एकाग्रता अनुशासन सटीकतम व्यवस्थापनात्मक परिपक्वता'],
    },
    sentences: {
      easy: ['अपनी उँगलियों को होम रो पर आराम से रखकर टाइप करना शुरू करें।'],
      medium: ['नियमित अभ्यास से बिना कीबोर्ड देखे लिखने का आत्मविश्वास बढ़ता है।'],
      hard: ['पहले शुद्धता पर ध्यान दें क्योंकि सही आदतें बनने पर गति स्वाभाविक रूप से बढ़ती है।'],
    },
    paragraph: {
      easy: ['सही मुद्रा और शांत लय के साथ टाइपिंग सीखना बेहद आसान हो जाता है। हर दिन कुछ मिनट अभ्यास करके आप स्पष्ट सुधार देख सकते हैं।'],
      medium: ['गलती होने पर घबराने के बजाय थोड़ी धीमी गति से सही अक्षर दबाएँ। इस तरह आपकी मांसपेशीय स्मृति मजबूत होती है।'],
      hard: ['संरचित पाठ, स्वतंत्र अभ्यास और समयबद्ध परीक्षणों का संतुलन आपकी गति और शुद्धता दोनों को लंबे समय तक बेहतर बनाए रखता है।'],
    },
  },
  pt: {
    words: {
      easy: ['casa mesa ritmo tecla meta tempo passo livro claro foco'],
      medium: ['teclado precisão prática progresso constante memória visual'],
      hard: ['sincronização extraordinário arquitetura responsabilidade'],
    },
    sentences: {
      easy: ['Mantenha os dedos relaxados sobre a fileira inicial enquanto digita.'],
      medium: ['A prática diária constante fortalece a memória muscular com naturalidade.'],
      hard: ['Dominar acentuação e pontuação amplia sua fluência em textos técnicos e longos.'],
    },
    paragraph: {
      easy: ['Digitar com leveza facilita seus estudos e tarefas diárias. Comece em um ritmo confortável e cuide de cada tecla pressionada.'],
      medium: ['A velocidade consistente nasce da precisão. Ao evitar pressa excessiva, você reduz erros e mantém um fluxo contínuo de escrita.'],
      hard: ['Alternar lições guiadas com testes cronometrados ajuda a identificar teclas difíceis e acompanhar sua evolução real neste dispositivo.'],
    },
  },
};

export function getPromptText(
  lang: LanguageCode,
  mode: PracticeMode,
  difficulty: PracticeDifficulty | TestDifficulty
): string {
  const mappedDiff: 'easy' | 'medium' | 'hard' =
    difficulty === 'beginner' || difficulty === 'easy'
      ? 'easy'
      : difficulty === 'advanced' || difficulty === 'hard'
        ? 'hard'
        : 'medium';

  const pool = CONTENT_PROMPTS[lang]?.[mode]?.[mappedDiff] ?? CONTENT_PROMPTS.en[mode][mappedDiff];
  return pool[Math.floor(Math.random() * pool.length)];
}
