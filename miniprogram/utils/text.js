// 把英文正文拆成段落，再把段落拆成 token（单词 / 标点 / 空白），
// 并标记出哪些 token 命中了本场景的生词表，供 WXML 逐词渲染、点击查词用。

function splitParagraphs(text) {
  return (text || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function tokenizeParagraph(paragraph, vocabByWord) {
  const rawTokens = paragraph.match(/[A-Za-z]+(?:'[A-Za-z]+)?|[^A-Za-z]+/g) || [];
  return rawTokens.map((token, idx) => {
    const isWord = /[A-Za-z]/.test(token);
    const key = token.toLowerCase();
    const vocab = isWord ? vocabByWord.get(key) : null;
    return {
      key: `${idx}_${token}`,
      text: token,
      isWord,
      isVocab: !!vocab,
      vocab: vocab || null,
    };
  });
}

function buildRenderedScene(textEn, vocabList) {
  const vocabByWord = new Map((vocabList || []).map((v) => [v.word.toLowerCase(), v]));
  const paragraphs = splitParagraphs(textEn).map((p, i) => ({
    key: `p_${i}`,
    tokens: tokenizeParagraph(p, vocabByWord),
  }));
  return paragraphs;
}

module.exports = { buildRenderedScene };
