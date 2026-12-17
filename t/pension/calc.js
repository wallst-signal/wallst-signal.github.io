const PS_CAP = 6000000, ALL_CAP = 9000000, RATE = { low: 0.165, high: 0.132 }; // 소득세법 59조의3: 15%·12%에 지방소득세를 더한 값
function pension({ ps, irp, inc }) {
  const base = Math.min(Math.min(ps, PS_CAP) + irp, ALL_CAP), room = ALL_CAP - base;
  return { base, room, rate: RATE[inc], back: base * RATE[inc], more: room * RATE[inc], wasted: ps + irp - base, psRoom: Math.min(room, Math.max(0, PS_CAP - ps)) };
}
if (typeof module !== "undefined") module.exports = { pension };
