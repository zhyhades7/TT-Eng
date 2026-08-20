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
    pendingRemoveId: null,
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
