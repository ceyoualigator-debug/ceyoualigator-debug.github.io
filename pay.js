// What a complete book costs and how a customer in each country would pay. For now the payment is only pretended.
export const PRICE = '19.99\u00a0USD';
export const METHODS = { card: null, swish: 'Swish', klarna: 'Klarna', alipay: 'Alipay', wechat: 'WeChat Pay', apple: 'Apple Pay', google: 'Google Pay',
  ideal: 'iDEAL', bancontact: 'Bancontact', blik: 'BLIK', mobilepay: 'MobilePay', pix: 'Pix', upi: 'UPI', kakao: 'KakaoPay', naver: 'Naver Pay', konbini: 'Konbini' }; // the word for a card is in text.js
export const CHINESE = { alipay: '支付宝', wechat: '微信支付' };
const USUAL = ['card', 'apple', 'google'];
const LOCAL = { SE: ['swish', 'card', 'klarna', 'apple', 'google'], CN: ['alipay', 'wechat', 'card'], NL: ['ideal', 'klarna', ...USUAL], BE: ['bancontact', 'klarna', ...USUAL], PL: ['blik', ...USUAL],
  DK: ['mobilepay', 'klarna', ...USUAL], FI: ['mobilepay', 'klarna', ...USUAL], NO: ['klarna', ...USUAL], DE: ['klarna', ...USUAL], AT: ['klarna', ...USUAL],
  BR: ['pix', ...USUAL], IN: ['upi', 'card', 'google'], KR: ['kakao', 'naver', ...USUAL], JP: ['konbini', ...USUAL] };
export const COUNTRIES = ['AE', 'AR', 'AT', 'AU', 'BD', 'BE', 'BR', 'CA', 'CH', 'CN', 'CZ', 'DE', 'DK', 'EG', 'ES', 'FI', 'FR', 'GB', 'GR', 'HK', 'HU', 'ID', 'IE', 'IL', 'IN', 'IT', 'JP', 'KE', 'KR', 'MX', 'MY', 'NL', 'NO', 'NZ', 'PH', 'PK', 'PL', 'PT', 'RO', 'SA', 'SE', 'SG', 'TH', 'TR', 'TW', 'TZ', 'UA', 'UG', 'US', 'VN', 'ZA'];
export const methodsIn = country => LOCAL[country] ?? USUAL;
