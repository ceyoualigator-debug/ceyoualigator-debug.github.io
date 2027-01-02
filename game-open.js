// Puts the falling words game at the end of a chapter. The game itself is in game/ and keeps its own stamp (game5), so a release of the site does not make readers fetch it again (game/README.md).
// The chapter's own sound must stop when the game opens: one line before its first list makes that possible. The chapter files themselves are not changed.
export const withGame = html => html.replace('const A=', () => "window.llStop=()=>{const q=f=>{try{f()}catch{}};if(typeof hold!=='undefined'){q(()=>stop());q(()=>hold())}q(()=>halt());q(()=>hush());q(()=>player.pause())};const A=");
// Never in the way of the book: if anything fails here, the chapter stands as it is. `html` is the chapter as the server sent it.
export async function addGame(what) {
  try {
    while (document.readyState === 'loading') await new Promise(r => setTimeout(r, 100));
    await new Promise(r => 'requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 3000 }) : setTimeout(r, 600));
    await (await import('./game/open.js?v=living1')).gift(what);
  } catch (x) { console.warn('game', x); }
}
