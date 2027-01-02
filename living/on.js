// Which books remember their reader. This is the way back: a book that is taken off here opens exactly as it did before (README.md).
const OFF = []; // books that must open as before, for example 'en-zh-pride'
const EXTRA = ['en-zh-pride']; // books with extra files in the storage: CODE/living/1.html and so on
export const on = book => /-(pride|eyre|work)$/.test(book) && !OFF.includes(book);
export const extra = book => EXTRA.includes(book);
