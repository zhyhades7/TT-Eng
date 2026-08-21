const storage = require('../../utils/storage');
const theme = require('../../utils/theme');
const audio = require('../../utils/audio');
const dictionary = require('../../utils/dictionary');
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
    pendingRemoveId: null,
    lookupLoading: false,
    lookupResult: null,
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

  onTapWord(e) {
    const token = e.currentTarget.dataset.token;
    if (!token) return;

    if (token.isVocab) {
      this.setData({ activeVocab: token.vocab });
      return;
    }
    if (!token.isWord) return;
    this.lookupPlainWord(token.text);
  },

  lookupPlainWord(word) {
    this.setData({ lookupLoading: true, lookupResult: null });
    dictionary
      .lookupWord(word)
      .then((result) => {
        if (!result) {
          this.setData({ lookupLoading: false });
          wx.showToast({ title: '没查到这个词', icon: 'none' });
          return;
        }
        this.setData({ lookupLoading: false, lookupResult: result });
      })
      .catch((err) => {
        this.setData({ lookupLoading: false });
        wx.showToast({ title: err.message || '查词失败', icon: 'none' });
      });
  },

  onCloseLookup() {
    this.setData({ lookupResult: null });
  },

  onPlayLookupAudio() {
    if (this.data.lookupResult) audio.playWord(this.data.lookupResult.word);
  },

  onAddLookupToVocab() {
    const result = this.data.lookupResult;
    if (!result) return;
    storage.addVocabWords([{ word: result.word, phonetic: '', zh: result.explain, example: '' }]);
    wx.showToast({ title: '已加入词汇本', icon: 'none' });
    this.setData({ lookupResult: null });
  },

  onCloseVocab() {
    this.setData({ activeVocab: null });
  },

  onPlayVocabAudio() {
    if (this.data.activeVocab) audio.playWord(this.data.activeVocab.word);
  },

  onRemove(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ pendingRemoveId: id });
  },

  onCancelRemove() {
    this.setData({ pendingRemoveId: null });
  },

  onConfirmRemove() {
    const id = this.data.pendingRemoveId;
    if (!id) return;
    storage.removeFavorite(id);
    this.setData({ activeFavorite: null, pendingRemoveId: null });
    this.onShow();
  },

  noop() {},
});
