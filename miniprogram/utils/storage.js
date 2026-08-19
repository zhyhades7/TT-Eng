const { BADGE_TRACKS, TIER_NAMES, TIER_EMOJIS } = require('./badges');
const { SKIN_CATALOG, DEFAULT_SKIN_ID } = require('./skins');
const { dateStr } = require('./date');

const VOCAB_KEY = 'tt_vocab_notebook';
const STATS_KEY = 'tt_stats';
const LEVEL_KEY = 'tt_level';
const BADGE_UNLOCKS_KEY = 'tt_badge_unlocks'; // { [trackId]: { highestTier: number, tierDates: { [tierIndex]: ts } } }
const OWNED_SKINS_KEY = 'tt_owned_skins';
const EQUIPPED_SKIN_KEY = 'tt_equipped_skin';
const API_KEY_STORAGE_KEY = 'tt_user_api_key'; // 用户自己的 DeepSeek key，只存在这台设备本地，不会跟别的用户共享
const DEFAULT_LEVEL = 'cet4';

// 艾宾浩斯遗忘曲线的简化版复习间隔（单位：天）。第 0 天代表"新学的/答错的，马上要复习"。
const SRS_INTERVALS_DAYS = [0, 1, 2, 4, 7, 15, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

const DEFAULT_STATS = {
  storiesCompleted: 0,
  totalScenesRead: 0,
  totalWordsRead: 0,
  streakDays: 0,
  bestStreakDays: 0,
  reviewCount: 0,
  lastCheckinDate: '',
  coins: 999, // TODO: 测试用初始余额，正式发布前改回 0
};

function normalizeVocabItem(item) {
  return {
    srsStage: 0,
    nextReviewAt: item.addedAt || Date.now(),
    ...item,
  };
}

function getVocabList() {
  const list = wx.getStorageSync(VOCAB_KEY) || [];
  return list.map(normalizeVocabItem);
}

// words: [{word, phonetic, zh, example}]
function addVocabWords(words) {
  if (!words || !words.length) return;
  const list = getVocabList();
  const byWord = new Map(list.map((item) => [item.word.toLowerCase(), item]));

  words.forEach((w) => {
    const key = w.word.toLowerCase();
    if (byWord.has(key)) return;
    const now = Date.now();
    byWord.set(key, {
      word: w.word,
      phonetic: w.phonetic || '',
      zh: w.zh || '',
      example: w.example || '',
      mastered: false,
      srsStage: 0,
      nextReviewAt: now, // 新词马上就算"待复习"
      addedAt: now,
    });
  });

  wx.setStorageSync(VOCAB_KEY, Array.from(byWord.values()));
}

function setMastered(word, mastered) {
  const list = getVocabList();
  const key = word.toLowerCase();
  const next = list.map((item) => (item.word.toLowerCase() === key ? { ...item, mastered } : item));
  wx.setStorageSync(VOCAB_KEY, next);
}

function removeWord(word) {
  const list = getVocabList();
  const key = word.toLowerCase();
  wx.setStorageSync(VOCAB_KEY, list.filter((item) => item.word.toLowerCase() !== key));
}

function getMasteredCount() {
  return getVocabList().filter((w) => w.mastered).length;
}

// 今天到期需要复习的词：没标记"已掌握"，且到了下一次复习时间（或者从来没设置过，视为马上到期）。
function getDueVocabList() {
  const now = Date.now();
  return getVocabList().filter((w) => !w.mastered && (!w.nextReviewAt || w.nextReviewAt <= now));
}

function getDueCount() {
  return getDueVocabList().length;
}

// 闪卡/拼写/选词填空三种复习模式统一调这个函数记录一次判定结果，驱动间隔重复调度。
// correct=true 时进入下一个复习阶段（间隔变长），到最后一档就标记为"已掌握"；
// correct=false 时退回上一阶段（间隔变短），保证还会很快再见到这个词。
function recordSrsResult(word, correct) {
  const list = getVocabList();
  const key = word.toLowerCase();
  const now = Date.now();

  const next = list.map((item) => {
    if (item.word.toLowerCase() !== key) return item;

    let stage = item.srsStage || 0;
    stage = correct ? Math.min(stage + 1, SRS_INTERVALS_DAYS.length - 1) : Math.max(stage - 1, 0);
    const mastered = correct && stage === SRS_INTERVALS_DAYS.length - 1;

    return {
      ...item,
      srsStage: stage,
      nextReviewAt: now + SRS_INTERVALS_DAYS[stage] * DAY_MS,
      mastered,
    };
  });

  wx.setStorageSync(VOCAB_KEY, next);
}

function getStats() {
  return { ...DEFAULT_STATS, ...(wx.getStorageSync(STATS_KEY) || {}) };
}

function saveStats(stats) {
  wx.setStorageSync(STATS_KEY, stats);
}

// wordCount: 这个场景英文正文大致有多少个单词，用于累计"阅读单词数"（词汇大师段位线用它算进度）
function recordSceneRead(wordCount = 0) {
  const stats = getStats();
  stats.totalScenesRead += 1;
  stats.totalWordsRead += wordCount;
  saveStats(stats);
}

function metricValue(metric, stats) {
  if (metric === 'vocabCount') return getVocabList().length;
  return stats[metric] || 0;
}

function getTierIndex(current, tiers) {
  let idx = -1;
  for (let i = 0; i < tiers.length; i += 1) {
    if (current >= tiers[i]) idx = i;
  }
  return idx;
}

// 重新核对 5 条段位线的进度：谁的数值刚好摸到了新的段位门槛，就把这个段位记下解锁时间。
// 一次性跨过好几个段位也会一起记录（比如一口气读了很多词）。
// 返回全部段位线的展示数据，以及这次新解锁的段位数组（用于弹"获得新段位"提示）。
function evaluateBadgeTracks() {
  const stats = getStats();
  const unlocks = wx.getStorageSync(BADGE_UNLOCKS_KEY) || {};
  const newlyUnlocked = [];

  const tracks = BADGE_TRACKS.map((track) => {
    const current = metricValue(track.metric, stats);
    const tierIndex = getTierIndex(current, track.tiers);

    if (!unlocks[track.id]) unlocks[track.id] = { highestTier: -1, tierDates: {} };
    const record = unlocks[track.id];

    if (tierIndex > record.highestTier) {
      for (let t = record.highestTier + 1; t <= tierIndex; t += 1) {
        record.tierDates[t] = Date.now();
        newlyUnlocked.push({
          key: `${track.id}_${t}`,
          trackId: track.id,
          trackName: track.name,
          icon: track.icon,
          tierIndex: t,
          tierName: TIER_NAMES[t],
          tierEmoji: TIER_EMOJIS[t],
        });
      }
      record.highestTier = tierIndex;
    }

    const currentTierTarget = tierIndex >= 0 ? track.tiers[tierIndex] : 0;
    const nextTarget = tierIndex < track.tiers.length - 1 ? track.tiers[tierIndex + 1] : null;
    const prevTarget = tierIndex >= 0 ? currentTierTarget : 0;
    const progressPct = nextTarget
      ? Math.max(0, Math.min(100, Math.round(((current - prevTarget) / (nextTarget - prevTarget)) * 100)))
      : 100;

    return {
      id: track.id,
      name: track.name,
      icon: track.icon,
      unit: track.unit,
      tiers: track.tiers,
      current,
      tierIndex,
      tierName: tierIndex >= 0 ? TIER_NAMES[tierIndex] : '未达成',
      tierEmoji: tierIndex >= 0 ? TIER_EMOJIS[tierIndex] : '⬜',
      nextTierName: tierIndex < track.tiers.length - 1 ? TIER_NAMES[tierIndex + 1] : null,
      nextTarget,
      progressPct,
      isMaxTier: tierIndex === track.tiers.length - 1,
      tierDates: record.tierDates,
    };
  });

  if (newlyUnlocked.length) {
    wx.setStorageSync(BADGE_UNLOCKS_KEY, unlocks);
    const latest = newlyUnlocked[newlyUnlocked.length - 1];
    wx.setStorageSync('tt_latest_unlock', { ...latest, unlockedAt: Date.now() });
  }

  return { tracks, newlyUnlocked };
}

// 故事完结时调用：累计完成次数 +1，然后重新核对段位进度。
function recordStoryCompleted() {
  const stats = getStats();
  stats.storiesCompleted += 1;
  saveStats(stats);
  return evaluateBadgeTracks().newlyUnlocked;
}

// 闪卡/拼写/选词填空，每次判定（对/错）都算一次复习，用于"复习高手"段位线。
function recordReview() {
  const stats = getStats();
  stats.reviewCount += 1;
  saveStats(stats);
  return evaluateBadgeTracks().newlyUnlocked;
}

// 每天第一次调用生效，重复调用返回 alreadyChecked: true。
// 连续签到（昨天也签过）会累加连续天数，中断过就从 1 重新算，奖励随连续天数小幅递增（封顶 30）。
function checkIn() {
  const stats = getStats();
  const today = dateStr(0);

  if (stats.lastCheckinDate === today) {
    return { alreadyChecked: true, coinsEarned: 0, streakDays: stats.streakDays, coins: stats.coins, newlyUnlocked: [] };
  }

  const yesterday = dateStr(-1);
  const newStreak = stats.lastCheckinDate === yesterday ? stats.streakDays + 1 : 1;
  const coinsEarned = Math.min(10 + (newStreak - 1) * 2, 30);

  stats.streakDays = newStreak;
  stats.bestStreakDays = Math.max(stats.bestStreakDays, newStreak);
  stats.lastCheckinDate = today;
  stats.coins += coinsEarned;
  saveStats(stats);

  const { newlyUnlocked } = evaluateBadgeTracks();

  return { alreadyChecked: false, coinsEarned, streakDays: newStreak, coins: stats.coins, newlyUnlocked };
}

function hasCheckedInToday() {
  return getStats().lastCheckinDate === dateStr(0);
}

function getBadgeStatus() {
  const { tracks } = evaluateBadgeTracks();
  const ownedCount = tracks.reduce((sum, t) => sum + (t.tierIndex + 1), 0);
  const totalCount = tracks.reduce((sum, t) => sum + t.tiers.length, 0);
  return { tracks, ownedCount, totalCount };
}

// 主页"最新勋章"展示卡用：最近一次升级的段位（不管是在哪个页面触发的）。
function getLatestUnlock() {
  return wx.getStorageSync('tt_latest_unlock') || null;
}

function getLevel() {
  return wx.getStorageSync(LEVEL_KEY) || DEFAULT_LEVEL;
}

function setLevel(level) {
  wx.setStorageSync(LEVEL_KEY, level);
}

function getApiKey() {
  return wx.getStorageSync(API_KEY_STORAGE_KEY) || '';
}

function setApiKey(key) {
  wx.setStorageSync(API_KEY_STORAGE_KEY, (key || '').trim());
}

function clearApiKey() {
  wx.removeStorageSync(API_KEY_STORAGE_KEY);
}

function getOwnedSkinIds() {
  const owned = wx.getStorageSync(OWNED_SKINS_KEY);
  if (!owned || !owned.length) return [DEFAULT_SKIN_ID];
  return owned;
}

function ownsSkin(skinId) {
  return getOwnedSkinIds().includes(skinId);
}

function getEquippedSkinId() {
  return wx.getStorageSync(EQUIPPED_SKIN_KEY) || DEFAULT_SKIN_ID;
}

function equipSkin(skinId) {
  if (!ownsSkin(skinId)) return false;
  wx.setStorageSync(EQUIPPED_SKIN_KEY, skinId);
  return true;
}

// 花 TT Coin 买一套皮肤。余额不够返回 { ok: false, reason: 'not_enough_coins' }，
// 已经拥有返回 { ok: false, reason: 'already_owned' }，成功会自动直接换上新皮肤。
function purchaseSkin(skinId) {
  if (ownsSkin(skinId)) {
    return { ok: false, reason: 'already_owned' };
  }
  const skin = SKIN_CATALOG.find((s) => s.id === skinId);
  if (!skin) return { ok: false, reason: 'not_found' };

  const stats = getStats();
  if (stats.coins < skin.price) {
    return { ok: false, reason: 'not_enough_coins', missing: skin.price - stats.coins };
  }

  stats.coins -= skin.price;
  saveStats(stats);

  const owned = getOwnedSkinIds();
  owned.push(skinId);
  wx.setStorageSync(OWNED_SKINS_KEY, owned);
  wx.setStorageSync(EQUIPPED_SKIN_KEY, skinId);

  return { ok: true, coinsLeft: stats.coins };
}

module.exports = {
  getVocabList,
  addVocabWords,
  setMastered,
  removeWord,
  getMasteredCount,
  getDueVocabList,
  getDueCount,
  recordSrsResult,
  getStats,
  recordSceneRead,
  recordStoryCompleted,
  recordReview,
  getBadgeStatus,
  getLatestUnlock,
  checkIn,
  hasCheckedInToday,
  getLevel,
  setLevel,
  getApiKey,
  setApiKey,
  clearApiKey,
  getOwnedSkinIds,
  ownsSkin,
  getEquippedSkinId,
  equipSkin,
  purchaseSkin,
};
