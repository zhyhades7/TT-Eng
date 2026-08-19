const storage = require('../../utils/storage');
const theme = require('../../utils/theme');
const { SKIN_CATALOG } = require('../../utils/skins');

Page({
  data: {
    coins: 0,
    skins: [],
    themeStyle: '',
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const coins = storage.getStats().coins;
    const equippedId = storage.getEquippedSkinId();
    const ownedIds = new Set(storage.getOwnedSkinIds());

    const skins = SKIN_CATALOG.map((s) => ({
      ...s,
      owned: ownedIds.has(s.id),
      equipped: s.id === equippedId,
    }));

    this.setData({
      coins,
      skins,
      themeStyle: theme.buildThemeStyle(equippedId),
    });
  },

  onTapSkin(e) {
    const skin = e.currentTarget.dataset.skin;

    if (skin.equipped) return;

    if (skin.owned) {
      storage.equipSkin(skin.id);
      wx.showToast({ title: `已换上「${skin.name}」`, icon: 'none' });
      this.refresh();
      return;
    }

    wx.showModal({
      title: '购买皮肤',
      content: `花费 ${skin.price} TT Coin 购买并装扮「${skin.name}」？`,
      confirmText: '购买',
      success: (res) => {
        if (!res.confirm) return;
        const result = storage.purchaseSkin(skin.id);
        if (result.ok) {
          wx.showToast({ title: `购买成功，已装扮「${skin.name}」`, icon: 'none' });
          this.refresh();
        } else if (result.reason === 'not_enough_coins') {
          wx.showToast({ title: `TT Coin 不够啦，还差 ${result.missing} 个`, icon: 'none' });
        } else {
          wx.showToast({ title: '出错了，再试一次吧', icon: 'none' });
        }
      },
    });
  },
});
