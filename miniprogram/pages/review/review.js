const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

Page({
  data: {
    dueCount: 0,
    totalCount: 0,
    masteredCount: 0,
    themeStyle: '',
  },

  onShow() {
    this.setData({
      dueCount: storage.getDueCount(),
      totalCount: storage.getVocabList().length,
      masteredCount: storage.getMasteredCount(),
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  checkHasWords() {
    if (this.data.totalCount === 0) {
      wx.showToast({ title: '词汇本还是空的，先去闯一次冒险吧', icon: 'none' });
      return false;
    }
    return true;
  },

  onStartFlashcard() {
    if (!this.checkHasWords()) return;
    wx.navigateTo({ url: '/pages/flashcard/flashcard' });
  },

  onStartSpelling() {
    if (!this.checkHasWords()) return;
    wx.navigateTo({ url: '/pages/spelling/spelling' });
  },

  onStartFillblank() {
    if (!this.checkHasWords()) return;
    if (this.data.totalCount < 4) {
      wx.showToast({ title: '词汇量至少要有 4 个才能玩选词填空', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/fillblank/fillblank' });
  },

  onGoVocab() {
    wx.navigateTo({ url: '/pages/vocab/vocab' });
  },
});
