const { getSkinById } = require('./skins');

// 把皮肤的 token 拼成一串内联样式的 CSS 变量，绑在每个页面最外层 view 的 style 上，
// 这样子元素里所有 var(--xxx) 都会跟着换肤，不用整站用 wx.setStorageSync 强刷新。
function buildThemeStyle(skinId) {
  const { tokens } = getSkinById(skinId);
  return (
    `--bg:${tokens.bg};` +
    `--paper:${tokens.paper};` +
    `--paper-deep:${tokens.paperDeep};` +
    `--ink:${tokens.ink};` +
    `--ink-soft:${tokens.inkSoft};` +
    `--ink-faint:${tokens.inkFaint};` +
    `--accent:${tokens.accent};` +
    `--accent-deep:${tokens.accentDeep};` +
    `--accent-soft:${tokens.accentSoft};` +
    `--gold:${tokens.gold};` +
    `--gold-soft:${tokens.goldSoft};` +
    `--teal:${tokens.teal};` +
    `--teal-soft:${tokens.tealSoft};` +
    `--border:${tokens.border};` +
    `--shadow:${tokens.shadow};` +
    `--glass:${tokens.glass};`
  );
}

module.exports = { buildThemeStyle };
