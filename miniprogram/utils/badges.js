// 勋章改成"段位式"：5 条成就线，每条线有 6 个段位（青铜→白银→黄金→星耀→王者→至尊），
// 数值达到对应门槛就自动升到那个段位，升级时会弹"获得新段位"提示。
// 这是原创的段位命名习惯（青铜/白银/黄金是奥运奖牌等级的通用叫法，星耀/王者/至尊是各类游戏
// 常见的段位词汇），不对应任何具体游戏的专属段位系统或美术资源。

const TIER_NAMES = ['青铜', '白银', '黄金', '星耀', '王者', '至尊'];
const TIER_EMOJIS = ['🥉', '🥈', '🥇', '💎', '👑', '🏵️'];

const BADGE_TRACKS = [
  { id: 'story_track', name: '故事达人', icon: '📚', metric: 'storiesCompleted', unit: '段故事', tiers: [1, 5, 10, 25, 50, 100] },
  { id: 'word_track', name: '词汇大师', icon: '📖', metric: 'totalWordsRead', unit: '个词', tiers: [200, 500, 1000, 2000, 3000, 5000] },
  { id: 'streak_track', name: '连续学习', icon: '🔥', metric: 'bestStreakDays', unit: '天', tiers: [3, 7, 15, 30, 60, 100] },
  { id: 'collector_track', name: '词汇收藏家', icon: '📝', metric: 'vocabCount', unit: '个词', tiers: [20, 50, 100, 200, 350, 500] },
  { id: 'review_track', name: '复习高手', icon: '🎯', metric: 'reviewCount', unit: '次', tiers: [20, 50, 100, 250, 500, 1000] },
];

module.exports = { TIER_NAMES, TIER_EMOJIS, BADGE_TRACKS };
