const storage = require('../../utils/storage');
const theme = require('../../utils/theme');
const { TIER_NAMES, TIER_EMOJIS } = require('../../utils/badges');

function formatDate(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

Page({
  data: {
    tracks: [],
    ownedCount: 0,
    totalCount: 0,
    activeTrack: null,
    themeStyle: '',
  },

  onShow() {
    const { tracks, ownedCount, totalCount } = storage.getBadgeStatus();

    const displayTracks = tracks.map((t) => ({
      ...t,
      ladder: TIER_NAMES.map((name, i) => ({
        name,
        emoji: TIER_EMOJIS[i],
        target: t.tiers[i],
        reached: i <= t.tierIndex,
        dateText: t.tierDates[i] ? formatDate(t.tierDates[i]) : '',
      })),
    }));

    this.setData({
      tracks: displayTracks,
      ownedCount,
      totalCount,
      themeStyle: theme.buildThemeStyle(storage.getEquippedSkinId()),
    });
  },

  onTapTrack(e) {
    this.setData({ activeTrack: e.currentTarget.dataset.track });
  },

  onCloseTrack() {
    this.setData({ activeTrack: null });
  },

  noop() {},
});
