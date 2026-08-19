const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return '••••••••';
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

Page({
  data: {
    hasKey: false,
    maskedKey: '',
    inputValue: '',
    themeStyle: '',
  },

  onShow() {
    const key = storage.getApiKey();
    this.setData({
      hasKey: !!key,
      maskedKey: maskKey(key),
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onSave() {
    const key = this.data.inputValue.trim();
    if (!key) {
      wx.showToast({ title: '先粘贴你的 API Key', icon: 'none' });
      return;
    }
    storage.setApiKey(key);
    wx.showToast({ title: '已保存，AI 剧情生效啦', icon: 'none' });
    this.setData({
      hasKey: true,
      maskedKey: maskKey(key),
      inputValue: '',
    });
  },

  onClear() {
    wx.showModal({
      title: '清除 API Key',
      content: '清除后会退回使用离线体验故事，确定吗？',
      success: (res) => {
        if (!res.confirm) return;
        storage.clearApiKey();
        this.setData({ hasKey: false, maskedKey: '', inputValue: '' });
        wx.showToast({ title: '已清除', icon: 'none' });
      },
    });
  },
});
