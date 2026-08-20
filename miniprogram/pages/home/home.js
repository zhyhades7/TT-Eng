const storage = require('../../utils/storage');
const theme = require('../../utils/theme');

const THEMES = [
  { id: 'space', label: '太空探险', emoji: '🚀' },
  { id: 'mystery', label: '校园悬疑', emoji: '🔍' },
  { id: 'forest', label: '奇幻森林', emoji: '🌲' },
  { id: 'island', label: '无人岛求生', emoji: '🏝️' },
  { id: 'city', label: '未来都市', emoji: '🌆' },
  { id: 'custom', label: '自定义', emoji: '✏️' },
];

// 难度分类：初中/高中/大学下面各有具体年级/阶段的下拉选项，雅思是独立单选项（没有下拉）
const LEVEL_CATEGORIES = [
  {
    id: 'junior',
    label: '初中',
    subLevels: [
      { id: 'junior1', label: '初一' },
      { id: 'junior2', label: '初二' },
      { id: 'junior3', label: '初三' },
    ],
  },
  {
    id: 'senior',
    label: '高中',
    subLevels: [
      { id: 'senior1', label: '高一' },
      { id: 'senior2', label: '高二' },
      { id: 'senior3', label: '高三' },
    ],
  },
  {
    id: 'university',
    label: '大学',
    subLevels: [
      { id: 'cet4', label: '四级' },
      { id: 'cet6', label: '六级' },
    ],
  },
  {
    id: 'ielts',
    label: '雅思',
    subLevels: null,
  },
];

function resolveLevelDisplay(levelId) {
  for (const cat of LEVEL_CATEGORIES) {
    if (!cat.subLevels) {
      if (cat.id === levelId) return `${cat.label}`;
      continue;
    }
    const sub = cat.subLevels.find((s) => s.id === levelId);
    if (sub) return `${cat.label} · ${sub.label}`;
  }
  return '大学 · 四级';
}

function resolveCategoryId(levelId) {
  for (const cat of LEVEL_CATEGORIES) {
    if (cat.id === levelId) return cat.id;
    if (cat.subLevels && cat.subLevels.some((s) => s.id === levelId)) return cat.id;
  }
  return 'university';
}

Page({
  data: {
    themes: THEMES,
    levelCategories: LEVEL_CATEGORIES,
    selectedId: 'space',
    customTheme: '',
    selectedLevel: 'cet4',
    selectedLevelDisplay: '',
    selectedCategoryId: 'university',
    openCategoryId: '',
    openSubLevels: [],
    stats: { storiesCompleted: 0, totalScenesRead: 0, totalWordsRead: 0, streakDays: 0, coins: 0, reviewCount: 0 },
    vocabCount: 0,
    masteredCount: 0,
    checkedInToday: false,
    badgeProgress: { owned: 0, total: 0 },
    latestUnlock: null,
    dueCount: 0,
    newBadges: [],
    savedStory: null,
    themeStyle: '',
    pendingStart: null,
  },

  onShow() {
    const { ownedCount, totalCount } = storage.getBadgeStatus();
    const selectedLevel = storage.getLevel();
    const save = storage.getStoryProgress();

    this.setData({
      stats: storage.getStats(),
      vocabCount: storage.getVocabList().length,
      masteredCount: storage.getMasteredCount(),
      dueCount: storage.getDueCount(),
      selectedLevel,
      selectedLevelDisplay: resolveLevelDisplay(selectedLevel),
      selectedCategoryId: resolveCategoryId(selectedLevel),
      checkedInToday: storage.hasCheckedInToday(),
      badgeProgress: { owned: ownedCount, total: totalCount },
      latestUnlock: storage.getLatestUnlock(),
      savedStory: save
        ? {
            theme: save.theme,
            themeId: save.themeId,
            level: save.level,
            levelDisplay: resolveLevelDisplay(save.level),
            scenesRead: (save.endStats && save.endStats.scenesRead) || 0,
          }
        : null,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onCheckIn() {
    const result = storage.checkIn();
    if (result.alreadyChecked) {
      wx.showToast({ title: '今天已经签到过啦', icon: 'none' });
      return;
    }
    wx.showToast({ title: `签到成功 +${result.coinsEarned} TT Coin`, icon: 'none' });
    this.setData({
      stats: storage.getStats(),
      checkedInToday: true,
      newBadges: result.newlyUnlocked,
    });
  },

  onCloseBadge() {
    this.setData({ newBadges: [] });
  },

  noop() {},

  onSelectTheme(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ selectedId: id });
  },

  selectLevel(id) {
    this.setData({
      selectedLevel: id,
      selectedLevelDisplay: resolveLevelDisplay(id),
      selectedCategoryId: resolveCategoryId(id),
    });
    storage.setLevel(id);
  },

  onToggleCategory(e) {
    const id = e.currentTarget.dataset.id;
    const cat = LEVEL_CATEGORIES.find((c) => c.id === id);

    if (!cat.subLevels) {
      // 雅思这种没有下拉的分类：直接选中，收起任何已经展开的下拉
      this.selectLevel(cat.id);
      this.setData({ openCategoryId: '', openSubLevels: [] });
      return;
    }

    if (this.data.openCategoryId === id) {
      this.setData({ openCategoryId: '', openSubLevels: [] });
    } else {
      this.setData({ openCategoryId: id, openSubLevels: cat.subLevels });
    }
  },

  onSelectSubLevel(e) {
    const id = e.currentTarget.dataset.id;
    this.selectLevel(id);
    this.setData({ openCategoryId: '', openSubLevels: [] });
  },

  onCustomInput(e) {
    this.setData({ customTheme: e.detail.value });
  },

  onStart() {
    const selected = THEMES.find((t) => t.id === this.data.selectedId);
    let themeText = selected ? selected.label : '一场意外的冒险';
    const themeId = this.data.selectedId;

    if (this.data.selectedId === 'custom') {
      const custom = this.data.customTheme.trim();
      if (!custom) {
        wx.showToast({ title: '请先填写你想要的冒险主题', icon: 'none' });
        return;
      }
      themeText = custom;
    }

    if (this.data.savedStory) {
      this.setData({ pendingStart: { themeText, themeId } });
      return;
    }

    this.goToStory(themeText, this.data.selectedLevel, themeId);
  },

  onCancelPendingStart() {
    this.setData({ pendingStart: null });
  },

  onConfirmPendingStart() {
    const pending = this.data.pendingStart;
    if (!pending) return;
    storage.clearStoryProgress();
    this.setData({ pendingStart: null, savedStory: null });
    this.goToStory(pending.themeText, this.data.selectedLevel, pending.themeId);
  },

  goToStory(themeText, level, themeId) {
    const themeIdParam = themeId ? `&themeId=${encodeURIComponent(themeId)}` : '';
    wx.navigateTo({
      url: `/pages/story/story?theme=${encodeURIComponent(themeText)}&level=${encodeURIComponent(level)}${themeIdParam}`,
    });
  },

  onContinueStory() {
    wx.navigateTo({ url: '/pages/story/story?resume=1' });
  },

  onRegenerateStory() {
    const save = this.data.savedStory;
    if (!save) return;
    storage.clearStoryProgress();
    this.setData({ savedStory: null });
    this.goToStory(save.theme, save.level, save.themeId);
  },

  onGoVocab() {
    wx.navigateTo({ url: '/pages/vocab/vocab' });
  },

  onGoFavorites() {
    wx.navigateTo({ url: '/pages/favorites/favorites' });
  },

  onGoHall() {
    wx.navigateTo({ url: '/pages/hall/hall' });
  },

  onGoReview() {
    wx.navigateTo({ url: '/pages/review/review' });
  },

  onGoShop() {
    wx.navigateTo({ url: '/pages/shop/shop' });
  },

  onGoSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' });
  },
});
