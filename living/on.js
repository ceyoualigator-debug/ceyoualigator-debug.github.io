// Which books remember their reader. This is the way back: a book that is taken off here opens exactly as it did before (README.md).
const OFF = []; // books that must open as before, for example 'en-zh-pride'
const PLAIN = []; // books that must not use their extra files (CODE/living/1.html and so on in the storage). Every other adult and business book asks for them; where there are none yet, it opens without
export const on = book => /-(pride|eyre|work)$|^kids-.+-oz$/.test(book) && !OFF.includes(book);
export const extra = book => !/^kids-/.test(book) && !PLAIN.includes(book);
