// 正文里没有被 AI 标成生词的普通单词，孩子点了也想查——接有道词典免费的 suggest 接口
// （不需要 key，但域名要加进小程序后台"request合法域名"白名单）。
// 只返回"释义"这一个字段（词性+中文意思拼在一起），没有音标/例句，跟 AI 精选生词的展示格式不完全一样，
// 够用就行，别为了对齐格式硬凑数据。

function lookupWord(word) {
  const query = (word || '').trim().toLowerCase();
  if (!query) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    wx.request({
      url: 'https://dict.youdao.com/suggest',
      data: { num: 1, ver: '3.0', doctype: 'json', cache: false, le: 'en', q: query },
      success: (res) => {
        const data = res.data;
        const entries = data && data.result && data.result.code === 200 ? data.data.entries : null;
        if (!entries || !entries.length) {
          resolve(null);
          return;
        }
        resolve({ word: entries[0].entry, explain: entries[0].explain });
      },
      fail: (err) => reject(new Error(err.errMsg || '查词失败，请检查网络')),
    });
  });
}

module.exports = { lookupWord };
