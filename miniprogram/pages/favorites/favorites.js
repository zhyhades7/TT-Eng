const storage = require('../../utils/storage');
const theme = require('../../utils/theme');
const audio = require('../../utils/audio');
const { buildRenderedScene } = require('../../utils/text');

function formatDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

Page({
  data: {
    favorites: [],
    activeFavorite: null,
    activeParagraphs: [],
    activeVocab: null,
    themeStyle: '',
  },

  onShow() {
    const list = storage.getFavorites().map((f) => ({
      ...f,
      dateText: formatDate(f.savedAt),
      preview: `${f.text_en.slice(0, 60).replace(/\s+/g, ' ')}...`,
    }));

    this.setData({
      favorites: list,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onOpenFavorite(e) {
    const item = e.currentTarget.dataset.item;
    const paragraphs = buildRenderedScene(item.text_en, item.vocab);
    this.setData({ activeFavorite: item, activeParagraphs: paragraphs });
  },

  onCloseFavorite() {
    this.setData({ activeFavorite: null, activeParagraphs: [] });
  },

  onTapVocab(e) {
    const vocab = e.currentTarget.dataset.vocab;
    if (!vocab) return;
    this.setData({ activeVocab: vocab });
  },

  onCloseVocab() {
    this.setData({ activeVocab: null });
  },

  onPlayVocabAudio() {
    if (this.data.activeVocab) audio.playWord(this.data.activeVocab.word);
  },

  onRemove(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除收藏',
      content: '确定要删除这篇收藏吗？',
      success: (res) => {
        if (!res.confirm) return;
        storage.removeFavorite(id);
        this.setData({ activeFavorite: null });
        this.onShow();
      },
    });
  },

  noop() {},
});
