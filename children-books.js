// The children's books that are online. Made by children/oz/shared/site-books.py; don't change it by hand.
const STORY = {
  zh: {"name": "绿野仙踪", "chapters": ["飞起来的房子", "不会走路的稻草人", "铁皮人和狮子", "让人睡着的花", "绿色的城", "西边的女巫", "金帽子和飞猴", "屏风后面的秘密", "飞走的气球", "回家"]},
};
export const BOOKS = ["zh-en", "zh-ja", "zh-ko", "zh-vi", "zh-th", "zh-id", "zh-hi", "zh-ar", "zh-ru", "zh-fr", "zh-de", "zh-es", "zh-it", "zh-pt", "zh-sv", "zh-sw"].map(p => { const [from, learns] = p.split('-'); return { id: p === 'zh-en' ? 'kids-en-oz' : `kids-${p}-oz`, pair: p, from, learns, ...STORY[from] }; });
export const bookOf = id => BOOKS.find(b => b.id === id);
// What the browser remembers for one child: cards won in a chapter, and the last chapter. The first book keeps its older names.
export const cardKey = (child, b, n) => `kid-${child}-${b.id === 'kids-en-oz' ? 'wizard-of-oz' : b.pair + '-oz'}-${n}`, placeKey = (child, b) => b.id === 'kids-en-oz' ? `kid-${child}-at` : `kid-${child}-at-${b.pair}`;
