const storage = require('../../utils/storage');
const theme = require('../../utils/theme');
const { PROVIDERS, DEFAULT_PROVIDER_ID, getProviderById } = require('../../utils/providers');

function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return '••••••••';
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

Page({
  data: {
    providers: PROVIDERS,
    selectedProviderId: DEFAULT_PROVIDER_ID,
    selectedProvider: null,
    inputValue: '',
    customBaseUrlInput: '',
    customModelInput: '',
    hasKey: false,
    maskedKey: '',
    savedProviderName: '',
    themeStyle: '',
    pendingClear: false,
    openrouterDefaultModel: getProviderById('openrouter').model,
  },

  onShow() {
    const cfg = storage.getApiConfig();
    const providerId = cfg.provider || DEFAULT_PROVIDER_ID;

    this.setData({
      selectedProviderId: providerId,
      selectedProvider: getProviderById(providerId),
      hasKey: !!cfg.apiKey,
      maskedKey: maskKey(cfg.apiKey),
      savedProviderName: getProviderById(providerId).name,
      customBaseUrlInput: cfg.customBaseUrl || '',
      customModelInput: cfg.customModel || '',
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onSelectProvider(e) {
    const id = e.currentTarget.dataset.id;
    // 切服务商时清空上一个服务商填的 baseUrl/model，避免串到新选的这家头上
    this.setData({
      selectedProviderId: id,
      selectedProvider: getProviderById(id),
      customBaseUrlInput: '',
      customModelInput: '',
    });
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  onCustomBaseUrlInput(e) {
    this.setData({ customBaseUrlInput: e.detail.value });
  },

  onCustomModelInput(e) {
    this.setData({ customModelInput: e.detail.value });
  },

  onSave() {
    const key = this.data.inputValue.trim();
    if (!key) {
      wx.showToast({ title: '先粘贴你的 API Key', icon: 'none' });
      return;
    }

    if (this.data.selectedProviderId === 'custom') {
      if (!this.data.customBaseUrlInput.trim() || !this.data.customModelInput.trim()) {
        wx.showToast({ title: '自定义服务商要填 baseUrl 和 model', icon: 'none' });
        return;
      }
    }

    storage.setApiConfig({
      provider: this.data.selectedProviderId,
      apiKey: key,
      customBaseUrl: this.data.customBaseUrlInput,
      customModel: this.data.customModelInput,
    });

    wx.showToast({ title: '已保存，AI 剧情生效啦', icon: 'none' });
    this.setData({
      hasKey: true,
      maskedKey: maskKey(key),
      savedProviderName: this.data.selectedProvider.name,
      inputValue: '',
    });
  },

  onClear() {
    this.setData({ pendingClear: true });
  },

  onCancelClear() {
    this.setData({ pendingClear: false });
  },

  onConfirmClear() {
    storage.clearApiConfig();
    this.setData({ hasKey: false, maskedKey: '', inputValue: '', pendingClear: false });
    wx.showToast({ title: '已清除', icon: 'none' });
  },

  noop() {},
});
