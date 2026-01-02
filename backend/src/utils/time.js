/**
 * Convert UTC timestamp to IST (Asia/Kolkata)
 */
function toIST(date) {
  if (!date) return null;

  return new Date(date).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

module.exports = { toIST };
