const api = require('../../utils/api');
const storage = require('../../utils/storage');
const audio = require('../../utils/audio');
const themeUtil = require('../../utils/theme');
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
    themeStyle: '',
  },

  historyLines: [],
  sessionWordSet: null,

  onLoad(options) {
    const theme = decodeURIComponent(options.theme || '一场意外的冒险');
    const level = decodeURIComponent(options.level || 'cet4');
    this.sessionWordSet = new Set();
    this.setData({
      theme,
      level,
      endStats: { scenesRead: 0, newWords: 0 },
      themeStyle: themeUtil.buildThemeStyle(storage.getEquippedSkinId()),
    });
    this.fetchStart();
  },

  fetchStart() {
    this.setData({ loading: true, errorMsg: '' });
    api
      .startStory({ theme: this.data.theme, level: this.data.level, apiKey: storage.getApiKey() })
      .then((res) => this.applyScene(res))
      .catch((err) => this.handleError(err));
  },

  fetchNext(choiceId, choiceText) {
    this.setData({ loading: true, errorMsg: '' });
    api
      .nextStory({
        theme: this.data.theme,
        level: this.data.level,
        historySummary: this.historyLines.join('\n') || '（无）',
        lastChoiceText: choiceText,
        nodeId: this.data.nodeId,
        choiceId,
        apiKey: storage.getApiKey(),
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
    });

    const wordCount = scene.text_en.trim().split(/\s+/).filter(Boolean).length;
    storage.recordSceneRead(wordCount);

    if (scene.is_ending) {
      const newBadges = storage.recordStoryCompleted();
      this.setData({ newBadges });
    } else {
      const summary = scene.text_en.slice(0, 90).replace(/\s+/g, ' ');
      this.historyLines.push(`- ${summary}...`);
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

  onTapVocab(e) {
    const vocab = e.currentTarget.dataset.vocab;
    if (!vocab) return;
    this.setData({ activeVocab: vocab });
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
    wx.redirectTo({
      url: `/pages/story/story?theme=${encodeURIComponent(this.data.theme)}&level=${encodeURIComponent(this.data.level)}`,
    });
  },

  onBackHome() {
    wx.navigateBack();
  },
});
