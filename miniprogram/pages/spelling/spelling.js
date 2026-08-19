const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const theme = require('../../utils/theme');

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

Page({
  data: {
    queue: [],
    current: null,
    inputValue: '',
    checked: false,
    isCorrect: false,
    reviewedCount: 0,
    correctCount: 0,
    totalToReview: 0,
    finished: false,
    newBadges: [],
    themeStyle: '',
  },

  sessionNewBadges: [],

  onLoad() {
    const due = storage.getDueVocabList();
    const pool = due.length > 0 ? due : storage.getVocabList();
    const queue = shuffle(pool);

    this.setData({
      queue,
      totalToReview: queue.length,
      current: queue[0] || null,
      finished: queue.length === 0,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onPlayAudio() {
    if (this.data.current) audio.playWord(this.data.current.word);
  },

  onCheck() {
    if (this.data.checked) return;
    const guess = this.data.inputValue.trim().toLowerCase();
    if (!guess) {
      wx.showToast({ title: '先写下你的答案吧', icon: 'none' });
      return;
    }
    const isCorrect = guess === this.data.current.word.toLowerCase();
    this.setData({ checked: true, isCorrect });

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
      this.setData({
        queue,
        current: queue[0],
        inputValue: '',
        checked: false,
        isCorrect: false,
        reviewedCount,
        correctCount,
      });
    }
  },

  onBackToReview() {
    wx.navigateBack();
  },
});
