// The quiet line with the order number in every bought chapter (jerry, 2027-01-02). read.js and children-read.js add it when a chapter is opened; the chapter files in the storage do not contain it.
// The number is worked out from the account and the book, in the browser, every time: nothing new is stored, and it says nothing about the reader. The owner finds the account of a number with supabase/order-number.sql, which must work it out in the same way.
import { HTML_LANG, RTL, textLang } from './text.js?v=133';

export const ORDER_WORDS = { ar: 'رقم الطلب', bn: 'অর্ডার নম্বর', cs: 'Číslo objednávky', da: 'Ordrenummer', de: 'Bestellnummer', el: 'Αριθμός παραγγελίας', en: 'Order number', es: 'Número de pedido', fa: 'شمارهٔ سفارش', fi: 'Tilausnumero', fil: 'Numero ng order', fr: 'Numéro de commande', he: 'מספר הזמנה', hi: 'ऑर्डर नंबर', hu: 'Rendelésszám', id: 'Nomor pesanan', it: 'Numero d’ordine', ja: '注文番号', ko: '주문 번호', ms: 'Nombor pesanan', nl: 'Bestelnummer', no: 'Ordrenummer', pl: 'Numer zamówienia', pt: 'Número do pedido', ro: 'Numărul comenzii', ru: 'Номер заказа', sv: 'Ordernummer', sw: 'Nambari ya oda', th: 'หมายเลขคำสั่งซื้อ', tr: 'Sipariş numarası', uk: 'Номер замовлення', ur: 'آرڈر نمبر', vi: 'Mã đơn hàng', zh: '订单号' };
const account = () => { try { return JSON.parse(localStorage.getItem('learnlanguage-account'))?.user?.id; } catch { return null; } };

// Twelve digits, 1234-5678-9012, always the same for one account and one book. Empty when it can't be worked out: a chapter never waits or fails because of it
export async function orderNumber(book, id = account()) {
  try {
    if (!id) return '';
    const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${id}/${book}`)));
    const n = sum.slice(0, 6).reduce((a, b) => a * 256 + b, 0) % 1e12;
    return String(n).padStart(12, '0').replace(/(?=(?:.{4})+$)(?!^)/g, '-');
  } catch { return ''; }
}
export const orderLine = (number, lang) => { const l = ORDER_WORDS[lang] ? lang : textLang(lang), own = ORDER_WORDS[l] ? l : 'en'; return number && `<span lang="${HTML_LANG[own]}" dir="${RTL.includes(own) ? 'rtl' : 'ltr'}">${ORDER_WORDS[own]} <bdi dir="ltr">${number}</bdi></span>`; };

// Under the chapter's title and at the end of the story; in children's books only at the end. Small, in the page's own soft colour, never between two paragraphs
const LOOK = '<style>.orderNo{margin:-14px 0 26px;font-size:13px;line-height:1.5;letter-spacing:.02em;color:var(--soft,inherit)}.orderNo bdi{font-variant-numeric:tabular-nums;white-space:nowrap}.orderNo.end{margin:28px 0 0;text-align:center}</style>';
export async function withOrder(html, book, from, kids = false) {
  const line = orderLine(await orderNumber(book), from), main = html.indexOf('<main>'), close = html.indexOf('</main>', main);
  if (!line || main < 0 || close < 0) return html;
  const story = html.slice(main, close), title = kids ? -1 : story.indexOf('</h2>'), next = story.indexOf('<p class="next"'), end = next < 0 ? story.length : next, top = title < 0 || title > end ? 0 : title + 5;
  const mark = more => `<div class="orderNo${more}">${line}</div>`;
  return (html.slice(0, main) + (top ? story.slice(0, top) + mark('') + story.slice(top, end) : story.slice(0, end)) + mark(' end') + story.slice(end) + html.slice(close)).replace('</head>', () => LOOK + '</head>');
}
// On the pages where a book is bought: fills the places left for it
export async function fillOrders(root, lang) {
  for (const p of root.querySelectorAll('[data-order]')) { const line = orderLine(await orderNumber(p.dataset.order), lang); if (line) p.innerHTML = line; else p.remove(); }
}
