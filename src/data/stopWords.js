const UZ_STOP_WORDS = [
  'va', 'bilan', 'uchun', 'ham', 'bu', 'shu', 'u', 'o‘sha', "o'sha", 'osha',
  'lekin', 'ammo', 'biroq', 'chunki', 'agar', 'yoki', 'esa', 'deb', 'kabi',
  'singari', 'barcha', 'har', 'bir', 'men', 'sen', 'biz', 'siz', 'ular',
  'uning', 'mening', 'sening', 'bizning', 'sizning', 'ularning', 'edi', 'ekan',
  'bo‘lib', "bo'lib", 'bo‘lgan', "bo'lgan", 'bo‘ladi', "bo'ladi", 'kerak',
  'mumkin', 'yana', 'hali', 'juda', 'eng', 'ko‘p', "ko'p", 'oz', 'kam',
  'boshqa', 'o‘z', "o'z", 'o‘zi', "o'zi", 'haqida', 'orqali', 'qarab', 'tomon',
  'keyin', 'oldin', 'avval', 'so‘ng', "so'ng", 'unda', 'bunda', 'shunda',
  'nima', 'kim', 'qanday', 'qayerda', 'qachon', 'nega', 'yo‘q', "yo'q", 'bor',
  'emas', 'faqat', 'hatto', 'go‘yo', "go'yo", 'balki', 'demak', 'ya’ni', "ya'ni",
  'ва', 'билан', 'учун', 'ҳам', 'бу', 'шу', 'у', 'ўша', 'лекин', 'аммо',
  'бироқ', 'чунки', 'агар', 'ёки', 'эса', 'деб', 'каби', 'барча', 'ҳар', 'бир',
  'мен', 'сен', 'биз', 'сиз', 'улар', 'эди', 'экан', 'бўлиб', 'бўлган', 'керак',
  'мумкин', 'яна', 'жуда', 'энг', 'кўп', 'бошқа', 'ўз', 'ҳақида', 'орқали',
  'кейин', 'олдин', 'аввал', 'сўнг', 'нима', 'ким', 'қандай', 'йўқ', 'бор', 'эмас', 'фақат',
];

const EN_STOP_WORDS = [
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'at', 'by',
  'for', 'with', 'about', 'against', 'between', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
  'on', 'off', 'over', 'under', 'again', 'further', 'once', 'here', 'there',
  'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so',
  'than', 'too', 'very', 'can', 'will', 'just', 'should', 'now', 'is', 'am',
  'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do',
  'does', 'did', 'of', 'as', 'it', 'its', 'this', 'that', 'these', 'those',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her',
  'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'would', 'could',
];

const RU_STOP_WORDS = [
  'и', 'в', 'во', 'не', 'что', 'он', 'на', 'я', 'с', 'со', 'как', 'а', 'то',
  'все', 'она', 'так', 'его', 'но', 'да', 'ты', 'к', 'у', 'же', 'вы', 'за',
  'бы', 'по', 'только', 'ее', 'её', 'мне', 'было', 'вот', 'от', 'меня', 'еще',
  'ещё', 'нет', 'о', 'из', 'ему', 'теперь', 'когда', 'даже', 'ну', 'вдруг',
  'ли', 'если', 'уже', 'или', 'ни', 'быть', 'был', 'него', 'до', 'вас', 'нибудь',
  'опять', 'уж', 'вам', 'ведь', 'там', 'потом', 'себя', 'ничего', 'ей', 'может',
  'они', 'тут', 'где', 'есть', 'надо', 'ней', 'для', 'мы', 'тебя', 'их', 'чем',
  'была', 'сам', 'чтоб', 'без', 'будто', 'чего', 'раз', 'тоже', 'себе', 'под',
  'будет', 'ж', 'тогда', 'кто', 'этот', 'того', 'потому', 'этого', 'какой',
  'совсем', 'ним', 'здесь', 'этом', 'один', 'почти', 'мой', 'тем', 'чтобы',
  'нее', 'неё', 'сейчас', 'были', 'куда', 'зачем', 'всех', 'никогда', 'можно',
  'при', 'наконец', 'два', 'об', 'другой', 'хоть', 'после', 'над', 'больше',
  'тот', 'через', 'эти', 'нас', 'про', 'всего', 'них', 'какая', 'много', 'разве',
  'три', 'эту', 'моя', 'впрочем', 'хорошо', 'свою', 'этой', 'перед', 'иногда',
  'лучше', 'чуть', 'том', 'нельзя', 'такой', 'им', 'более', 'всегда', 'конечно',
  'всю', 'между', 'это', 'как', 'также', 'либо', 'поэтому',
];

export const STOP_WORDS = {
  uz: new Set(UZ_STOP_WORDS),
  en: new Set(EN_STOP_WORDS),
  ru: new Set(RU_STOP_WORDS),
  all: new Set([...UZ_STOP_WORDS, ...EN_STOP_WORDS, ...RU_STOP_WORDS]),
};
