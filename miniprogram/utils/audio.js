// 单词发音：使用有道词典的公开发音接口（非官方 API，长期可用性不保证，
// 如果后续失效，可以替换成任何返回 mp3 的 TTS 服务）。
let innerAudioContext = null;

function playWord(word) {
  if (!word) return;
  if (innerAudioContext) {
    innerAudioContext.stop();
    innerAudioContext.destroy();
  }
  innerAudioContext = wx.createInnerAudioContext();
  innerAudioContext.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;
  innerAudioContext.onError(() => {
    wx.showToast({ title: '发音加载失败', icon: 'none' });
  });
  innerAudioContext.play();
}

module.exports = { playWord };
