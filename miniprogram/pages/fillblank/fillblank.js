const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildBlankSentence(word, example) {
  if (!example) return null;
  const re = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
  if (!re.test(example)) return null;
  return example.replace(re, '____');
}

function buildChoices(correctWord, allWords) {
  const others = allWords.filter((w) => w.word.toLowerCase() !== correctWord.toLowerCase());
  const distractors = shuffle(others)
    .slice(0, 3)
    .map((w) => w.word);
  return shuffle([correctWord, ...distractors]);
}

Page({
  data: {
    queue: [],
    current: null,
    blankSentence: '',
    choices: [],
    checked: false,
    selectedChoice: '',
    isCorrect: false,
    reviewedCount: 0,
    correctCount: 0,
    totalToReview: 0,
    finished: false,
    noPlayableWords: false,
    newBadges: [],
    themeStyle: '',
  },

  sessionNewBadges: [],
  allWords: [],

  onLoad() {
    const allWords = storage.getVocabList();
    this.allWords = allWords;

    const due = storage.getDueVocabList();
    const pool = due.length > 0 ? due : allWords;

    const queue = shuffle(pool).filter((w) => buildBlankSentence(w.word, w.example));

    if (queue.length === 0) {
      this.setData({ noPlayableWords: true, themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()) });
      return;
    }

    this.setData({
      queue,
      totalToReview: queue.length,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
    this.loadQuestion(queue[0]);
  },

  loadQuestion(word) {
    this.setData({
      current: word,
      blankSentence: buildBlankSentence(word.word, word.example),
      choices: buildChoices(word.word, this.allWords),
      checked: false,
      selectedChoice: '',
      isCorrect: false,
    });
  },

  onSelectChoice(e) {
    if (this.data.checked) return;
    const choice = e.currentTarget.dataset.choice;
    const isCorrect = choice.toLowerCase() === this.data.current.word.toLowerCase();

    this.setData({ checked: true, selectedChoice: choice, isCorrect });

    storage.recordSrsResult(this.data.current.word, isCorrect);
    const newlyUnlocked = storage.recordReview();
    if (newlyUnlocked.length) {
      this.sessionNewBadges = this.sessionNewBadges.concat(newlyUnlocked);
    }
  },

  onNext() {
    const queue = this.data.queue.slice(1);
    const reviewedCount = this.data.reviewedCount + 1;
    const correctCount = this.data.correctCount + (this.data.isCorrect ? 1 : 0);

    if (queue.length === 0) {
      this.setData({
        queue,
        current: null,
        finished: true,
        reviewedCount,
        correctCount,
        newBadges: this.sessionNewBadges,
      });
    } else {
      this.setData({ queue, reviewedCount, correctCount });
      this.loadQuestion(queue[0]);
    }
  },

  onBackToReview() {
    wx.navigateBack();
  },
});
