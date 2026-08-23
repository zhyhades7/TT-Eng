// 国内几家主流、OpenAI 兼容 chat/completions 格式的大模型服务商目录。
// "自定义"留给任何没在列表里、但同样是 OpenAI 兼容格式的服务商（比如公司自建网关）。

const PROVIDERS = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    signupHint: 'platform.deepseek.com',
  },
  {
    id: 'qwen',
    name: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    signupHint: 'dashscope.console.aliyun.com',
  },
  {
    id: 'glm',
    name: '智谱 GLM',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4-flash',
    signupHint: 'open.bigmodel.cn',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    signupHint: 'platform.moonshot.cn',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
    signupHint: 'openrouter.ai',
  },
  {
    id: 'custom',
    name: '自定义',
    baseUrl: '',
    model: '',
    signupHint: '',
  },
];

const DEFAULT_PROVIDER_ID = 'deepseek';

function getProviderById(id) {
  return PROVIDERS.find((p) => p.id === id) || PROVIDERS.find((p) => p.id === DEFAULT_PROVIDER_ID);
}

module.exports = { PROVIDERS, DEFAULT_PROVIDER_ID, getProviderById };
