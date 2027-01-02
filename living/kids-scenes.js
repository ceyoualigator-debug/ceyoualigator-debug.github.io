// The places in a children's story where the child answers (kids.js). All language pairs of a story have the same paragraphs, so one list serves every book.
// ask: paragraphs that are told again. say: the answer, a number = one of the six the child can say aloud in this chapter (SAY), or a word. not: the other card. then: how the story goes on.
export const SCENES = { oz: {
  1: [{ ask: [33], say: 3, not: 'dog', then: [34] }, { ask: [35], say: 4, not: 5, then: [36, 37] }, { ask: [41], say: 2, not: 'wind', then: [42] }],
  2: [{ ask: [4], say: 0, not: 'eat', then: [5] }, { ask: [17], say: 2, not: 'bird', then: [18] }, { ask: [22], say: 5, not: 4, then: [23] }],
  3: [{ ask: [5], say: 1, not: 'heart', then: [6] }, { ask: [12], say: 0, not: 'tree', then: [13] }, { ask: [16], say: 2, not: 'rain', then: [17] }],
  4: [{ ask: [4], say: 0, not: 'flower', then: [5] }, { ask: [11], say: 1, not: 'jump', then: [13] }, { ask: [38], say: 'mouse', not: 'water', then: [39] }],
  5: [{ ask: [2], say: 5, not: 4, then: [3, 4] }, { ask: [4], say: 2, not: 'city', then: [5] }, { ask: [23, 24], say: 1, not: 'green', then: [25] }],
  6: [{ ask: [21], say: 0, not: 'fly', then: [22] }, { ask: [24], say: 2, not: 'black', then: [25] }, { ask: [40], say: 1, not: 'angry', then: [41] }],
  7: [{ ask: [20], say: 2, not: 'hat', then: [21] }, { ask: [29], say: 3, not: 'moon', then: [30] }, { ask: [36], say: 0, not: 'three', then: [37, 38] }],
  8: [{ ask: [5], say: 0, not: 'open', then: [6] }, { ask: [20], say: 1, not: 'love', then: [21] }, { ask: [33], say: 2, not: 'old', then: [34] }],
  9: [{ ask: [9], say: 0, not: 'fire', then: [10] }, { ask: [34], say: 4, not: 5, then: [35] }, { ask: [38], say: 2, not: 'white', then: [39] }],
  10: [{ ask: [3], say: 2, not: 'star', then: [5] }, { ask: [26], say: 0, not: 'sun', then: [27] }, { ask: [38], say: 4, not: 'sister', then: [41] }],
} };
// Words the chapter's own ear refuses even from its teacher (counted 2027-01-02, 17 languages): there the child answers with a card only
export const DEAF = { ru: ['rain'], ja: ['help'] };
// lead: above the scene. more: over the exercises at the end, which open when they are wanted
export const WORDS = {
  zh: ['现在，你也在故事里！听一听，再点出你的回答，或者大声说出来。', '还想多说几个词？'],
  ja: ['いまは、きみも おはなしの なかに いるよ。よく きいて、こたえを おすか、こえに だして いってね。', 'もっと いって みる？'],
  ko: ['이제 너도 이야기 속에 있어! 잘 듣고, 대답을 누르거나 소리 내어 말해 봐.', '단어를 더 말해 볼래?'],
  en: ['Now you are in the story! Listen, then press your answer, or say it out loud.', 'Want to say more words?'],
  sv: ['Nu är du med i sagan! Lyssna, och tryck sedan på ditt svar eller säg det högt.', 'Vill du säga fler ord?'],
  fr: ['Maintenant, tu es dans l’histoire ! Écoute, puis touche ta réponse ou dis-la à voix haute.', 'Tu veux dire d’autres mots ?'],
  de: ['Jetzt bist du in der Geschichte! Hör zu und tippe dann deine Antwort an, oder sag sie laut.', 'Möchtest du noch mehr Wörter sagen?'],
  es: ['¡Ahora estás dentro del cuento! Escucha y toca tu respuesta, o dila en voz alta.', '¿Quieres decir más palabras?'],
  it: ['Adesso sei dentro la storia! Ascolta, poi tocca la tua risposta o dilla ad alta voce.', 'Vuoi dire altre parole?'],
  pt: ['Agora você está dentro da história! Escute e depois toque na sua resposta ou fale em voz alta.', 'Quer falar mais palavras?'],
  ru: ['Теперь и ты в сказке! Послушай, а потом нажми на свой ответ или скажи его вслух.', 'Хочешь сказать ещё слова?'],
  sw: ['Sasa nawe uko ndani ya hadithi! Sikiliza, kisha gusa jibu lako au liseme kwa sauti.', 'Unataka kusema maneno zaidi?'],
  fil: ['Ngayon, kasama ka na sa kuwento! Makinig, tapos pindutin ang sagot mo o sabihin ito nang malakas.', 'Gusto mo pang magsabi ng ibang salita?'],
  fa: ['حالا تو هم توی قصه‌ای! گوش بده، بعد جوابت را لمس کن یا بلند بگو.', 'می‌خواهی کلمه‌های بیشتری بگویی؟'],
  hi: ['अब तुम भी कहानी में हो! सुनो, फिर अपने जवाब को छुओ या ज़ोर से बोलो।', 'और शब्द बोलने हैं?'],
  id: ['Sekarang kamu ikut ada di dalam cerita! Dengarkan, lalu sentuh jawabanmu atau ucapkan keras-keras.', 'Mau mengucapkan kata lain lagi?'],
  vi: ['Bây giờ em cũng ở trong câu chuyện! Hãy nghe, rồi chạm vào câu trả lời của em hoặc nói to lên.', 'Em muốn nói thêm vài từ nữa không?'],
  ar: ['الآن أنت أيضًا داخل القصة! استمع، ثم المس جوابك أو قله بصوت عالٍ.', 'هل تريد أن تقول كلمات أخرى؟'],
};
// The first book (kids-en-oz) has these words inside its own code
export const X1 = { again: '再听一次。', right: '对啦！', playagain: '再玩一次', hear: '听一听', speak: '说一说', understood: '听懂了，真棒！', quiet: '没有听到。靠近一点，再说一次。', letsgoon: '没关系，我们继续吧。', compare: '先听你的，再听老师的，再说一次。', now: '请说……', done: '说完了', listening: '正在听……', nomic: '这里用不了麦克风。先听，再大声跟着说吧！' };
