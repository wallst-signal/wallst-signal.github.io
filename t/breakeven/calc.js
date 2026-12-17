function breakeven({ down, amt, rate }) {
  const left = amt * (1 - down / 100), need = (100 / (100 - down) - 1) * 100;
  return { left, lost: amt - left, need, years: rate > 0 ? Math.log(100 / (100 - down)) / Math.log(1 + rate / 100) : null };
}
if (typeof module !== "undefined") module.exports = { breakeven };
