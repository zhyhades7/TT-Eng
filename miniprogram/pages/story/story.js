const api = require('../../utils/api');
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const themeUtil = require('../../utils/theme');
const dictionary = require('../../utils/dictionary');
const { buildRenderedScene } = require('../../utils/text');

const MOOD_GRADIENTS = {
  forest: 'linear-gradient(135deg, #6B8F71, #3F5E45)',
  space: 'linear-gradient(135deg, #4A5A8C, #232B4D)',
  ocean: 'linear-gradient(135deg, #3E7C9E, #1F4A63)',
  city: 'linear-gradient(135deg, #8C7A5A, #4F4534)',
  mystery: 'linear-gradient(135deg, #6B5A8C, #3A2E52)',
  desert: 'linear-gradient(135deg, #D9A441, #B5651D)',
  village: 'linear-gradient(135deg, #A3763F, #6B4A26)',
  ruins: 'linear-gradient(135deg, #8C5A3C, #4A3421)',
  snow: 'linear-gradient(135deg, #A9BFCB, #5E7A8C)',
  cave: 'linear-gradient(135deg, #4A4038, #211C18)',
  cyber: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
};

Page({
  data: {
    theme: '',
    themeId: '',
    level: 'cet4',
    loading: true,
    errorMsg: '',
    paragraphs: [],
    hint_zh: '',
    showHint: false,
    choices: [],
    isEnding: false,
    moodGradient: MOOD_GRADIENTS.forest,
    usedFallback: false,
    activeVocab: null,
    endStats: { scenesRead: 0, newWords: 0 },
    nodeId: null,
    newBadges: [],
    currentScene: null,
    isFavorited: false,
    themeStyle: '',
    lookupLoading: false,
    lookupResult: null,
  },

  historyLines: [],
  sessionWordSet: null,

  onLoad(options) {
    if (options.resume === '1') {
      this.loadFromSave();
      return;
    }

    const theme = decodeURIComponent(options.theme || '一场意外的冒险');
    const level = decodeURIComponent(options.level || 'cet4');
    const themeId = options.themeId ? decodeURIComponent(options.themeId) : '';
    this.sessionWordSet = new Set();
    this.historyLines = [];
    this.setData({
      theme,
      themeId,
      level,
      endStats: { scenesRead: 0, newWords: 0 },
      themeStyle: themeUtil.buildThemeStyle(storage.getEquippedSkinId()),
    });
    this.fetchStart();
  },

  // 从存档恢复：直接把上次保存的那个场景重新渲染出来，不重新请求、不重复计入统计数据
  // （统计数据在第一次看到这个场景时就已经记过了）。
  loadFromSave() {
    const save = storage.getStoryProgress();
    if (!save) {
      wx.showToast({ title: '没找到存档，去开一段新的冒险吧', icon: 'none' });
      wx.navigateBack();
      return;
    }

    this.sessionWordSet = new Set(save.sessionWords || []);
    this.historyLines = save.historyLines || [];

    const scene = save.scene;
    const paragraphs = buildRenderedScene(scene.text_en, scene.vocab);

    this.setData({
      theme: save.theme,
      themeId: save.themeId || '',
      level: save.level,
      themeStyle: themeUtil.buildThemeStyle(storage.getEquippedSkinId()),
      loading: false,
      paragraphs,
      hint_zh: scene.hint_zh || '',
      showHint: false,
      choices: scene.choices || [],
      isEnding: false,
      moodGradient: MOOD_GRADIENTS[scene.mood] || MOOD_GRADIENTS.forest,
      usedFallback: !!save.usedFallback,
      nodeId: save.nodeId,
      endStats: save.endStats || { scenesRead: 0, newWords: 0 },
      currentScene: scene,
      isFavorited: !!storage.findFavoriteByText(scene.text_en),
    });
  },

  fetchStart() {
    this.setData({ loading: true, errorMsg: '' });
    const { apiKey, baseUrl, model } = storage.getApiRequestFields();
    api
      .startStory({
        theme: this.data.theme,
        themeId: this.data.themeId,
        level: this.data.level,
        apiKey,
        apiBaseUrl: baseUrl,
        apiModel: model,
      })
      .then((res) => this.applyScene(res))
      .catch((err) => this.handleError(err));
  },

  fetchNext(choiceId, choiceText) {
    this.setData({ loading: true, errorMsg: '' });
    const { apiKey, baseUrl, model } = storage.getApiRequestFields();
    api
      .nextStory({
        theme: this.data.theme,
        level: this.data.level,
        historySummary: this.historyLines.join('\n') || '（无）',
        lastChoiceText: choiceText,
        nodeId: this.data.nodeId,
        choiceId,
        apiKey,
        apiBaseUrl: baseUrl,
        apiModel: model,
      })
      .then((res) => this.applyScene(res))
      .catch((err) => this.handleError(err));
  },

  applyScene(res) {
    const scene = res.scene;
    const paragraphs = buildRenderedScene(scene.text_en, scene.vocab);

    if (scene.vocab && scene.vocab.length) {
      storage.addVocabWords(scene.vocab);
      scene.vocab.forEach((v) => this.sessionWordSet.add(v.word.toLowerCase()));
    }

    const endStats = {
      scenesRead: this.data.endStats.scenesRead + 1,
      newWords: this.sessionWordSet.size,
    };

    this.setData({
      loading: false,
      paragraphs,
      hint_zh: scene.hint_zh || '',
      showHint: false,
      choices: scene.choices || [],
      isEnding: !!scene.is_ending,
      moodGradient: MOOD_GRADIENTS[scene.mood] || MOOD_GRADIENTS.forest,
      usedFallback: !!res.used_fallback,
      nodeId: res.node_id,
      endStats,
      currentScene: scene,
      isFavorited: !!storage.findFavoriteByText(scene.text_en),
    });

    const wordCount = scene.text_en.trim().split(/\s+/).filter(Boolean).length;
    storage.recordSceneRead(wordCount);

    if (scene.is_ending) {
      const newBadges = storage.recordStoryCompleted();
      this.setData({ newBadges });
      storage.clearStoryProgress();
    } else {
      const summary = scene.text_en.slice(0, 90).replace(/\s+/g, ' ');
      this.historyLines.push(`- ${summary}...`);

      storage.saveStoryProgress({
        theme: this.data.theme,
        themeId: this.data.themeId,
        level: this.data.level,
        historyLines: this.historyLines,
        nodeId: res.node_id,
        scene,
        usedFallback: !!res.used_fallback,
        sessionWords: Array.from(this.sessionWordSet),
        endStats,
      });
    }
  },

  handleError(err) {
    this.setData({ loading: false, errorMsg: err.message || '出错了，请重试' });
  },

  onRetry() {
    if (this.historyLines.length === 0) {
      this.fetchStart();
    } else {
      wx.showToast({ title: '请点击选项重新推进故事', icon: 'none' });
      this.setData({ errorMsg: '' });
    }
  },

  onToggleHint() {
    this.setData({ showHint: !this.data.showHint });
  },

  onToggleFavorite() {
    const scene = this.data.currentScene;
    if (!scene) return;

    const existing = storage.findFavoriteByText(scene.text_en);
    if (existing) {
      storage.removeFavorite(existing.id);
      this.setData({ isFavorited: false });
      wx.showToast({ title: '已取消收藏', icon: 'none' });
    } else {
      storage.addFavorite({
        theme: this.data.theme,
        level: this.data.level,
        text_en: scene.text_en,
        hint_zh: scene.hint_zh,
        vocab: scene.vocab,
        mood: scene.mood,
      });
      this.setData({ isFavorited: true });
      wx.showToast({ title: '已收藏这段故事', icon: 'none' });
    }
  },

  // 正文里点了一个词：命中 AI 精选生词表就用现成数据直接弹出；
  // 普通词（没被标成生词，但孩子也不认识）现查一次免费词典接口。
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

  onCloseBadge() {
    this.setData({ newBadges: [] });
  },

  noop() {},

  onPlayVocabAudio() {
    if (this.data.activeVocab) {
      audio.playWord(this.data.activeVocab.word);
    }
  },

  onChoice(e) {
    const { id, text } = e.currentTarget.dataset;
    this.fetchNext(id, text);
  },

  onGoVocab() {
    wx.navigateTo({ url: '/pages/vocab/vocab' });
  },

  onRestart() {
    const themeIdParam = this.data.themeId ? `&themeId=${encodeURIComponent(this.data.themeId)}` : '';
    wx.redirectTo({
      url: `/pages/story/story?theme=${encodeURIComponent(this.data.theme)}&level=${encodeURIComponent(this.data.level)}${themeIdParam}`,
    });
  },

  onBackHome() {
    wx.navigateBack();
  },
});
