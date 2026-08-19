const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const theme = require('../../utils/theme');

Page({
  data: {
    list: [],
    masteredCount: 0,
    themeStyle: '',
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
    wx.showModal({
      title: '删除单词',
      content: `确定要从词汇本删除 "${word}" 吗？`,
      success: (res) => {
        if (res.confirm) {
          storage.removeWord(word);
          this.onShow();
        }
      },
    });
  },

  onGoReview() {
    if (this.data.list.length === 0) {
      wx.showToast({ title: '词汇本还是空的，先去闯一次冒险吧', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: '/pages/review/review' });
  },
});
