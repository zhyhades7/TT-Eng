const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const theme = require('../../utils/theme');

Page({
  data: {
    list: [],
    masteredCount: 0,
    themeStyle: '',
    pendingDeleteWord: '',
  },

  onShow() {
    const list = storage.getVocabList().sort((a, b) => b.addedAt - a.addedAt);
    this.setData({
      list,
      masteredCount: list.filter((w) => w.mastered).length,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onPlay(e) {
    const word = e.currentTarget.dataset.word;
    audio.playWord(word);
  },

  onDelete(e) {
    const word = e.currentTarget.dataset.word;
    this.setData({ pendingDeleteWord: word });
  },

  onCancelDelete() {
    this.setData({ pendingDeleteWord: '' });
  },

  onConfirmDelete() {
    const word = this.data.pendingDeleteWord;
    if (!word) return;
    storage.removeWord(word);
    this.setData({ pendingDeleteWord: '' });
    this.onShow();
  },

  onGoReview() {
    if (this.data.list.length === 0) {
      wx.showToast({ title: '词汇本还是空的，先去闯一次冒险吧', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/review/review' });
  },

  noop() {},
});
