/* Chesser UI: home, piece lessons, and play screens, in English and Arabic.
   Everything is tap-driven and spoken aloud so a child who cannot read yet can still follow along.
   Arabic text carries full vowel marks so text-to-speech voices pronounce it correctly. */
(function () {
  'use strict';
  const E = window.Engine, R = E.R, C = E.C;
  const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  const BOT_FACES = ['🐣', '🐱', '🦊'];
  const STAGE_ICONS = ['👀', '⭐', '⭐', '⭐', '🏅']; // watch and follow, three star hunts, quiz
  const QUIZ_LEN = 5, QUIZ_PASS = 4;

  /* Star hunts: free practice with one piece. */
  const LESSONS = [
    { t: 'r', levels: [
      { at: 'a1', stars: ['a5', 'e5'] },
      { at: 'd4', stars: ['d8', 'h8', 'h1'], trees: ['d2'] },
      { at: 'a1', trees: ['a4', 'd1'], stars: ['c1', 'c6'], foes: ['h6', 'h2'] }] },
    { t: 'b', levels: [
      { at: 'c1', stars: ['a3', 'c5', 'f8'] },
      { at: 'f1', stars: ['h3', 'e6', 'c8', 'a6'] },
      { at: 'c1', foes: ['g5', 'd8', 'a5'], trees: ['b2'] }] },
    { t: 'q', levels: [
      { at: 'd1', stars: ['d5', 'h5', 'e8'] },
      { at: 'd4', stars: ['a1', 'a8', 'h8'] },
      { at: 'd1', trees: ['d4'], foes: ['a4', 'd7', 'h7'], stars: ['h4'] }] },
    { t: 'k', levels: [
      { at: 'e1', stars: ['e2', 'f3', 'g4'] },
      { at: 'd4', stars: ['c5', 'd6', 'e5', 'e3'] },
      { at: 'e1', foes: ['d2', 'c3'], stars: ['c4', 'b5'] }] },
    { t: 'n', levels: [
      { at: 'b1', stars: ['c3', 'e4', 'f6'] },
      { at: 'g1', trees: ['f2', 'g2', 'h2'], stars: ['f3', 'e5', 'c4'] },
      { at: 'd4', foes: ['f5', 'e7', 'c6', 'b4'] }] },
    { t: 'p', levels: [
      { at: 'e2', stars: ['e3', 'e5', 'e8'] },
      { at: 'c2', foes: ['d3', 'e4'], stars: ['e8'] },
      { at: 'd2', foes: ['e3', 'f4', 'g5'], trees: ['e4', 'f5'], stars: ['g8'] }] },
  ];

  /* Watch and follow: the owl shows each kind of move, then the child repeats them one at a time. */
  const INTRO = {
    r: { at: 'd4', demo: ['d8', 'd1', 'h1', 'a1'], guide: ['a5', 'e5', 'e2', 'b2'] },
    b: { at: 'c1', demo: ['h6', 'f8', 'a3', 'c1'], guide: ['e3', 'c5', 'a3', 'b2'] },
    q: { at: 'd1', demo: ['d5', 'h5', 'e8', 'a4'], guide: ['a1', 'd4', 'd8', 'h8', 'e5'] },
    k: { at: 'e4', demo: ['e5', 'f5', 'f4', 'e3'], guide: ['e4', 'd5', 'c5', 'c4'] },
    n: { at: 'd4', demo: ['e6', 'g5', 'e4', 'c3'], guide: ['d5', 'f4', 'e2', 'c3'] },
    p: { at: 'e2', foes: ['d5', 'e8'], demo: ['e4:pawnTwo', 'd5:pawnCap', 'd6:pawnOne'], guide: ['d7', 'e8:pawnCapYou'] },
  };

  /* ---------- words, in both languages ---------- */
  const AR = { k: 'المَلِك', q: 'الوَزِير', r: 'القَلْعَة', b: 'الفِيل', n: 'الحِصَان', p: 'الجُنْدِيّ' };
  const STRINGS = {
    en: {
      voice: 'en-US', rate: 0.9, pitch: 1.15,
      piece: { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' },
      Piece: { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' },
      side: { w: 'White', b: 'Black' },
      bots: [{ name: 'Chick', about: 'Just learning' }, { name: 'Cat', about: 'Likes to catch pieces' }, { name: 'Fox', about: 'Thinks ahead' }],
      intro: {
        r: 'This is the rook. Watch how it moves!',
        b: 'This is the bishop. Watch how it moves!',
        q: 'This is the queen, the strongest piece. Watch how she moves!',
        k: 'This is the king, the most important piece. Watch how he moves!',
        n: 'This is the knight. It hops: two squares, then one to the side. Watch!',
        p: 'This is the pawn. Watch how it moves!',
      },
      dir: { up: 'up', down: 'down', side: 'sideways', diag: 'on a slanted line' },
      demo: (t, d) => 'The ' + STRINGS.en.piece[t] + ' goes ' + d + '.',
      demoHop: 'Hop! Two squares, then one to the side.',
      guide: (t, d) => 'Now you! Move the ' + STRINGS.en.piece[t] + ' ' + d + ' to the star.',
      guideHop: 'Now you! Hop to the star.',
      guideWrong: 'Not there. Try again!',
      pawnTwo: 'On its first move, the pawn may take two steps.',
      pawnCap: 'The pawn captures on a slanted line.',
      pawnOne: 'After that, the pawn takes one step forward.',
      pawnCapYou: 'Now capture the black pawn. Remember: slanted!',
      tips: {
        r: ['The rook rolls in straight lines. Catch the stars!', 'The rook cannot go through trees. Go around!', 'Land on a black pawn to capture it!'],
        b: ['The bishop slides on slanted lines. Catch the stars!', 'Zig and zag! The bishop always stays on the same colour.', 'Capture all the black pawns with your bishop!'],
        q: ['The queen moves straight and slanted, as far as she likes. Catch the stars!', 'The queen can cross the whole board in one move!', 'Capture the pawns and catch the star!'],
        k: ['The king takes one small step, any way he likes. Catch the stars!', 'One step at a time. Catch all the stars!', 'The king can capture too. Step onto the pawns!'],
        n: ['The knight hops: two squares, then one to the side. Catch the stars!', 'The knight can jump over trees! No other piece can do that.', 'Hop onto the black pawns to capture them!'],
        p: ['Pawns walk forward. Reach the top!', 'Pawns capture slanted. Catch the black pawns!', 'A pawn cannot walk through a tree. Capture slanted to get past!'],
      },
      quizAsk: (t) => 'Which star can the ' + STRINGS.en.piece[t] + ' reach in one move? Tap it!',
      quizNext: 'And now? Which star?',
      quizYes: 'Yes! That is right!',
      quizNo: 'Not that one. Look again!',
      quizPass: (t) => 'Amazing! You really know the ' + STRINGS.en.piece[t] + '! Here is your medal.',
      quizRetry: 'Good try! Let us practise a little more.',
      practise: 'Practise',
      hi: 'Hi! I am Hoot. Let us learn chess together!',
      back: 'Welcome back! What shall we do today?',
      learn: 'Learn the pieces', starsOf: (n) => n + ' of 30 stars',
      play: 'Play a game', playSub: 'With a robot or together',
      note: 'For grown-ups: tap the owl to hear a message again. Each piece has five steps: watch and follow, three star hunts, then a quiz with no helper dots.',
      noVoice: 'This device has no English voice installed, so the owl cannot talk. Add one in the device\'s text-to-speech settings.',
      pick: 'Pick a piece to meet!',
      again: 'Again', next: 'Next', more: 'More pieces', startOver: 'Start over',
      stuck: 'Oops, stuck! Let us try again.',
      queenUp: 'Wow! Your pawn reached the top and became a queen!',
      earned: 'You did it! You earned a star!',
      who: 'Who do you want to play with?',
      playWith: 'Play with', which: 'Which game',
      together: 'Together', togetherSub: 'Two players, one screen',
      pawns: 'Pawn battle', pawnsSub: 'Only pawns and kings',
      full: 'Big game', fullSub: 'All the pieces',
      start: 'Start',
      youWhite: 'You are white. Tap a piece to see where it can go!',
      whiteFirst: 'White goes first. Tap a piece to see where it can go!',
      kingInCheck: 'Your king is in check! Find a move that keeps it safe.',
      cantMove: 'That piece cannot move right now. Try another piece!',
      thinking: (n) => n + ' is thinking…',
      promo: 'Wow! Your pawn became a queen!',
      checkGive: 'Check! You are attacking the king!',
      took: (p) => 'Great! You captured a ' + p + '!',
      checkGet: 'Check! Your king is in danger. Keep it safe!',
      botTook: (n, p) => n + ' took your ' + p + '. Your turn!',
      yourTurn: 'Your turn!',
      check: 'Check! ',
      took2p: (s, p) => s + ' captured a ' + p + '. ',
      turn2p: (s) => s + "'s turn.",
      tie: 'It is a tie! Nobody wins this time.',
      mate2p: (s) => 'Checkmate! ' + s + ' wins!',
      youWin: 'Checkmate! You win!',
      botWin: (n) => 'Checkmate. ' + n + ' won this time. Good game!',
      playAgain: 'Play again', home: 'Home',
      hint: (p) => 'Try moving your ' + p + ' here!',
      tryOther: 'Okay, try a different move!',
      help: 'Help me', takeBack: 'Take back', newGame: 'New',
      youAnd: (n) => 'You and ' + n, playTogether: 'Play together',
      soundOff: 'Turn sound off', soundOn: 'Turn sound on', goBack: 'Go back', sayAgain: 'Say it again',
      stepNames: ['Watch and follow', 'Star hunt 1', 'Star hunt 2', 'Star hunt 3', 'Quiz'],
      switchTo: 'ع', switchLabel: 'العربية',
    },
    ar: {
      voice: 'ar-SA', rate: 0.85, pitch: 1,
      piece: AR, Piece: AR,
      side: { w: 'الأَبْيَض', b: 'الأَسْوَد' },
      bots: [{ name: 'الكَتْكُوت', about: 'يَتَعَلَّمُ الآن' }, { name: 'القِطّ', about: 'يُحِبُّ أَخْذَ القِطَع' }, { name: 'الثَّعْلَب', about: 'يُفَكِّرُ قَبْلَ أَنْ يَلْعَب' }],
      intro: {
        r: 'هَذِهِ القَلْعَة. اُنْظُرْ كَيْفَ تَتَحَرَّك!',
        b: 'هَذَا الفِيل. اُنْظُرْ كَيْفَ يَتَحَرَّك!',
        q: 'هَذَا الوَزِير، أَقْوَى قِطْعَة. اُنْظُرْ كَيْفَ يَتَحَرَّك!',
        k: 'هَذَا المَلِك، أَهَمُّ قِطْعَة. اُنْظُرْ كَيْفَ يَتَحَرَّك!',
        n: 'هَذَا الحِصَان. يَقْفِزُ خُطْوَتَيْنِ، ثُمَّ خُطْوَةً إِلَى الجَانِب. اُنْظُرْ!',
        p: 'هَذَا الجُنْدِيّ. اُنْظُرْ كَيْفَ يَتَحَرَّك!',
      },
      dir: { up: 'إِلَى الأَعْلَى', down: 'إِلَى الأَسْفَل', side: 'إِلَى الجَانِب', diag: 'بِشَكْلٍ مَائِل' },
      demo: (t, d) => AR[t] + (t === 'r' ? ' تَمْشِي ' : ' يَمْشِي ') + d + '.',
      demoHop: 'قَفْزَة! خُطْوَتَانِ، ثُمَّ خُطْوَةٌ إِلَى الجَانِب.',
      guide: (t, d) => 'دَوْرُكَ الآن! حَرِّكِ ' + AR[t] + ' ' + d + ' نَحْوَ النَّجْمَة.',
      guideHop: 'دَوْرُكَ الآن! اِقْفِزْ إِلَى النَّجْمَة.',
      guideWrong: 'لَيْسَ هُنَا. حَاوِلْ مَرَّةً أُخْرَى!',
      pawnTwo: 'فِي أَوَّلِ حَرَكَة، يَسْتَطِيعُ الجُنْدِيُّ أَنْ يَمْشِيَ خُطْوَتَيْن.',
      pawnCap: 'الجُنْدِيُّ يَأْخُذُ بِشَكْلٍ مَائِل.',
      pawnOne: 'بَعْدَ ذَلِك، يَمْشِي الجُنْدِيُّ خُطْوَةً وَاحِدَةً إِلَى الأَمَام.',
      pawnCapYou: 'الآن خُذِ الجُنْدِيَّ الأَسْوَد. تَذَكَّرْ: بِشَكْلٍ مَائِل!',
      tips: {
        r: ['القَلْعَةُ تَمْشِي فِي خُطُوطٍ مُسْتَقِيمَة. اِجْمَعِ النُّجُوم!', 'القَلْعَةُ لَا تَسْتَطِيعُ المُرُورَ مِنْ خِلَالِ الأَشْجَار. دُرْ حَوْلَهَا!', 'قِفْ عَلَى الجُنْدِيِّ الأَسْوَدِ لِتَأْخُذَه!'],
        b: ['الفِيلُ يَمْشِي فِي خُطُوطٍ مَائِلَة. اِجْمَعِ النُّجُوم!', 'يَمِينًا ثُمَّ يَسَارًا! الفِيلُ يَبْقَى دَائِمًا عَلَى نَفْسِ اللَّوْن.', 'خُذْ كُلَّ الجُنُودِ السَّوْدَاءِ بِالفِيل!'],
        q: ['الوَزِيرُ يَمْشِي مُسْتَقِيمًا وَمَائِلًا، إِلَى أَيِّ مَسَافَةٍ يُرِيد. اِجْمَعِ النُّجُوم!', 'الوَزِيرُ يَسْتَطِيعُ عُبُورَ الرُّقْعَةِ كُلِّهَا فِي حَرَكَةٍ وَاحِدَة!', 'خُذِ الجُنُودَ وَاجْمَعِ النَّجْمَة!'],
        k: ['المَلِكُ يَمْشِي خُطْوَةً وَاحِدَةً فِي أَيِّ اتِّجَاه. اِجْمَعِ النُّجُوم!', 'خُطْوَةً خُطْوَة. اِجْمَعْ كُلَّ النُّجُوم!', 'المَلِكُ يَسْتَطِيعُ أَنْ يَأْخُذَ أَيْضًا. قِفْ عَلَى الجُنُود!'],
        n: ['الحِصَانُ يَقْفِز: خُطْوَتَانِ، ثُمَّ خُطْوَةٌ إِلَى الجَانِب. اِجْمَعِ النُّجُوم!', 'الحِصَانُ يَسْتَطِيعُ القَفْزَ فَوْقَ الأَشْجَار! لَا تُوجَدُ قِطْعَةٌ أُخْرَى تَفْعَلُ ذَلِك.', 'اِقْفِزْ عَلَى الجُنُودِ السَّوْدَاءِ لِتَأْخُذَهَا!'],
        p: ['الجُنْدِيُّ يَمْشِي إِلَى الأَمَام. اِذْهَبْ إِلَى الأَعْلَى!', 'الجُنْدِيُّ يَأْخُذُ بِشَكْلٍ مَائِل. خُذِ الجُنُودَ السَّوْدَاء!', 'الجُنْدِيُّ لَا يَسْتَطِيعُ المُرُورَ مِنْ خِلَالِ الشَّجَرَة. خُذْ بِشَكْلٍ مَائِلٍ لِتَتَجَاوَزَهَا!'],
      },
      quizAsk: (t) => 'أَيُّ نَجْمَةٍ ' + (t === 'r' ? 'تَسْتَطِيعُ ' : 'يَسْتَطِيعُ ') + AR[t] + ' الوُصُولَ إِلَيْهَا فِي حَرَكَةٍ وَاحِدَة؟ اِضْغَطْ عَلَيْهَا!',
      quizNext: 'وَالآن؟ أَيُّ نَجْمَة؟',
      quizYes: 'نَعَم! صَحِيح!',
      quizNo: 'لَيْسَتْ هَذِه. اُنْظُرْ مَرَّةً أُخْرَى!',
      quizPass: (t) => 'مُمْتَاز! أَنْتَ تَعْرِفُ حَرَكَةَ ' + AR[t] + ' جَيِّدًا! هَذِهِ مِيدَالِيَّتُك.',
      quizRetry: 'مُحَاوَلَةٌ جَيِّدَة! هَيَّا نَتَدَرَّبُ قَلِيلًا.',
      practise: 'تدرّب',
      hi: 'مَرْحَبًا! أَنَا بُومَة. هَيَّا نَتَعَلَّمُ الشَّطْرَنْجَ مَعًا!',
      back: 'أَهْلًا بِعَوْدَتِك! مَاذَا نَفْعَلُ اليَوْم؟',
      learn: 'تعلّم القطع', starsOf: (n) => n + ' من 30 نجمة',
      play: 'العب مباراة', playSub: 'مع روبوت أو مع صديق',
      note: 'للكبار: اضغط على البومة لسماع الرسالة مرة أخرى. لكل قطعة خمس خطوات: شاهد وقلّد، ثم ثلاث جولات لجمع النجوم، ثم اختبار بلا نقاط مساعدة.',
      noVoice: 'لا يوجد صوت عربي على هذا الجهاز، لذلك لن تتكلم البومة. أضف صوتاً عربياً من إعدادات تحويل النص إلى كلام في الجهاز.',
      pick: 'اِخْتَرْ قِطْعَةً لِتَتَعَرَّفَ عَلَيْهَا!',
      again: 'مرة أخرى', next: 'التالي', more: 'قطع أخرى', startOver: 'من البداية',
      stuck: 'أُوه، عَلِقْنَا! هَيَّا نُحَاوِلُ مَرَّةً أُخْرَى.',
      queenUp: 'رَائِع! وَصَلَ الجُنْدِيُّ إِلَى الأَعْلَى وَصَارَ وَزِيرًا!',
      earned: 'أَحْسَنْت! رَبِحْتَ نَجْمَة!',
      who: 'مَعَ مَنْ تُرِيدُ أَنْ تَلْعَب؟',
      playWith: 'العب مع', which: 'أي لعبة',
      together: 'مَعًا', togetherSub: 'لَاعِبَانِ عَلَى شَاشَةٍ وَاحِدَة',
      pawns: 'مَعْرَكَةُ الجُنُود', pawnsSub: 'جُنُودٌ وَمُلُوكٌ فَقَط',
      full: 'اللُّعْبَةُ الكَبِيرَة', fullSub: 'كُلُّ القِطَع',
      start: 'ابدأ',
      youWhite: 'أَنْتَ تَلْعَبُ بِالأَبْيَض. اِضْغَطْ عَلَى قِطْعَةٍ لِتَرَى أَيْنَ تَسْتَطِيعُ أَنْ تَذْهَب!',
      whiteFirst: 'الأَبْيَضُ يَبْدَأ. اِضْغَطْ عَلَى قِطْعَةٍ لِتَرَى أَيْنَ تَسْتَطِيعُ أَنْ تَذْهَب!',
      kingInCheck: 'كِشْ مَلِك! اِبْحَثْ عَنْ حَرَكَةٍ تَحْمِي المَلِك.',
      cantMove: 'هَذِهِ القِطْعَةُ لَا تَسْتَطِيعُ الحَرَكَةَ الآن. جَرِّبْ قِطْعَةً أُخْرَى!',
      thinking: (n) => n + ' يُفَكِّر…',
      promo: 'رَائِع! الجُنْدِيُّ صَارَ وَزِيرًا!',
      checkGive: 'كِشْ مَلِك! أَنْتَ تُهَاجِمُ المَلِك!',
      took: (p) => 'رَائِع! أَخَذْتَ ' + p + '!',
      checkGet: 'كِشْ مَلِك! مَلِكُكَ فِي خَطَر. اِحْمِهِ!',
      botTook: (n, p) => n + ' أَخَذَ ' + p + '. دَوْرُكَ الآن!',
      yourTurn: 'دَوْرُك!',
      check: 'كِشْ مَلِك! ',
      took2p: (s, p) => s + ' أَخَذَ ' + p + '. ',
      turn2p: (s) => 'دَوْرُ ' + s + '.',
      tie: 'تَعَادُل! لَا أَحَدَ يَفُوزُ هَذِهِ المَرَّة.',
      mate2p: (s) => 'كِشْ مَات! ' + s + ' فَاز!',
      youWin: 'كِشْ مَات! أَنْتَ الفَائِز!',
      botWin: (n) => 'كِشْ مَات. ' + n + ' فَازَ هَذِهِ المَرَّة. مُبَارَاةٌ جَمِيلَة!',
      playAgain: 'العب مرة أخرى', home: 'البداية',
      hint: (p) => 'جَرِّبْ أَنْ تُحَرِّكَ ' + p + ' إِلَى هُنَا!',
      tryOther: 'حَسَنًا، جَرِّبْ حَرَكَةً أُخْرَى!',
      help: 'ساعدني', takeBack: 'تراجع', newGame: 'جديد',
      youAnd: (n) => 'أنت و' + n, playTogether: 'نلعب معاً',
      soundOff: 'أوقف الصوت', soundOn: 'شغّل الصوت', goBack: 'رجوع', sayAgain: 'أعد الكلام',
      stepNames: ['شاهد وقلّد', 'جمع النجوم 1', 'جمع النجوم 2', 'جمع النجوم 3', 'اختبار'],
      switchTo: 'En', switchLabel: 'English',
    },
  };

  /* ---------- small helpers ---------- */
  const app = document.getElementById('app');
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'class') e.className = props[k];
      else if (k === 'text') e.textContent = props[k];
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    }
    for (const kid of kids.flat()) if (kid != null) e.append(kid);
    return e;
  }
  const store = {
    get(k, d) { try { const v = localStorage.getItem('chesser.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('chesser.' + k, JSON.stringify(v)); } catch (e) { /* storage is optional */ } },
  };
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (list) => list[rand(list.length)];
  const bits = (n) => { let c = 0; for (; n; n >>= 1) c += n & 1; return c; };
  let soundOn = store.get('sound', true);
  let progress = store.get('steps', {}); // per piece: bitmask of finished steps
  let lang = store.get('lang', /^ar/i.test(navigator.language || '') ? 'ar' : 'en');
  if (!STRINGS[lang]) lang = 'en';
  let S = STRINGS[lang];
  let gen = 0; // bumped on every screen change so stale timers do nothing
  const fwd = () => (lang === 'ar' ? '◀' : '▶');
  function applyLang() {
    S = STRINGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }

  let actx = null;
  function tone(freq, dur, when, type, vol) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + dur);
    } catch (e) { /* no audio available */ }
  }
  const sfx = {
    tap: () => tone(520, 0.06, 0, 'triangle', 0.08),
    move: () => tone(330, 0.12, 0, 'triangle'),
    cap: () => { tone(240, 0.14, 0, 'square', 0.07); tone(170, 0.2, 0.09, 'square', 0.07); },
    star: () => { tone(880, 0.15); tone(1175, 0.25, 0.1); },
    check: () => { tone(660, 0.12); tone(660, 0.12, 0.18); },
    oops: () => tone(170, 0.22, 0, 'sawtooth', 0.05),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, i * 0.14, 'triangle')),
  };

  /* Speech: pick the best voice the device has for the chosen language. */
  function voices() { try { return window.speechSynthesis.getVoices() || []; } catch (e) { return []; } }
  function voiceFor() {
    let best = null, top = -1;
    for (const v of voices()) {
      const code = (v.lang || '').toLowerCase().replace('_', '-');
      if (!code.startsWith(lang)) continue;
      let score = /enhanced|premium|natural|neural|online|google|siri/i.test(v.name || '') ? 2 : 0;
      if (code === S.voice.toLowerCase()) score += 1;
      if (score > top) { top = score; best = v; }
    }
    return best;
  }
  /* onend (optional) runs once when the sentence has been heard, or after a fitting pause when it cannot be spoken. */
  function speak(text, onend) {
    const len = (text || '').replace(/[ً-ْ]/g, '').length;
    const began = Date.now(), least = 600 + len * 35;
    let fired = false;
    const fire = () => {
      if (fired || !onend) return;
      fired = true;
      setTimeout(onend, Math.max(0, least - (Date.now() - began)));
    };
    try {
      const s = window.speechSynthesis;
      if (s) s.cancel();
      if (!s || !soundOn || !text || (voices().length && !voiceFor())) { setTimeout(fire, 900 + len * 60); return; }
      const u = new SpeechSynthesisUtterance(text), v = voiceFor();
      u.lang = S.voice;
      if (v) u.voice = v;
      u.rate = S.rate; u.pitch = S.pitch;
      u.onend = fire; u.onerror = fire;
      s.speak(u);
      setTimeout(fire, 2500 + len * 130);
    } catch (e) { setTimeout(fire, 900 + len * 60); }
  }

  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    for (let i = 0; i < 30; i++) {
      const s = h('span', { text: ['⭐', '🎉', '✨', '🌟'][i % 4] });
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDelay = Math.random() * 0.8 + 's';
      s.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
      box.append(s);
    }
    document.body.append(box);
    setTimeout(() => box.remove(), 4200);
  }

  /* ---------- shared pieces of UI ---------- */
  function show(build) {
    gen++;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    app.textContent = '';
    app.append(...build());
    window.scrollTo(0, 0);
  }

  function Top(title, back) {
    const snd = h('button', { class: 'icon', type: 'button', id: 'sound-toggle' });
    const paint = () => { snd.textContent = soundOn ? '🔊' : '🔇'; snd.setAttribute('aria-label', soundOn ? S.soundOff : S.soundOn); };
    snd.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); paint(); if (soundOn) sfx.tap(); else speak(''); });
    paint();
    const first = back
      ? h('button', { class: 'icon', type: 'button', 'aria-label': S.goBack, onclick: back, text: lang === 'ar' ? '▶' : '◀' })
      : h('button', { class: 'icon lang', type: 'button', id: 'lang-toggle', 'aria-label': S.switchLabel, text: S.switchTo,
        onclick: () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); show(home); } });
    return h('header', { class: 'top' }, first, h('h1', { text: title }), snd);
  }

  function Bubble() {
    const t = h('p', { class: 'say', 'aria-live': 'polite' });
    const el = h('button', { class: 'bubble', type: 'button', 'aria-label': S.sayAgain, onclick: () => speak(t.textContent) },
      h('span', { class: 'owl', 'aria-hidden': 'true', text: '🦉' }), t);
    return { el: el, say(text, voice, onend) { t.textContent = text; if (voice !== false) speak(text, onend); } };
  }

  function Board(onTap) {
    const sqs = [], pieces = new Map();
    const grid = h('div', { class: 'grid' }), layer = h('div', { class: 'layer' });
    for (let s = 0; s < 64; s++) {
      const b = h('button', { class: 'sq ' + ((R(s) + C(s)) % 2 ? 'dk' : 'lt'), type: 'button', 'aria-label': 'abcdefgh'[C(s)] + (8 - R(s)) });
      b.addEventListener('click', () => onTap(s));
      sqs.push(b); grid.append(b);
    }
    const veil = h('div', { class: 'end', hidden: '' });
    const el = h('div', { class: 'board', dir: 'ltr' }, grid, layer, veil);
    const pos = (p, s) => { p.style.transform = 'translate(' + C(s) * 100 + '%,' + R(s) * 100 + '%)'; };
    const glyph = (code) => GLYPH[code[1]] + '︎';
    return {
      el: el,
      set(board) {
        layer.textContent = ''; pieces.clear();
        board.forEach((code, s) => {
          if (!code || !GLYPH[code[1]]) return;
          const p = h('div', { class: 'piece ' + code[0] }, h('span', { text: glyph(code) }));
          pos(p, s); layer.append(p); pieces.set(s, p);
        });
      },
      move(a, b) {
        this.remove(b);
        const p = pieces.get(a);
        if (!p) return;
        pieces.delete(a); pieces.set(b, p); pos(p, b);
      },
      remove(s) {
        const p = pieces.get(s);
        if (!p) return;
        pieces.delete(s); p.classList.add('gone');
        setTimeout(() => p.remove(), 260);
      },
      morph(s, code) {
        const p = pieces.get(s);
        if (p) { p.className = 'piece ' + code[0] + ' pop'; p.firstChild.textContent = glyph(code); }
      },
      wiggle(s) {
        const p = pieces.get(s);
        if (p) { p.classList.remove('wig'); void p.offsetWidth; p.classList.add('wig'); }
      },
      mark(s, cls) { if (s >= 0) sqs[s].classList.add(cls); },
      clear(...cls) { sqs.forEach((q) => q.classList.remove(...cls)); },
      deco(s, text) { sqs[s].textContent = text || ''; },
      finish(face, text, buttons) {
        veil.textContent = '';
        veil.append(h('div', { class: 'card', dir: lang === 'ar' ? 'rtl' : 'ltr' },
          h('div', { class: 'face', text: face }), h('p', { text: text }), h('div', { class: 'row' }, buttons)));
        veil.hidden = false;
      },
      unfinish() { veil.hidden = true; },
    };
  }

  const Btn = (label, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, label);

  /* ---------- home ---------- */
  function home() {
    const stars = LESSONS.reduce((n, L) => n + bits(progress[L.t] || 0), 0);
    const bubble = Bubble();
    bubble.say(stars ? S.back : S.hi);
    const warn = h('p', { class: 'note warn', text: S.noVoice, hidden: '' });
    const checkVoice = () => { warn.hidden = !voices().length || !!voiceFor(); };
    checkVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', checkVoice, { once: true }); } catch (e) { /* no speech */ }
    return [
      Top('Chesser'),
      h('main', { class: 'home' },
        h('div', { class: 'parade', 'aria-hidden': 'true', dir: 'ltr' },
          'rnbqkp'.split('').map((t, i) => h('div', { class: 'piece ' + (i % 2 ? 'b' : 'w') }, h('span', { text: GLYPH[t] + '︎' })))),
        bubble.el,
        h('div', { class: 'menu' },
          h('button', { class: 'big learn', type: 'button', onclick: () => show(learnMenu) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '⭐' }),
            h('span', {}, h('strong', { text: S.learn }), h('small', { text: S.starsOf(stars) }))),
          h('button', { class: 'big play', type: 'button', onclick: () => show(playSetup) },
            h('span', { class: 'emo', 'aria-hidden': 'true', text: '🎲' }),
            h('span', {}, h('strong', { text: S.play }), h('small', { text: S.playSub })))),
        warn,
        h('p', { class: 'note', text: S.note })),
    ];
  }

  /* ---------- lessons ---------- */
  function learnMenu() {
    const bubble = Bubble();
    bubble.say(S.pick);
    return [
      Top(S.learn, () => show(home)),
      h('main', { class: 'learn' },
        bubble.el,
        h('div', { class: 'cards' }, LESSONS.map((L, i) => {
          const got = progress[L.t] || 0;
          let next = 0;
          while (next < 4 && got & (1 << next)) next++;
          if (got === 31) next = 0;
          const marks = [0, 1, 2, 3].map((k) => (got & (1 << k) ? '★' : '☆')).join('') + (got & 16 ? '🏅' : '');
          return h('button', { class: 'pcard', type: 'button', onclick: () => show(() => lesson(i, next)) },
            h('div', { class: 'piece w' }, h('span', { text: GLYPH[L.t] + '︎' })),
            h('strong', { text: S.Piece[L.t] }),
            h('span', { class: 'stars', dir: 'ltr', 'aria-label': bits(got) + ' / 5', text: marks }));
        }))),
    ];
  }

  function between(a, b) {
    const dr = R(b) - R(a), dc = C(b) - C(a);
    if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return [b];
    const out = [], step = Math.sign(dr) * 8 + Math.sign(dc);
    for (let s = a + step; s !== b; s += step) out.push(s);
    out.push(b);
    return out;
  }
  function dirOf(a, b) {
    const dr = R(b) - R(a), dc = C(b) - C(a);
    if (!dc) return dr < 0 ? 'up' : 'down';
    if (!dr) return 'side';
    return Math.abs(dr) === Math.abs(dc) ? 'diag' : 'hop';
  }
  const cheb = (a, b) => Math.max(Math.abs(R(a) - R(b)), Math.abs(C(a) - C(b)));

  /* One piece, five steps: 0 watch and follow, 1-3 star hunts, 4 quiz. */
  function lesson(li, stage) {
    const my = gen, L = LESSONS[li], t = L.t;
    const bubble = Bubble();
    let handler = () => {}, run = 0;
    const board = Board((s) => handler(s));
    const status = h('span', { class: 'quizmarks', dir: 'ltr' });
    const restart = stage === 0 ? intro : stage === 4 ? quiz : hunt;

    function complete(text, face) {
      handler = () => {};
      progress[t] = (progress[t] || 0) | (1 << stage);
      store.set('steps', progress);
      sfx.win(); confetti();
      bubble.say(text);
      const r = run;
      setTimeout(() => {
        if (my !== gen || r !== run) return;
        board.finish(face || '🌟', text, [
          Btn(S.again, restart, 'soft'),
          stage < 4 ? Btn(S.next + ' ' + fwd(), () => show(() => lesson(li, stage + 1))) : Btn(S.more, () => show(learnMenu)),
        ]);
      }, 900);
    }

    /* Step 0: the owl demonstrates each kind of move, then asks for them one at a time. */
    function intro() {
      const r = ++run, ok = () => my === gen && r === run, I = INTRO[t];
      const b = Array(64).fill(null);
      let hero = E.sq(I.at), target = -1, promoted = false;
      b[hero] = 'w' + t;
      (I.foes || []).forEach((n) => { b[E.sq(n)] = 'bp'; });
      handler = () => {};
      board.unfinish(); board.set(b);
      function draw() {
        board.clear('sel', 'dot', 'cap');
        for (let s = 0; s < 64; s++) board.deco(s, s === target && !b[s] ? '⭐' : '');
        board.mark(hero, 'sel');
        E.pieceMoves(b, hero, -1).forEach((m) => board.mark(m.to, m.cap ? 'cap' : 'dot'));
      }
      function go(to) {
        const cap = !!b[to];
        b[to] = b[hero]; b[hero] = null; board.move(hero, to); hero = to;
        if (b[to] === 'wp' && R(to) === 0) { b[to] = 'wq'; board.morph(to, 'wq'); promoted = true; }
        if (cap) sfx.cap(); else sfx.move();
      }
      function line(step, kind) {
        const [name, key] = step.split(':'), to = E.sq(name);
        if (key) return [to, S[key]];
        const d = dirOf(hero, to);
        return [to, d === 'hop' ? S[kind + 'Hop'] : S[kind](t, S.dir[d])];
      }
      function demo(i) {
        if (!ok()) return;
        if (i >= I.demo.length) return guide(0);
        const [to, text] = line(I.demo[i], 'demo');
        setTimeout(() => { if (ok()) { go(to); draw(); } }, 500);
        bubble.say(text, true, () => setTimeout(() => demo(i + 1), 500));
      }
      function guide(i) {
        if (!ok()) return;
        if (i >= I.guide.length) return complete(promoted ? S.queenUp : S.earned);
        const [to, text] = line(I.guide[i], 'guide');
        target = to; draw();
        bubble.say(text);
        handler = (s) => {
          if (s === hero) { bubble.say(text); return; }
          if (s !== target) { sfx.oops(); board.wiggle(hero); bubble.say(S.guideWrong + ' ' + text); return; }
          handler = () => {};
          go(s); sfx.star(); target = -1; draw();
          setTimeout(() => guide(i + 1), 800);
        };
      }
      draw();
      bubble.say(S.intro[t], true, () => setTimeout(() => demo(0), 300));
    }

    /* Steps 1-3: free practice, catching stars and capturing pawns. */
    function hunt() {
      const r = ++run, ok = () => my === gen && r === run, D = L.levels[stage - 1], tip = S.tips[t][stage - 1];
      const b = Array(64).fill(null);
      let hero = E.sq(D.at), moves = [];
      const stars = new Set((D.stars || []).map(E.sq)), foes = new Set((D.foes || []).map(E.sq));
      b[hero] = 'w' + t;
      (D.trees || []).forEach((n) => { b[E.sq(n)] = 'wx'; });
      foes.forEach((s) => { b[s] = 'bp'; });
      board.unfinish(); board.set(b);
      function draw() {
        board.clear('sel', 'dot', 'cap');
        for (let s = 0; s < 64; s++) board.deco(s, stars.has(s) ? '⭐' : b[s] === 'wx' ? '🌳' : '');
        board.mark(hero, 'sel');
        moves = E.pieceMoves(b, hero, -1);
        moves.forEach((m) => board.mark(m.to, m.cap ? 'cap' : 'dot'));
      }
      handler = (s) => {
        if (s === hero) { bubble.say(tip); return; }
        if (!moves.some((m) => m.to === s)) { sfx.oops(); board.wiggle(hero); return; }
        let got = false;
        if (t !== 'n') between(hero, s).forEach((q) => { if (stars.delete(q)) got = true; });
        else if (stars.delete(s)) got = true;
        const captured = foes.delete(s);
        b[s] = b[hero]; b[hero] = null; board.move(hero, s); hero = s;
        if (b[s] === 'wp' && R(s) === 0) { b[s] = 'wq'; board.morph(s, 'wq'); bubble.say(S.queenUp); }
        if (got) sfx.star(); else if (captured) sfx.cap(); else sfx.move();
        draw();
        if (!stars.size && !foes.size) { board.clear('sel', 'dot', 'cap'); return complete(S.earned); }
        if (!moves.length) {
          handler = () => {};
          bubble.say(S.stuck);
          setTimeout(() => { if (ok()) hunt(); }, 1800);
        }
      };
      draw();
      bubble.say(tip);
    }

    /* Step 4: no helper dots. Three stars are shown and only one can be reached in a single move. */
    function quiz() {
      const r = ++run, ok = () => my === gen && r === run, marks = [];
      let q = 0, right = 0;
      const paint = () => { status.textContent = marks.join('') + '⚪'.repeat(QUIZ_LEN - marks.length); };
      function ask() {
        if (!ok()) return;
        if (q >= QUIZ_LEN) return end();
        let b, hero, moves, wrongs, behind;
        for (;;) {
          b = Array(64).fill(null); behind = -1;
          hero = t === 'p' ? E.idx(2 + rand(5), rand(8)) : rand(64);
          b[hero] = 'w' + t;
          if ('rbq'.includes(t) && q >= 3) { // later questions put a tree in the way
            const near = E.pieceMoves(b, hero, -1).filter((m) => cheb(m.to, hero) === 1);
            const tree = pick(near).to, rr = 2 * R(tree) - R(hero), cc = 2 * C(tree) - C(hero);
            b[tree] = 'wx';
            if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) behind = E.idx(rr, cc);
          }
          moves = E.pieceMoves(b, hero, -1).map((m) => m.to);
          wrongs = [];
          for (let s = 0; s < 64; s++) if (s !== hero && !b[s] && !moves.includes(s) && cheb(s, hero) <= 2) wrongs.push(s);
          if (moves.length && wrongs.length >= 2) break;
        }
        const good = pick(moves), opts = new Set([good]);
        if (behind >= 0) opts.add(behind);
        while (opts.size < 3) opts.add(pick(wrongs));
        let first = true;
        board.unfinish(); board.set(b); board.clear('sel', 'dot', 'cap');
        for (let s = 0; s < 64; s++) board.deco(s, opts.has(s) ? '⭐' : b[s] === 'wx' ? '🌳' : '');
        board.mark(hero, 'sel');
        const question = q === 0 ? S.quizAsk(t) : S.quizNext;
        bubble.say(question);
        handler = (s) => {
          if (s === hero) { bubble.say(S.quizAsk(t)); return; }
          if (!opts.has(s)) return;
          if (s !== good) {
            first = false; opts.delete(s); board.deco(s, '❌');
            sfx.oops(); board.wiggle(hero); bubble.say(S.quizNo);
            return;
          }
          handler = () => {};
          if (first) right++;
          marks.push(first ? '✅' : '🔶'); paint();
          moves.forEach((m) => board.mark(m, 'dot')); // show the whole pattern as feedback
          board.deco(s, ''); board.move(hero, s);
          sfx.star(); q++;
          bubble.say(S.quizYes, true, () => setTimeout(ask, 900));
        };
      }
      function end() {
        if (right >= QUIZ_PASS) return complete(S.quizPass(t), '🏅');
        bubble.say(S.quizRetry);
        board.finish('💪', S.quizRetry, [Btn(S.again, quiz, 'soft'), Btn(S.practise, () => show(() => lesson(li, 0)))]);
      }
      paint();
      ask();
    }

    restart();
    const got = progress[t] || 0;
    return [
      Top(S.Piece[t], () => show(learnMenu)),
      h('main', { class: 'stage' },
        bubble.el,
        board.el,
        stage === 4 ? status : null,
        h('div', { class: 'bar' },
          h('div', { class: 'steps', dir: 'ltr' }, STAGE_ICONS.map((icon, i) =>
            h('button', { class: 'step' + (got & (1 << i) ? ' done' : ''), type: 'button', 'aria-label': S.stepNames[i],
              'aria-current': String(i === stage), onclick: () => show(() => lesson(li, i)), text: icon }))),
          h('button', { class: 'icon', type: 'button', 'aria-label': S.startOver, onclick: () => { sfx.tap(); restart(); }, text: '🔄' }))),
    ];
  }

  /* ---------- play ---------- */
  function playSetup() {
    const cfg = { level: store.get('level', 0), setup: store.get('setup', 'pawns') };
    const bubble = Bubble();
    bubble.say(S.who);
    function group(label, key, options) {
      const row = h('div', { class: 'choices', role: 'group', 'aria-label': label });
      options.forEach((o) => {
        const btn = h('button', { class: 'choice', type: 'button', 'aria-pressed': String(cfg[key] === o.v) },
          h('span', { class: 'emo', 'aria-hidden': 'true', text: o.face }), h('strong', { text: o.name }), h('small', { text: o.about }));
        btn.addEventListener('click', () => {
          cfg[key] = o.v; store.set(key, o.v); sfx.tap();
          row.querySelectorAll('.choice').forEach((x) => x.setAttribute('aria-pressed', String(x === btn)));
          bubble.say(o.name + '. ' + o.about + '.');
        });
        row.append(btn);
      });
      return h('section', {}, h('h2', { text: label }), row);
    }
    return [
      Top(S.play, () => show(home)),
      h('main', { class: 'setup' },
        bubble.el,
        group(S.playWith, 'level', S.bots.map((b, i) => ({ v: i, face: BOT_FACES[i], name: b.name, about: b.about }))
          .concat([{ v: null, face: '🧑‍🤝‍🧑', name: S.together, about: S.togetherSub }])),
        group(S.which, 'setup', [
          { v: 'pawns', face: '♟︎', name: S.pawns, about: S.pawnsSub },
          { v: 'full', face: '♛︎', name: S.full, about: S.fullSub },
        ]),
        Btn(S.start + ' ' + fwd(), () => show(() => play(cfg)), 'go')),
    ];
  }

  function play(cfg) {
    const my = gen, robot = cfg.level != null, bot = robot ? S.bots[cfg.level] : null, face = BOT_FACES[cfg.level];
    const bubble = Bubble(), board = Board(tap);
    const trayTop = h('div', { class: 'tray', dir: 'ltr' }), trayBot = h('div', { class: 'tray', dir: 'ltr' });
    let st, sel, moves, check, busy, over;

    function start() {
      st = E.newGame(cfg.setup); sel = -1; busy = false; over = false;
      board.unfinish(); board.set(st.board); refresh();
      bubble.say(robot ? S.youWhite : S.whiteFirst);
    }
    function refresh() {
      board.clear('sel', 'dot', 'cap', 'risky', 'last', 'check', 'hint');
      const info = E.status(st);
      moves = info.moves; check = info.check;
      const last = st.hist[st.hist.length - 1];
      if (last) { board.mark(last.m.from, 'last'); board.mark(last.m.to, 'last'); }
      if (check) board.mark(st.board.indexOf(st.turn + 'k'), 'check');
      const lost = { w: [], b: [] };
      st.hist.forEach((u) => { if (u.captured) lost[u.captured[0]].push(u.captured); });
      for (const [tray, col] of [[trayTop, 'w'], [trayBot, 'b']]) {
        tray.textContent = '';
        lost[col].sort((x, y) => E.VALUE[y[1]] - E.VALUE[x[1]])
          .forEach((code) => tray.append(h('span', { class: 'piece ' + col }, h('span', { text: GLYPH[code[1]] + '︎' }))));
      }
      return info;
    }
    function select(s) {
      sel = s;
      board.clear('sel', 'dot', 'cap', 'risky', 'hint');
      board.mark(s, 'sel');
      const isKing = st.board[s][1] === 'k';
      moves.filter((m) => m.from === s).forEach((m) => {
        board.mark(m.to, m.cap ? 'cap' : 'dot');
        if (isKing) return;
        E.make(st, m);
        if (E.attacked(st.board, m.to, st.turn)) board.mark(m.to, 'risky');
        E.undo(st);
      });
    }
    function tap(s) {
      if (busy || over) return;
      const m = sel >= 0 && moves.find((x) => x.from === sel && x.to === s);
      if (m) return move(m);
      const p = st.board[s];
      if (p && p[0] === st.turn) {
        if (moves.some((x) => x.from === s)) { sfx.tap(); select(s); bubble.say(S.Piece[p[1]]); return; }
        sfx.oops(); board.wiggle(s);
        bubble.say(check ? S.kingInCheck : S.cantMove);
      } else {
        sel = -1; board.clear('sel', 'dot', 'cap', 'risky', 'hint');
        if (p) board.wiggle(s);
      }
    }
    function move(m) {
      const who = st.turn, u = E.make(st, m);
      sel = -1;
      board.move(m.from, m.to);
      if (m.ep) board.remove(u.capSq);
      if (m.castle) board.move(u.rookFrom, u.rookTo);
      if (m.promo) board.morph(m.to, who + 'q');
      const info = refresh();
      if (info.check && !info.over) sfx.check(); else if (u.captured) sfx.cap(); else sfx.move();
      if (info.over) return finish(info, who);
      const took = u.captured && S.piece[u.captured[1]];
      if (!robot) {
        bubble.say((info.check ? S.check : took ? S.took2p(S.side[who], took) : '') + S.turn2p(S.side[st.turn]), !!(info.check || took));
      } else if (who === 'w') {
        const msg = m.promo ? S.promo : info.check ? S.checkGive : took ? S.took(took) : null;
        if (msg) bubble.say(msg); else bubble.say(S.thinking(bot.name), false);
        busy = true;
        setTimeout(() => { if (my !== gen) return; busy = false; move(E.best(st, cfg.level)); }, msg ? 2200 : 900);
      } else {
        const msg = info.check ? S.checkGet : took ? S.botTook(bot.name, took) : S.yourTurn;
        bubble.say(msg, msg !== S.yourTurn);
      }
    }
    function finish(info, who) {
      over = true;
      let icon = '🤝', text = S.tie;
      if (info.over === 'mate') {
        const youWon = !robot || who === 'w';
        icon = youWon ? '🏆' : face;
        text = !robot ? S.mate2p(S.side[who]) : youWon ? S.youWin : S.botWin(bot.name);
        if (youWon) { sfx.win(); confetti(); }
      }
      bubble.say(text);
      setTimeout(() => {
        if (my === gen && over) board.finish(icon, text, [Btn(S.playAgain, start), Btn(S.home, () => show(home), 'soft')]);
      }, 1200);
    }
    function hint() {
      if (busy || over) return;
      const m = E.best(st, 2);
      if (!m) return;
      sel = -1; board.clear('sel', 'dot', 'cap', 'risky', 'hint');
      board.mark(m.from, 'hint'); board.mark(m.to, 'hint');
      sfx.tap();
      bubble.say(S.hint(S.piece[st.board[m.from][1]]));
    }
    function takeBack() {
      if (busy || !st.hist.length) return;
      E.undo(st);
      if (robot && st.turn !== 'w') E.undo(st);
      over = false; sel = -1;
      board.unfinish(); board.set(st.board); refresh(); sfx.tap();
      bubble.say(S.tryOther);
    }

    start();
    return [
      Top(robot ? S.youAnd(bot.name) + ' ' + face : S.playTogether, () => show(playSetup)),
      h('main', { class: 'stage' },
        bubble.el, trayTop, board.el, trayBot,
        h('div', { class: 'bar' },
          Btn('💡 ' + S.help, hint, 'soft'), Btn('↩ ' + S.takeBack, takeBack, 'soft'), Btn('🔄 ' + S.newGame, start, 'soft'))),
    ];
  }

  applyLang();
  show(home);
})();
