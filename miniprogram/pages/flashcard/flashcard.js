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
    flipped: false,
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

  onFlip() {
    this.setData({ flipped: !this.data.flipped });
  },

  onPlayAudio() {
    if (this.data.current) audio.playWord(this.data.current.word);
  },

  advance(correct) {
    const queue = this.data.queue.slice(1);
    const word = this.data.current.word;

    storage.recordSrsResult(word, correct);
    const newlyUnlocked = storage.recordReview();
    if (newlyUnlocked.length) {
      this.sessionNewBadges = this.sessionNewBadges.concat(newlyUnlocked);
    }

    const reviewedCount = this.data.reviewedCount + 1;
    const correctCount = this.data.correctCount + (correct ? 1 : 0);

    if (queue.length === 0) {
      this.setData({
        queue,
        current: null,
        finished: true,
        reviewedCount,
        correctCount,
        flipped: false,
        newBadges: this.sessionNewBadges,
      });
    } else {
      this.setData({
        queue,
        current: queue[0],
        flipped: false,
        reviewedCount,
        correctCount,
      });
    }
  },

  onKnow() {
    this.advance(true);
  },

  onDontKnow() {
    // 还不熟：这次判定为答错，SRS 会让这个词很快再出现，不会真的标记掌握
    this.advance(false);
  },

  onBackToVocab() {
    wx.navigateBack();
  },
});
