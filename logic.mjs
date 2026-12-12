const jpDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });

export function japanDay(date = new Date()) {
  return jpDate.format(date);
}

export function countdown(departure, now = Date.now()) {
  const minutes = Math.max(0, Math.floor((Date.parse(departure) - now) / 60000));
  return { days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}

export function budgetTotals(rows, exchangeRate) {
  const rate = Number(exchangeRate);
  const canConvert = Number.isFinite(rate) && rate > 0;
  const native = entries => entries.reduce((sum, row) => {
    const amount = Number(row.amount);
    if (Number.isFinite(amount) && amount > 0 && Object.hasOwn(sum, row.currency)) sum[row.currency] += amount;
    return sum;
  }, { JPY: 0, HKD: 0 });
  const both = ({ JPY, HKD }) => canConvert
    ? { JPY: JPY + HKD / rate, HKD: HKD + JPY * rate }
    : { JPY: HKD ? null : JPY, HKD: JPY ? null : HKD };
  return {
    native: native(rows),
    total: both(native(rows)),
    statuses: Object.fromEntries(['paid', 'confirmed', 'estimate'].map(status => [status, both(native(rows.filter(r => r.status === status)))])),
  };
}

export function mapsDirections(destination) {
  return 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: '1', destination, travelmode: 'driving' });
}
