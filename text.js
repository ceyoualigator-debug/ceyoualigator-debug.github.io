// Every word on the site, in the three languages of the menu.
export const VERSION = '63'; // release.py writes the real one
export const RTL = ['ar', 'fa', 'he', 'ur']; // read from right to left

// Every language in the two menus. The browser knows their names in all three site languages.
// For a pair without a book in COURSES we make a free first chapter.
export const LANGUAGES = ['ar', 'bn', 'cs', 'da', 'de', 'el', 'en', 'es', 'fa', 'fi', 'fr', 'he', 'hi', 'hu', 'id', 'it', 'ja', 'ko', 'ms', 'nl', 'no', 'pl', 'pt', 'ro', 'ru', 'sv', 'sw', 'th', 'tr', 'uk', 'ur', 'vi', 'zh'];
export const HTML_LANG = { ...Object.fromEntries(LANGUAGES.map(c => [c, c])), zh: 'zh-CN', no: 'nb' };

// What people who search for Mandarin call it. Shown after the word for Chinese wherever a visitor chooses what to learn, and used by seo/build.py.
// Books being made, by the reader's language. A language leaves the page by itself when its book is in COURSES.
export const COMING = { en: ['fr', 'de', 'sw'], zh: ['ko', 'fr', 'de', 'ru', 'pt', 'sw', 'it'], it: ['zh'], fa: ['sv'], ja: ['en'] };
export const MANDARIN = { ar: 'الماندرين', bn: 'ম্যান্ডারিন', cs: 'mandarínština', da: 'mandarin', de: 'Mandarin', el: 'μανδαρινικά', en: 'Mandarin', es: 'mandarín', fa: 'ماندارین', fi: 'mandariinikiina', fr: 'mandarin', he: 'מנדרינית', hi: 'मैंडरिन', hu: 'mandarin', id: 'Mandarin', it: 'mandarino', ja: '普通話', ko: '만다린', ms: 'Mandarin', nl: 'Mandarijn', no: 'mandarin', pl: 'mandaryński', pt: 'mandarim', ro: 'mandarină', ru: 'мандаринский', sv: 'mandarin', sw: 'Mandarin', th: 'จีนกลาง', tr: 'Mandarin', uk: 'мандаринська', ur: 'مینڈارن', vi: 'Quan Thoại' };

// The site speaks all of them. Chinese, Swedish and English are at the end of this file, the others in lang/CODE.json, fetched when needed.
// What a lang file lacks (the test order) is shown in English.
export async function load(lang) {
  if (T[lang]) return true;
  try {
    const r = await fetch(`lang/${lang}.json?v=${VERSION}`); if (!r.ok) return false;
    T[lang] = { ...T.en, pair: '', ...await r.json() }; return true;
  } catch { return false; }
}
// The first language in the visitor's browser settings that the site speaks.
export function detect(wanted = navigator.languages ?? [navigator.language]) {
  const old = { nb: 'no', nn: 'no', iw: 'he', in: 'id' };
  return wanted.map(w => { const c = String(w).toLowerCase().split(/[-_]/)[0]; return old[c] ?? c; }).find(c => LANGUAGES.includes(c));
}

// One entry per book. `home` is the word on the link back to the front page. `from` is the language the book is written in, `learns` the language it teaches (the entry's own name if left out).
// `chapters` are the titles of chapters 2 to 10. Add them only when the chapters are on the server (see README.md).
export const COURSES = {
  en: {
    from: 'zh', home: '首页', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: '学英语', note: { zh: '写给说中文的人', sv: 'Engelska för dig som talar kinesiska', en: 'English, for Chinese speakers' },
    before: '他把一把', after: '放在我面前。', meaning: '钥匙', press: '按一下 key，听一听',
    go: '开始学英语', book: '半夜的电话', chapter: 'midnight-phone/',
    chapters: ['湿脚印', '五分钟', '二十本日记', '陈静', '隔壁的男孩', '墙里的信', '代价', '门外的人', '开门'],
    line: '爸爸失踪二十年了。今晚十二点，他打来了一个电话。',
  },
  ja: {
    from: 'sv', home: 'Startsidan', word: 'kagi', above: 'かぎ', aboveLang: 'ja', wordLang: 'ja-Latn', icon: 'art/icon.svg', sound: 'sound/kagi.mp3',
    title: 'Lär dig japanska', note: { zh: '日语，写给说瑞典语的人', sv: 'För dig som talar svenska', en: 'Japanese, for Swedish speakers' },
    before: 'Han la en ', after: ' på bordet mellan oss.', meaning: 'nyckel', press: 'Tryck på kagi och lyssna',
    go: 'Börja med japanska', book: 'Fem minuter hemifrån', chapter: 'fem-minuter-hemifran/',
    chapters: ['Våta fotspår', 'Fem minuter', 'Pappas rum', 'Mamma i luren', 'Pojken bredvid', 'Asken i muren', 'Priset', 'Mannen där ute', 'Öppna'],
    line: 'Pappa har varit borta i tjugo år. I natt klockan tolv ringer han.',
  },
  zh: {
    from: 'sv', home: 'Startsidan', word: 'gāngqín', above: '钢琴', aboveLang: 'zh-Hans', wordLang: 'zh-Latn', icon: 'art/piano.svg', sound: 'sound/gangqin.mp3',
    title: 'Lär dig kinesiska', note: { zh: '中文，写给说瑞典语的人', sv: 'För dig som talar svenska', en: 'Chinese, for Swedish speakers' },
    before: 'Under lyktorna stod ett ', after: ' som ingen hade rört på tjugo år.', meaning: 'piano', press: 'Tryck på gāngqín och lyssna',
    go: 'Börja med kinesiska', book: 'Den första tonen', chapter: 'den-forsta-tonen/',
    chapters: ['Sju lyktor', 'Pappas verkstad', 'Samma ton', 'Herr Wu', 'Kolonistugan', 'Bandet', 'Breven', 'Den trettonde', 'Tänd'],
    line: 'Pianot stod orört i tjugo år. Ändå är det nystämt. Bara fyra toner är fel.',
  },
  'en-zh': {
    from: 'en', home: 'Home', learns: 'zh', word: 'gāngqín', above: '钢琴', aboveLang: 'zh-Hans', wordLang: 'zh-Latn', icon: 'art/piano.svg', sound: 'sound/gangqin.mp3',
    title: 'Learn Chinese', note: { zh: '中文，写给说英语的人', sv: 'Kinesiska för dig som talar engelska', en: 'For English speakers' },
    before: 'Someone had tuned the ', after: ' that nobody ever played.', meaning: 'piano', press: 'Press gāngqín and listen',
    go: 'Start learning Chinese', book: 'The First Tone', chapter: 'the-first-tone/',
    chapters: ['Seven Lanterns', 'Dad’s Workshop', 'The Same Note', 'Mr Wu', 'The Garden Cottage', 'The Tape', 'The Letters', 'The Thirteenth', 'Light Up'],
    line: 'Nobody has touched the piano for twenty years. Yet it has just been tuned. Only four notes are wrong.',
  },
  'en-ja': {
    from: 'en', home: 'Home', learns: 'ja', word: 'kagi', above: 'かぎ', aboveLang: 'ja', wordLang: 'ja-Latn', icon: 'art/icon.svg', sound: 'sound/kagi.mp3',
    title: 'Learn Japanese', note: { zh: '日语，写给说英语的人', sv: 'Japanska för dig som talar engelska', en: 'For English speakers' },
    before: 'Dad left his ', after: ' at home, twenty years ago.', meaning: 'key', press: 'Press kagi and listen',
    go: 'Start learning Japanese', book: 'Five Minutes from Home', chapter: 'five-minutes-from-home/',
    chapters: ['Wet Footprints', 'Five Minutes', 'Dad’s Room', 'Mum on the Line', 'The Boy Next Door', 'The Tin in the Wall', 'The Price', 'The Man Outside', 'Open'],
    line: 'Dad has been missing for twenty years. Tonight at twelve, he rings.',
  },
  'es-en': {
    from: 'es', home: 'Inicio', learns: 'en', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: 'Aprende inglés', note: { zh: '英语，写给说西班牙语的人', sv: 'Engelska för dig som talar spanska', en: 'English, for Spanish speakers', es: 'Para quienes hablan español' },
    before: 'Puso una ', after: ' delante de mí.', meaning: 'llave', press: 'Toca key y escucha',
    go: 'Empezar con el inglés', book: 'La llamada de medianoche', chapter: 'la-llamada-de-medianoche/',
    chapters: ['Huellas mojadas', 'Cinco minutos', 'Veinte diarios', 'Mamá', 'El niño de al lado', 'La carta en el muro', 'El precio', 'El hombre de afuera', 'Abre la puerta'],
    line: 'Su padre desapareció hace veinte años. Esta noche, a las doce, llama por teléfono.',
  },
  'en-es': {
    from: 'en', home: 'Home', learns: 'es', word: 'casa', wordLang: 'es', icon: 'art/house.svg', sound: 'sound/casa.mp3',
    title: 'Learn Spanish', note: { zh: '西班牙语，写给说英语的人', sv: 'Spanska för dig som talar engelska', en: 'For English speakers' },
    before: 'A stranger has left me her ', after: ' by the sea.', meaning: 'house', press: 'Press casa and listen',
    go: 'Start learning Spanish', book: 'The Second Meaning', chapter: 'the-second-meaning/',
    chapters: ['The Tired Girl', 'The Fourth Room', 'What the Tree Loses', 'Bad Weather', 'The Name Under the Paint', 'Please Take a Seat', 'It Burns or It Blows', 'Two Ways to Wait', 'Read It Again'],
    line: 'A crossword, an island and a word that means two things. Tess translates for a living, until one Spanish word sends her looking for the truth.',
  },
  'en-fr': {
    from: 'en', home: 'Home', learns: 'fr', word: 'mère', wordLang: 'fr', icon: 'art/mother.svg', sound: 'sound/mere.mp3',
    title: 'Learn French', note: { zh: '法语，写给说英语的人', sv: 'Franska för dig som talar engelska', en: 'French, for English speakers' },
    before: 'My ', after: ' doesn’t speak French.', meaning: 'mother', press: 'Press mère and listen',
    go: 'Start learning French', book: 'The Silent Letter', chapter: 'the-silent-letter/',
    chapters: ['The Ink', 'The Loaf and the Pine', 'Eleven Ghosts', 'The Seal', 'The Third Seat', 'The Whole Village', 'The Key Is Outside', 'White', 'Breakfast'],
    line: 'A drowned village, ten dictations and a letter that nobody can hear. Nell finds mistakes for a living, until she finds one that was put there on purpose.',
  },
  'en-de': {
    from: 'en', home: 'Home', learns: 'de', word: 'Schlüssel', wordLang: 'de', icon: 'art/icon.svg', sound: 'sound/schluessel.mp3',
    title: 'Learn German', note: { zh: '德语，写给说英语的人', sv: 'Tyska för dig som talar engelska', en: 'German, for English speakers' },
    before: 'My mother gave me a ', after: ' that doesn’t fit anything.', meaning: 'key', press: 'Press Schlüssel and listen',
    go: 'Start learning German', book: 'The Last Word', chapter: 'the-last-word/',
    chapters: ['Breakfast for Eighty', 'Not for Sale', 'The Line Is Dead', 'The Cuckoo', 'Snowed In', 'Behind the Gherkins', 'Open or Shut', 'Four Minutes', 'The Last Word'],
    line: 'Ten tapes, and the last word is missing from every one of them. Then, in the night, somebody says one.',
  },
  'en-sw': {
    from: 'en', home: 'Home', learns: 'sw', word: 'bado', wordLang: 'sw', icon: 'art/wait.svg', sound: 'sound/bado.mp3',
    title: 'Learn Swahili', note: { zh: '斯瓦希里语，写给说英语的人', sv: 'Swahili för dig som talar engelska', en: 'Swahili, for English speakers' },
    before: '“Is he dead?” “', after: '.”', meaning: 'not yet', press: 'Press bado to hear it',
    go: 'Start learning Swahili', book: 'Not Yet', chapter: 'not-yet/',
    chapters: ['Six Hours Off', 'Marmalade', 'Hot and Cold', 'The Bird with Wheels', 'Inside the River', 'Bado Nipo', 'The Crab', 'Hour Ten', 'Still'],
    line: 'Is he dead, asks Josie. The old man on the jetty says one word: bado. The captain translates it as yes. That is not what it means.',
  },
  'fr-en': {
    from: 'fr', home: 'Accueil', learns: 'en', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: 'Apprends l’anglais', note: { zh: '英语，写给说法语的人', sv: 'Engelska för dig som talar franska', en: 'English, for French speakers', fr: 'Pour celles et ceux qui parlent français' },
    before: 'Il posa une ', after: ' devant moi.', meaning: 'clé', press: 'Touche key et écoute',
    go: 'Commencer l’anglais', book: 'L’Appel de minuit', chapter: 'l-appel-de-minuit/',
    chapters: ['Des pas mouillés', 'Cinq minutes', 'Vingt cahiers', 'Maman', 'Le garçon d’à côté', 'La lettre dans le mur', 'Le prix', 'L’homme dehors', 'Ouvre la porte'],
    line: 'Son père a disparu il y a vingt ans. Cette nuit, à minuit, il téléphone.',
  },
  'de-en': {
    from: 'de', home: 'Startseite', learns: 'en', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: 'Lerne Englisch', note: { zh: '英语，写给说德语的人', sv: 'Engelska för dig som talar tyska', en: 'English, for German speakers', de: 'Für alle, die Deutsch sprechen' },
    before: 'Er legte einen ', after: ' vor mich hin.', meaning: 'Schlüssel', press: 'Tippe auf key und hör zu',
    go: 'Englisch anfangen', book: 'Der Anruf um Mitternacht', chapter: 'der-anruf-um-mitternacht/',
    chapters: ['Nasse Fußspuren', 'Fünf Minuten', 'Zwanzig Hefte', 'Mama', 'Der Junge von nebenan', 'Der Brief in der Mauer', 'Der Preis', 'Der Mann draußen', 'Öffne die Tür'],
    line: 'Ihr Vater ist vor zwanzig Jahren verschwunden. Heute Nacht um zwölf ruft er an.',
  },
  'zh-ja': {
    from: 'zh', home: '首页', learns: 'ja', word: 'かぎ', wordLang: 'ja', icon: 'art/icon.svg', sound: 'sound/kagi.mp3',
    title: '学日语', note: { zh: '日语，写给说中文的人', sv: 'Japanska för dig som talar kinesiska', en: 'Japanese, for Chinese speakers' },
    before: '他把一把 ', after: ' 放在桌子上。', meaning: '钥匙', press: '按一下 かぎ，听发音',
    go: '开始学日语', book: '离家五分钟', chapter: 'li-jia-wu-fen-zhong/',
    chapters: ['湿脚印', '五分钟', '锁着的房间', '妈妈接电话', '隔壁的男孩', '墙里的铁盒子', '代价', '门外的人', '开门'],
    line: '爸爸失踪二十年了。今夜十二点，他从一个早已拆掉的电话亭里打来了电话。',
  },
  'zh-ko': {
    from: 'zh', home: '首页', learns: 'ko', word: '나', wordLang: 'ko', icon: 'art/me.svg', sound: 'sound/na.mp3',
    title: '学韩语', note: { zh: '韩语，写给说中文的人', sv: 'Koreanska för dig som talar kinesiska', en: 'Korean, for Chinese speakers' },
    before: '韩剧里的女主角哭着说中文，那很可能就是', after: '。', meaning: '我', press: '按一下 나，听发音',
    go: '开始学韩语', book: '晚安，少一个字', chapter: 'one-syllable-short/',
    chapters: ['热的床', '没有人的频率', '最后一个学生', '萝卜印章', '十个字母', '没有声音的故事', '鱼饵', '第二个字', '少了的那个字'],
    line: '江晚会说一句完美的韩语，却不知道是什么意思。电话那头的老人只听了一个字，就知道她在撒谎。',
  },
  'zh-es': {
    from: 'zh', home: '首页', learns: 'es', word: 'casa', wordLang: 'es', icon: 'art/house.svg', sound: 'sound/casa.mp3',
    title: '学西班牙语', note: { zh: '西班牙语，写给说中文的人', sv: 'Spanska för dig som talar kinesiska', en: 'Spanish, for Chinese speakers' },
    before: '一个陌生人把海边的', after: '留给了我。', meaning: '房子', press: '按一下 casa，听发音',
    go: '开始学西班牙语', book: '另一层意思', chapter: 'ling-yi-ceng-yisi/',
    chapters: ['困了的姑娘', '第四个房间', '树会掉的东西', '坏天气', '油漆下面的名字', '请坐', '一个怕风，一个靠风', '两种等法', '再读一遍'],
    line: '一个陌生人留给谭思一座房子，一把钥匙，和十行空着的填字游戏。每个答案，都有两层意思。',
  },
  'zh-fr': {
    from: 'zh', home: '首页', learns: 'fr', word: 'mère', wordLang: 'fr', icon: 'art/mother.svg', sound: 'sound/mere.mp3',
    title: '学法语', note: { zh: '法语，写给说中文的人', sv: 'Franska för dig som talar kinesiska', en: 'French, for Chinese speakers' },
    before: '我', after: '不会说法语。', meaning: '妈妈', press: '按一下 mère，听发音',
    go: '开始学法语', book: '听不见的字母', chapter: 'ting-bu-jian-de-zi-mu/',
    chapters: ['墨水', '面包和松树', '十一个幽灵', '印章', '第三个座位', '全村的人', '钥匙在外面', '白', '早饭'],
    line: '一座沉在湖底的村子，十份听写，一个谁也听不见的字母。内尔的工作是挑错，直到她发现一个有人故意写下的错。',
  },
  'zh-it': {
    from: 'zh', home: '首页', learns: 'it', word: 'voce', wordLang: 'it', icon: 'art/voice.svg', sound: 'sound/voce.mp3',
    title: '学意大利语', note: { zh: '意大利语，写给说中文的人', sv: 'Italienska för dig som talar kinesiska', en: 'Italian, for Chinese speakers' },
    before: '磁带里有一个', after: '在唱歌。', meaning: '声音', press: '按一下 voce，听发音',
    go: '开始学意大利语', book: '停半拍', chapter: 'ting-ban-pai/',
    chapters: ['我是困', '一根头发', '晚上八点', '他不渴', '月亮一样大的球', '没有生过火的壁炉', '半拍', '外婆的桌子', '两个 m'],
    line: '一盘没有寄件人的旧磁带。唱歌的女人说意大利语，笑着的小孩说温州话。她认得那个笑声，那是她自己。',
  },
  'zh-sv': {
    from: 'zh', home: '首页', learns: 'sv', word: 'vägg', wordLang: 'sv', icon: 'art/wall.svg', sound: 'sound/vagg.mp3',
    title: '学瑞典语', note: { zh: '瑞典语，写给说中文的人', sv: 'Svenska för dig som talar kinesiska', en: 'Swedish, for Chinese speakers' },
    before: '有个女人走进了 ', after: ' 里。', meaning: '墙', press: '按一下 vägg，听听发音',
    go: '开始学瑞典语', book: '她走进了墙里', chapter: 'ta-zou-jin-le-qiang-li/',
    line: '三十年前，一个女人走进了墙里，没有一个人去看一眼那面墙。直到来了一位不会说瑞典语的广州调音师。',
  },
  'zh-de': {
    from: 'zh', home: '首页', learns: 'de', word: 'Schlüssel', wordLang: 'de', icon: 'art/icon.svg', sound: 'sound/schluessel.mp3',
    title: '学德语', note: { zh: '德语，写给说中文的人', sv: 'Tyska för dig som talar kinesiska', en: 'German, for Chinese speakers' },
    before: '妈妈送过我一把 ', after: '，它什么锁也打不开。', meaning: '钥匙', press: '按一下 Schlüssel，听听发音',
    go: '开始学德语', book: '最后一个词', chapter: 'zui-hou-yi-ge-ci/',
    chapters: ['八十人的早饭', '不卖', '死了的电话', '布谷鸟', '大雪封山', '酸黄瓜后面', '开，还是关', '四分钟', '最后一个词'],
    line: '十盘磁带，每句话都少了最后一个词。可是半夜，在锁着的房间里，有人把它说了出来。',
  },
  'zh-pt': {
    from: 'zh', home: '首页', learns: 'pt', word: 'café', wordLang: 'pt-BR', icon: 'art/coffee.svg', sound: 'sound/cafe.mp3',
    title: '学葡萄牙语', note: { zh: '葡萄牙语，写给说中文的人', sv: 'Portugisiska för dig som talar kinesiska', en: 'Portuguese, for Chinese speakers' },
    before: '我的工作是喝', after: '。', meaning: '咖啡', press: '按一下 café，听发音',
    go: '开始学葡萄牙语', book: '第四十号咖啡', chapter: 'coffee-forty/',
    chapters: ['两个谢谢', '十二个名字', '第二天', '晚了一天', '她的名字', '杀', '袖子', '谁关了灯', '余味'],
    line: '一袋从巴西寄来的咖啡，煮法只有外婆知道。袋子里藏着一张四十年前的纸条：救命，我还活着。',
  },
  'zh-ru': {
    from: 'zh', home: '首页', learns: 'ru', word: 'часы', wordLang: 'ru', icon: 'art/clock.svg', sound: 'sound/chasy.mp3',
    title: '学俄语', note: { zh: '俄语，写给说中文的人', sv: 'Ryska för dig som talar kinesiska', en: 'Russian, for Chinese speakers' },
    before: '我修', after: '。祖传的手艺，祖传的穷。', meaning: '钟表', press: '按一下 часы，听发音',
    go: '开始学俄语', book: '慢五个小时', chapter: 'man-wu-ge-xiaoshi/',
    chapters: ['隔壁的人', '墙上的旧钟', '两分钟', '甜的茶', '最后一节车厢', '红色的把手', '九百公里', '冰会唱歌', '刚刚好'],
    line: '我妈的墙上挂着一块表，二十五年了，一直慢五个小时。那天，它停了。里面有一行俄文。',
  },
  'zh-sw': {
    from: 'zh', home: '首页', learns: 'sw', word: 'taa', wordLang: 'sw', icon: 'art/taa.svg', sound: 'sound/taa.mp3',
    title: '学斯瓦希里语', note: { zh: '斯瓦希里语，写给说中文的人', sv: 'Swahili för dig som talar kinesiska', en: 'Swahili, for Chinese speakers' },
    before: '客店门前挂着一盏绿色的大 ', after: '，没有亮。', meaning: '灯', press: '按一下 taa，听听发音',
    go: '开始学斯瓦希里语', book: '还没有', chapter: 'hai-mei-you/',
    chapters: ['差六个钟头', '橘子酱', '冷了，热了', '有轮子的鸟', '河里面', '我还在', '螃蟹', '第十个钟头', '还'],
    line: '她去非洲的一座小岛上签一张死亡证明。人死了吗？岛上的人只回答她一个词：还没有。',
  },
  'sw-en': {
    from: 'sw', home: 'Mwanzo', learns: 'en', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: 'Jifunze Kiingereza', note: { zh: '英语，写给说斯瓦希里语的人', sv: 'Engelska för dig som talar swahili', en: 'English, for Swahili speakers', sw: 'Kwa wanaozungumza Kiswahili' },
    before: 'Aliweka ', after: ' mbele yangu.', meaning: 'ufunguo', press: 'Bonyeza key usikilize',
    go: 'Anza Kiingereza', book: 'Simu ya Usiku wa Manane', chapter: 'simu-ya-usiku-wa-manane/',
    chapters: ['Nyayo zilizolowa', 'Dakika tano', 'Madaftari ishirini', 'Mama', 'Mvulana wa jirani', 'Barua ukutani', 'Gharama', 'Mtu wa nje', 'Fungua mlango'],
    line: 'Baba yake alitoweka miaka ishirini iliyopita. Usiku huu, saa sita, anapiga simu.',
  },
  'sw-zh': {
    from: 'sw', home: 'Mwanzo', learns: 'zh', word: 'gāngqín', above: '钢琴', aboveLang: 'zh-Hans', wordLang: 'zh-Latn', icon: 'art/piano.svg', sound: 'sound/gangqin.mp3',
    title: 'Jifunze Kichina', note: { zh: '中文，写给说斯瓦希里语的人', sv: 'Kinesiska för dig som talar swahili', en: 'Chinese, for Swahili speakers', sw: 'Kwa wanaozungumza Kiswahili' },
    before: 'Mtu fulani alirekebisha ', after: ' ambayo hakuna aliyeipiga.', meaning: 'piano', press: 'Bonyeza gāngqín usikilize',
    go: 'Anza kujifunza Kichina', book: 'Toni ya Kwanza', chapter: 'toni-ya-kwanza/',
    chapters: ['Taa Saba', 'Karakana ya Baba', 'Nota Ileile', 'Bwana Wu', 'Kibanda cha Bustani', 'Kaseti', 'Barua', 'Tarehe Kumi na Tatu', 'Washa Taa'],
    line: 'Hakuna aliyeigusa piano kwa miaka ishirini. Hata hivyo imetoka kurekebishwa. Ni nota nne tu zilizo na kosa.',
  },
  'it-zh': {
    from: 'it', home: 'Home', learns: 'zh', word: 'gāngqín', above: '钢琴', aboveLang: 'zh-Hans', wordLang: 'zh-Latn', icon: 'art/piano.svg', sound: 'sound/gangqin.mp3',
    title: 'Impara il cinese', note: { zh: '中文，写给说意大利语的人', sv: 'Kinesiska för dig som talar italienska', en: 'Chinese, for Italian speakers', it: 'Per chi parla italiano' },
    before: 'Qualcuno aveva accordato il ', after: ' che nessuno suonava mai.', meaning: 'pianoforte', press: 'Premi gāngqín e ascolta',
    go: 'Inizia a imparare il cinese', book: 'Il primo tono', chapter: 'il-primo-tono/',
    chapters: ['Sette lanterne', 'Il laboratorio di papà', 'La stessa nota', 'Il signor Wu', 'La casetta nell’orto', 'Il nastro', 'Le lettere', 'Il tredici', 'Accendi la luce'],
    line: 'Nessuno tocca il pianoforte da vent’anni. Eppure è appena stato accordato. Solo quattro note sono sbagliate.',
  },
  'ja-en': {
    from: 'ja', home: 'ホーム', learns: 'en', word: 'key', wordLang: 'en', icon: 'art/icon.svg', sound: 'sound/key.mp3',
    title: '英語を学ぶ', note: { zh: '英语，写给说日语的人', sv: 'Engelska för dig som talar japanska', en: 'English, for Japanese speakers', ja: '日本語を話す人のために' },
    before: '彼は私の前に', after: 'をひとつ置いた。', meaning: '鍵', press: 'key を押して、聞いてみましょう',
    go: '英語をはじめる', book: '真夜中の電話', chapter: 'mayonaka-no-denwa/',
    chapters: ['ぬれた足跡', '五分間', '二十冊のノート', '母', '隣の男の子', '塀の中の手紙', '代償', '外にいる男', 'ドアを開けて'],
    line: '父は二十年前に消えた。今夜十二時、その父から電話がかかってくる。',
  },
  'fa-sv': {
    from: 'fa', home: 'خانه', learns: 'sv', word: 'vägg', wordLang: 'sv', icon: 'art/wall.svg', sound: 'sound/vagg.mp3',
    title: 'سوئدی یاد بگیر', note: { zh: '瑞典语，写给说波斯语的人', sv: 'Svenska för dig som talar farsi', en: 'Swedish, for Farsi speakers', fa: 'سوئدی، برای فارسی‌زبانان' },
    before: 'زنی توی ', after: ' رفت.', meaning: 'دیوار', press: 'برای شنیدن روی vägg بزن',
    go: 'یادگیری سوئدی را شروع کن', book: 'راه یا دیوار', chapter: 'rah-ya-divar/',
    chapters: ['ممنون', 'منفی بیست و دو، توت‌فرنگی', 'اردک', 'ساعت نوزده', 'یک تپه، دو تپه', 'بابانوئل به دکتر می‌رسد', 'لا، ساعت دو و ده دقیقه', 'نفس', 'راه'],
    line: 'سی سال پیش زنی توی دیوار رفت و هیچ‌کس به دیوار نگاه نکرد. نوا که پیانو کوک می‌کند و سوئدی نمی‌داند، چیزی را می‌شنود که هیچ سوئدی‌ای نشنیده است.',
  },
};

export const T = {
  zh: {
    share: '分享给朋友', copied: '链接已复制',
    costs: '第二章到第十章的价格是 {price}。', orderMine: '你的测试订单', orderLink: '购买第二章到第十章', orderT: '购买第二章到第十章', orderTest: '这只是测试：不会收钱，也请不要填写任何银行卡信息。假装付款以后，第二章到第十章就会打开。', country: '你从哪个国家或地区付款？', ways: '付款方式', card: '银行卡', toPay: '去付款（测试）', payTest: '这只是测试，不会收钱。', payP: '正式开放以后，你会在这里用{way}付款。现在请选一种结果。', payCard: '正式开放以后，你会在这里用银行卡付款。现在请选一种结果。', payYes: '假装付款成功', payNo: '假装取消付款', payDone: '测试付款成功，没有收钱。第二章到第十章已经打开。', payStopped: '付款已取消，没有保存订单。', orderSaved: '你用测试付款买了这本书：{way}，{country}。', orderDrop: '删除测试订单，重新锁上章节',
    ask: '像特工一样，快速学外语', pitch: '特工就是这样学外语的吗？他们不肯说。你只管读一个让人放不下的故事。新单词一个一个悄悄出现，不知不觉，你就学会了。就像特工一样。',
    speak: '我会说', learn: '我想学', coming: '即将推出', pick: '请选择', same: '请选两种不同的语言。', request: '免费得到第一章', notYet: '这本书还没有。我们会为你写第一章，免费读。写好后，我们会发邮件告诉你。', pair: '{learns}（写给说{reads}的人）',
    registerWish: '注册以后，我们会为你写第一章：{pair}。免费读，写好后发邮件告诉你。', requestsT: '为你写的第一章', requestsP: '我们会为你写第一章，免费读。写好后，我们会发邮件告诉你。', noRequests: '现在没有正在为你写的章节。', takeBack: '取消', another: '选择语言', signIn: '登录', signOut: '退出登录', account: '账号', books: '我的书', bought: '已购买', goOn: '继续读第 {n} 章', openBook: '打开这本书', shelfP: '一个账号可以学所有语言。每本书单独购买，{price}。', menu: '网站语言', other: '选择另一种想学的语言', elsewhere: '用其他语言写的书',
    preview: '这是预览版：不会真的注册账号，填写的内容不会发送，也不会保存。', previewCode: '预览版不发邮件，随便填六个数字就行。',
    registerT: '注册', registerP: '有了账号，在你的每一部手机和电脑上，网站都记得你在读哪本书。', registerAll: '注册以后，第一章免费读。第二章到第十章的价格是 {price}。', again: '再试一次', email: '邮箱', password: '密码', newPassword: '新密码', rule: '至少 8 个字符',
    show: '显示', hide: '隐藏', agree: '我已阅读隐私说明，同意把我的资料保存在瑞典，并且我已满 16 岁，或已得到父母同意。', readPrivacy: '阅读隐私说明', register: '注册', have: '已经有账号了？', none: '还没有账号？',
    signInT: '登录', forgot: '忘记密码？',
    codeT: '输入验证码', codeP: '我们给 {email} 发了一封邮件，里面有六位数字的验证码。', code: '验证码', confirm: '确认', resend: '重新发送', resendIn: '{s} 秒后可以重新发送', resent: '新的验证码已发送。',
    codeHelp: '没收到？看看垃圾邮件。如果这个邮箱已经注册过，就不会收到验证码，请直接登录。', codePReset: '如果 {email} 已经注册过，你会收到一封邮件，里面有六位数字的验证码。', codeHelpReset: '没收到？看看垃圾邮件，也请检查邮箱有没有写错。还没有注册过的邮箱不会收到验证码。',
    forgotT: '重设密码', forgotP: '填写注册时用的邮箱，我们会把验证码发给你。', send: '发送验证码', newT: '设置新密码', save: '保存新密码', saved: '新密码已保存。',
    chapter1: '免费读第一章', rest: '后面的九章还没有开放。',
    accountP: '你用 {email} 登录。', changePw: '更改密码', del: '删除账号', delP: '账号和邮箱会被永久删除，无法恢复。', delYes: '永久删除账号', cancel: '取消', deleted: '账号已删除。',
    about: '关于', voices: '电脑语音', speech: '语音识别的训练数据', privacy: '隐私说明', back: '返回', wait: '请稍等…',
    err: { email: '请填写完整的邮箱，例如 name@example.com。', short: '密码至少要有 8 个字符。', agree: '请先勾选同意，才能注册。', code: '验证码是六位数字。', invalid_credentials: '邮箱或密码不对。', otp_expired: '验证码不对，或者已经过期。请重新发送一个。', weak_password: '这个密码太容易被猜到，请换一个更长的。', same_password: '新密码不能和旧密码一样。', too_many_requests: '我们最多同时为你写两章。请先取消一个，或者等写好以后再选。', limit: '尝试的次数太多了，请过几分钟再试。', network: '连不上服务器。请检查网络，再试一次。', other: '没有成功。请再试一次。' },
    policy: [['我们保存什么', '你的邮箱、你选的语言，以及注册和登录的时间。如果你试用订购功能，还会保存你选的国家或地区和付款方式。密码经过加密处理，我们看不到。登录服务还会记录 IP 地址，用来防止盗用账号。我们也会保存你在每本书里最后打开的章节。'],
      ['你的学习记录', '如果你登录后阅读我们的书，我们会在你的账号里保存哪些词、发音和句子对你来说比较难、你答对的次数，以及你什么时候掌握了它们。你可以在每一章的最后查看并删除这份记录。删除账号时，它也会一起删除。登录后，我们会问你这个浏览器里之前的练习是不是你做的。只有你回答“是”，才会加到你的账号里。'],
      ['用来做什么', '只用来让你登录、重设密码，以及在你选的语言有新章节时通知你。我们不发广告，也不出售你的资料。学习记录只用来给你安排合适的练习。'],
      ['我们为什么可以使用这些资料', '我们需要你的邮箱和密码来为你建立账号，需要你的选择和学习记录来提供书和合适的练习。这是我们与你之间的约定（GDPR 第 6 条第 1 款 b 项）。没有邮箱，我们无法建立账号。我们保存 IP 地址，是因为保护账号和网站是我们的正当利益（第 6 条第 1 款 f 项）。'],
      ['存在哪里', '资料保存在瑞典斯德哥尔摩的服务器上，由 Supabase 公司代为处理。如果你在中国，这意味着你的邮箱会传到境外。我们的网页和邮件由 Hostinger 公司（塞浦路斯，欧盟）发送，它能看到每位访客的 IP 地址，它的网络在许多国家都有服务器。如果你从我们的旧网址进来，美国的 GitHub 也会看到。这些公司如果在欧盟以外处理资料，须遵守欧盟的数据保护标准合同。'],
      ['留在你手机里的', '每个单词的复习日期只保存在你自己的浏览器里。你说话的录音不会离开你的设备。我们不使用 cookie，不放广告，也不跟踪访客。浏览器里只保存网站需要的内容：你的登录状态、语言、所读的书和练习。'],
      ['保存多久', '你的账号和学习记录会一直保存，直到你删除。如果你一直没有输入邮件里的验证码，我们会在 30 天后删除这次注册。如果你三年没有使用账号，我们会发邮件给你，没有收到回复就会删除账号。服务器上的技术日志最多可能保存一年。'],
      ['你的权利', '你可以随时在“账号”里删除账号，资料也会一起删除。你也可以要求查看或更正自己的资料。“账号”页面上还有一个按钮，可以下载你的资料。你可以要求我们限制使用你的资料，也可以反对我们使用。请写信到下面的地址，我们会在一个月内答复。你也可以随时向你所在国家或地区的数据保护机构投诉；在瑞典是 Integritetsskyddsmyndigheten（IMY）。']],
    who: 'Mipika 由此人运营，并由其对你的个人资料负责。', dl: '下载我的资料', contact: '联系方式', noContact: '网站开放之前会在这里写上联系方式。',
  },
  sv: {
    share: 'Dela med en vän', copied: 'Länken är kopierad',
    costs: 'Kapitel 2 till 10 kostar {price}.', orderMine: 'Ditt testköp', orderLink: 'Köp kapitel 2 till 10', orderT: 'Köp kapitel 2 till 10', orderTest: 'Det här är ett test. Inga pengar dras, och du ska inte skriva in några kortuppgifter. När du har låtsats betala öppnas kapitel 2 till 10.', country: 'Vilket land betalar du från?', ways: 'Så vill du betala', card: 'Kort', toPay: 'Till betalningen (test)', payTest: 'Det här är ett test. Inga pengar dras.', payP: 'När boken säljs på riktigt betalar du här med {way}. Välj nu vad som ska hända i testet.', payCard: 'När boken säljs på riktigt betalar du här med kort. Välj nu vad som ska hända i testet.', payYes: 'Låtsas att jag betalade', payNo: 'Låtsas att jag ångrade mig', payDone: 'Testköpet är klart. Inga pengar drogs. Nu är kapitel 2 till 10 öppna.', payStopped: 'Köpet avbröts. Inget sparades.', orderSaved: 'Du har köpt boken i testet: {way}, {country}.', orderDrop: 'Ta bort testköpet och lås kapitlen igen',
    ask: 'Lär dig språk snabbt, som en spion', pitch: 'Är det så här spioner lär sig språk? Det vill de inte säga. Du bara läser en berättelse som du inte kan lägga ifrån dig. Nya ord smyger sig in, ett i taget, och du lär dig dem utan att märka det. Precis som en spion.',
    speak: 'Jag talar', learn: 'Jag vill lära mig', coming: 'Kommer snart', pick: 'Välj språk', same: 'Välj två olika språk.', request: 'Få första kapitlet gratis', notYet: 'Den boken finns inte än. Vi skriver det första kapitlet åt dig, gratis, och mejlar dig när det är klart.', pair: '{learns} för dig som talar {reads}',
    registerWish: 'Skapa ett konto, så skriver vi det första kapitlet åt dig: {pair}. Det är gratis, och vi mejlar dig när det är klart.', requestsT: 'Kapitel på gång', requestsP: 'Vi skriver det första kapitlet åt dig, gratis, och mejlar dig när det är klart.', noRequests: 'Inget kapitel är på gång åt dig just nu.', takeBack: 'Ta bort', another: 'Välj språk', signIn: 'Logga in', signOut: 'Logga ut', account: 'Konto', books: 'Mina böcker', bought: 'Köpt', goOn: 'Fortsätt med kapitel {n}', openBook: 'Öppna boken', shelfP: 'Ett konto för alla dina språk. Du köper varje bok för sig, {price}.', menu: 'Sidans språk', other: 'Välj ett annat språk att lära dig', elsewhere: 'Böcker på andra språk',
    preview: 'Det här är en förhandsvisning. Inget konto skapas, och det du skriver skickas eller sparas inte.', previewCode: 'Förhandsvisningen skickar ingen e-post. Skriv sex valfria siffror.',
    registerT: 'Skapa konto', registerP: 'Med ett konto minns sidan vilken bok du läser, på alla dina telefoner och datorer.', registerAll: 'Med ett konto läser du kapitel 1 gratis. Kapitel 2 till 10 kostar {price}.', again: 'Försök igen', email: 'E-post', password: 'Lösenord', newPassword: 'Nytt lösenord', rule: 'Minst 8 tecken',
    show: 'Visa', hide: 'Dölj', agree: 'Jag har läst integritetstexten och är minst 16 år eller har en förälders tillåtelse.', readPrivacy: 'Läs integritetstexten', register: 'Skapa konto', have: 'Har du redan ett konto?', none: 'Har du inget konto?',
    signInT: 'Logga in', forgot: 'Glömt lösenordet?',
    codeT: 'Skriv in koden', codeP: 'Vi har skickat ett mejl till {email} med en kod på sex siffror.', code: 'Kod', confirm: 'Bekräfta', resend: 'Skicka en ny kod', resendIn: 'Du kan skicka en ny kod om {s} s', resent: 'En ny kod är skickad.',
    codeHelp: 'Kom det inget? Titta i skräpposten. Om adressen redan har ett konto skickas ingen kod. Logga in i stället.', codePReset: 'Om {email} har ett konto får du ett mejl med en kod på sex siffror.', codeHelpReset: 'Kom det inget? Titta i skräpposten och kolla att adressen är rätt. Adresser utan konto får ingen kod.',
    forgotT: 'Byt lösenord', forgotP: 'Skriv adressen du skapade kontot med, så skickar vi en kod dit.', send: 'Skicka koden', newT: 'Välj ett nytt lösenord', save: 'Spara nytt lösenord', saved: 'Det nya lösenordet är sparat.',
    chapter1: 'Läs kapitel 1 gratis', rest: 'De nio andra kapitlen är inte öppna än.',
    accountP: 'Du är inloggad som {email}.', changePw: 'Byt lösenord', del: 'Ta bort kontot', delP: 'Kontot och e-postadressen tas bort för alltid och kan inte återställas.', delYes: 'Ta bort kontot för alltid', cancel: 'Avbryt', deleted: 'Kontot är borttaget.',
    about: 'Om sidan', voices: 'Datorröster', speech: 'Taligenkänningen är tränad på', privacy: 'Integritet', back: 'Tillbaka', wait: 'Vänta lite…',
    err: { email: 'Skriv hela e-postadressen, till exempel namn@example.com.', short: 'Lösenordet måste ha minst 8 tecken.', agree: 'Kryssa i rutan för att skapa ett konto.', code: 'Koden har sex siffror.', invalid_credentials: 'Fel e-post eller lösenord.', otp_expired: 'Koden är fel eller för gammal. Skicka en ny.', weak_password: 'Lösenordet är för lätt att gissa. Välj ett längre.', same_password: 'Det nya lösenordet måste skilja sig från det gamla.', too_many_requests: 'Vi skriver högst två kapitel åt dig samtidigt. Ta bort ett, eller vänta tills ett är klart.', limit: 'Det blev för många försök. Vänta några minuter och försök igen.', network: 'Det går inte att nå servern. Kontrollera nätet och försök igen.', other: 'Det gick inte. Försök igen.' },
    policy: [['Det här sparar vi', 'Din e-postadress, språken du valt och när du skapade kontot och loggade in. Om du provar att beställa sparas också landet och betalsättet du valde. Lösenordet sparas bara i krypterad form, så vi kan inte se det. Inloggningstjänsten sparar också IP-adresser för att skydda kontona. Vi sparar också vilket kapitel du öppnade senast i varje bok.'],
      ['Din övning i böckerna', 'När du är inloggad och läser våra böcker sparar vi i ditt konto vilka ord, ljud och meningar du tycker är svåra, hur ofta du får rätt och när du har lärt dig dem. Du kan se och radera det i slutet av varje kapitel. Det försvinner också om du raderar kontot. När du har loggat in frågar vi om tidigare övning i den här webbläsaren är din. Den läggs till i ditt konto bara om du svarar ja.'],
      ['Vad det används till', 'Bara till att logga in dig, byta lösenord och mejla dig när kapitel på språk du valt är klara. Vi skickar ingen reklam och säljer inga uppgifter. Det vi sparar om din övning används bara till att ge dig rätt övning.'],
      ['Därför får vi använda uppgifterna', 'Vi behöver din e-postadress och ditt lösenord för att ge dig ett konto, och dina val och din övning för att ge dig böckerna och rätt övningar. Det är vårt avtal med dig (GDPR, artikel 6.1 b). Utan e-postadress kan vi inte skapa något konto. Vi sparar IP-adresser för att vi har ett berättigat intresse av att skydda kontona och sidan (artikel 6.1 f).'],
      ['Var det finns', 'På en server i Stockholm. Företaget Supabase sköter den åt oss. Våra sidor och mejl skickas av företaget Hostinger (Cypern, EU), som ser varje besökares IP-adress. Deras nät har servrar i många länder. Kommer du via vår gamla adress ser även GitHub i USA den. Om företagen hanterar uppgifter utanför EU sker det enligt EU:s standardavtal för dataskydd.'],
      ['Det som stannar hos dig', 'Datumen för när du ska repetera orden sparas bara i din egen webbläsare. Inspelningar av din röst lämnar aldrig din telefon eller dator. Vi använder inga kakor, ingen reklam och ingen spårning av besökare. Webbläsaren sparar bara det som sidan behöver: din inloggning, ditt språk, din bok och din övning.'],
      ['Så länge sparar vi', 'Ditt konto och din övning finns kvar tills du raderar dem. Om du aldrig skriver in koden från vårt mejl raderar vi registreringen efter 30 dagar. Om du inte har använt kontot på tre år mejlar vi dig, och raderar det om du inte svarar. Tekniska loggar på servrarna kan sparas i upp till ett år.'],
      ['Dina rättigheter', 'Du kan ta bort kontot när du vill under Konto, och då försvinner uppgifterna. Du kan också be att få se eller rätta dem, och klaga hos Integritetsskyddsmyndigheten. På sidan Konto finns också en knapp som laddar ner dina uppgifter. Du kan be oss att begränsa hur vi använder uppgifterna, eller invända mot det. Skriv till adressen nedan, så svarar vi inom en månad. Bor du i ett annat land kan du klaga hos dataskyddsmyndigheten där.']],
    who: 'Den här personen driver Mipika och är ansvarig för dina uppgifter.', dl: 'Ladda ner mina uppgifter', contact: 'Kontakt', noContact: 'Kontaktuppgifter läggs till här innan sidan öppnas.',
  },
  en: {
    share: 'Share with a friend', copied: 'Link copied',
    costs: 'Chapters 2 to 10 cost {price}.', orderMine: 'Your test purchase', orderLink: 'Buy chapters 2 to 10', orderT: 'Buy chapters 2 to 10', orderTest: 'This is a test. No money is taken, and you should not enter any card details. Once you have pretended to pay, chapters 2 to 10 open.', country: 'Which country do you pay from?', ways: 'How you want to pay', card: 'Card', toPay: 'Go to payment (test)', payTest: 'This is a test. No money is taken.', payP: 'When the book is really for sale, you will pay here with {way}. For now, choose what happens in the test.', payCard: 'When the book is really for sale, you will pay here by card. For now, choose what happens in the test.', payYes: 'Pretend I paid', payNo: 'Pretend I cancelled', payDone: 'Your test purchase is done. No money was taken. Chapters 2 to 10 are now open.', payStopped: 'The purchase was cancelled. Nothing was saved.', orderSaved: 'You bought this book in the test: {way}, {country}.', orderDrop: 'Remove the test purchase and lock the chapters again',
    ask: 'Learn a language fast, like a spy', pitch: 'Is this how spies learn languages? They won’t say. You just read a story you can’t put down. New words slip in one at a time, and you learn them without noticing. Just like a spy.',
    speak: 'I speak', learn: 'I want to learn', coming: 'Coming soon', pick: 'Choose', same: 'Choose two different languages.', request: 'Get chapter one free', notYet: 'We do not have that book yet. We will make the first chapter for you, free, and email you when it is ready.', pair: '{learns} for {reads} speakers',
    registerWish: 'Register, and we will make the first chapter for you: {pair}. It is free, and we will email you when it is ready.', requestsT: 'Chapters on the way', requestsP: 'We are making the first chapter for you, free, and will email you when it is ready.', noRequests: 'No chapter is on its way to you right now.', takeBack: 'Remove', another: 'Choose languages', signIn: 'Sign in', signOut: 'Sign out', account: 'Account', books: 'My books', bought: 'Bought', goOn: 'Continue with chapter {n}', openBook: 'Open the book', shelfP: 'One account for all your languages. You buy each book separately, {price}.', menu: 'Site language', other: 'Choose another language to learn', elsewhere: 'Books in other languages',
    preview: 'This is a preview. No account is created, and what you type is not sent or saved.', previewCode: 'The preview sends no email. Type any six digits.',
    registerT: 'Register', registerP: 'With an account the site remembers which book you are reading, on every phone and computer you use.', registerAll: 'With an account you read chapter 1 free. Chapters 2 to 10 cost {price}.', again: 'Try again', email: 'Email', password: 'Password', newPassword: 'New password', rule: 'At least 8 characters',
    show: 'Show', hide: 'Hide', agree: 'I have read the privacy text, and I am at least 16 years old or have a parent’s permission.', readPrivacy: 'Read the privacy text', register: 'Register', have: 'Already have an account?', none: 'No account yet?',
    signInT: 'Sign in', forgot: 'Forgot your password?',
    codeT: 'Enter the code', codeP: 'We sent an email to {email} with a six-digit code.', code: 'Code', confirm: 'Confirm', resend: 'Send a new code', resendIn: 'You can send a new code in {s} s', resent: 'A new code is on its way.',
    codeHelp: 'Nothing there? Look in your spam folder. If this address already has an account, no code is sent. Sign in instead.', codePReset: 'If {email} has an account, you will get an email with a six-digit code.', codeHelpReset: 'Nothing there? Look in your spam folder, and check the address. An address without an account gets no code.',
    forgotT: 'Change your password', forgotP: 'Enter the address you registered with and we will send a code there.', send: 'Send the code', newT: 'Choose a new password', save: 'Save new password', saved: 'Your new password is saved.',
    chapter1: 'Read chapter 1 free', rest: 'The other nine chapters are not open yet.',
    accountP: 'You are signed in as {email}.', changePw: 'Change password', del: 'Delete account', delP: 'Your account and email address are deleted for good and cannot be brought back.', delYes: 'Delete account for good', cancel: 'Cancel', deleted: 'Your account is deleted.',
    about: 'About', voices: 'Computer voices', speech: 'The speech check was trained on', privacy: 'Privacy', back: 'Back', wait: 'One moment…',
    err: { email: 'Enter your whole email address, such as name@example.com.', short: 'The password needs at least 8 characters.', agree: 'Tick the box to register.', code: 'The code has six digits.', invalid_credentials: 'Wrong email or password.', otp_expired: 'That code is wrong or too old. Send a new one.', weak_password: 'That password is too easy to guess. Choose a longer one.', same_password: 'The new password must differ from the old one.', too_many_requests: 'We make at most two chapters for you at a time. Remove one, or wait until one is ready.', limit: 'Too many tries. Wait a few minutes and try again.', network: 'The server cannot be reached. Check your connection and try again.', other: 'That did not work. Try again.' },
    policy: [['What we keep', 'Your email address, the languages you chose, and when you registered and signed in. If you try ordering, also the country and way to pay you chose. Your password is stored only in scrambled form, so we cannot see it. The sign-in service also keeps IP addresses to protect accounts. We also keep which chapter you opened last in each book.'],
      ['Your practice in the books', 'When you are signed in and read our books, we save in your account which words, sounds and sentences you find hard, how often you get them right and when you have mastered them. You can see and delete this at the end of every chapter. It also disappears if you delete your account. When you sign in, we ask if earlier practice in this browser is yours. It is added to your account only if you say yes.'],
      ['What it is for', 'Only to sign you in, change your password and email you when chapters in languages you chose are ready. We send no advertising and sell no data. What we save about your practice is used only to give you the right practice.'],
      ['Why we may use your data', 'We need your email address and password to give you an account, and your choices and your practice to give you the books and the right exercises. That is our agreement with you (GDPR, Article 6.1 b). Without an email address we cannot make an account. We keep IP addresses because we have a legitimate interest in protecting the accounts and the site (Article 6.1 f).'],
      ['Where it is', 'On a server in Stockholm, Sweden, run for us by the company Supabase. If you live in China, this means your email address leaves the country. Our pages and emails are sent by the company Hostinger (Cyprus, EU), which sees the IP address of every visitor. Its network has servers in many countries. If you come through our old address, GitHub in the USA sees it too. If these companies handle data outside the EU, they do so under the EU’s standard contracts for data protection.'],
      ['What stays with you', 'The dates for reviewing your words are kept only in your own browser. Recordings of your voice never leave your device. We use no cookies, no advertising and no tracking of visitors. Your browser keeps only what the site needs: your sign-in, your language, your book and your practice.'],
      ['How long we keep it', 'Your account and your practice stay until you delete them. If you never enter the code from our email, we delete the registration after 30 days. If you have not used your account for three years, we email you, and delete it if you do not answer. Technical logs on the servers can be kept for up to one year.'],
      ['Your rights', 'You can delete your account at any time under Account, and the data goes with it. You can also ask to see or correct it. The Account page also has a button that downloads your data. You can ask us to limit how we use your data, or object to it. Write to the address below, and we answer within one month. You can always complain to the data protection authority in the country where you live. In Sweden it is Integritetsskyddsmyndigheten (IMY).']],
    who: 'This person runs Mipika and is responsible for your data.', dl: 'Download my data', contact: 'Contact', noContact: 'Contact details will be added here before the site opens.',
  },
};
