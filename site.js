(function () {
  const container = document.getElementById('records');
  if (!container) return;

  let records = [];
  try {
    const stored = JSON.parse(localStorage.getItem('sPatternRecords') || '[]');
    if (Array.isArray(stored)) records = stored.slice(0, 5);
  } catch (error) {
    records = [];
  }

  if (!records.length) {
    container.innerHTML = '<div class="empty-record">Your first result<br>could be here ✦</div>'.repeat(5);
    return;
  }

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Recently played' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  container.innerHTML = records.map((record) => {
    const won = record.result === 'won';
    const safeName = escapeHtml(record.name || 'Player');
    const level = Number(record.roundsCleared) || 0;
    return '<article class="record-card"><div class="record-top"><span class="record-name" title="' + safeName + '">' + safeName + '</span><span class="record-badge ' + (won ? '' : 'loss') + '">' + (won ? 'WIN' : 'PLAYED') + '</span></div><p class="record-meta">' + (won ? 'All 3 rounds completed' : level + ' of 3 rounds completed') + '<br>' + formatDate(record.date) + '</p></article>';
  }).join('');

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
})();
