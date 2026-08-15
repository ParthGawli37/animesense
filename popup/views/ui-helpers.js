export function showToast(message, duration = 2500, isError = false) {
  if (typeof document === 'undefined') return;
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.toggle('error', isError);
  setTimeout(() => {
    toast.classList.add('hidden');
  }, duration);
}
export function formatDate(timestamp) {
  if (!timestamp) return 'Recently';
  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
export function showConfirmModal(title, message, onConfirm, confirmButtonText = 'Confirm', isDestructive = true) {
  if (typeof document === 'undefined') {
    onConfirm();
    return;
  }
  const modalContainer = document.getElementById('modal-container');
  if (!modalContainer) {
    if (typeof confirm !== 'undefined' ? confirm(message) : true) {
      onConfirm();
    }
    return;
  }
  modalContainer.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h3 id="modal-title" class="modal-title">${escapeHtml(title)}</h3>
        <p class="modal-message">${escapeHtml(message)}</p>
        <div class="modal-actions">
          <button id="modal-cancel-btn" class="btn btn-secondary">Cancel</button>
          <button id="modal-confirm-btn" class="btn ${isDestructive ? 'btn-danger' : 'btn-primary'}">
            ${escapeHtml(confirmButtonText)}
          </button>
        </div>
      </div>
    </div>
  `;
  modalContainer.classList.remove('hidden');
  const cancelBtn = document.getElementById('modal-cancel-btn');
  const confirmBtn = document.getElementById('modal-confirm-btn');
  const backdrop = document.getElementById('modal-backdrop');
  const closeModal = () => {
    modalContainer.classList.add('hidden');
    modalContainer.innerHTML = '';
  };
  cancelBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', e => {
    if (e.target === backdrop) closeModal();
  });
  confirmBtn?.addEventListener('click', async () => {
    confirmBtn.setAttribute('disabled', 'true');
    confirmBtn.textContent = 'Processing...';
    try {
      await onConfirm();
    } finally {
      closeModal();
    }
  });
}
export function escapeHtml(text) {
  if (text === undefined || text === null) return '';
  const str = String(text);
  if (typeof document !== 'undefined') {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
export const EMOJI_RATING_OPTIONS = [{
  val: 1,
  char: '😡',
  label: 'Terrible (1/5)',
  shortName: 'Terrible'
}, {
  val: 2,
  char: '🙁',
  label: 'Poor (2/5)',
  shortName: 'Poor'
}, {
  val: 3,
  char: '😐',
  label: 'Average (3/5)',
  shortName: 'Average'
}, {
  val: 4,
  char: '🙂',
  label: 'Good (4/5)',
  shortName: 'Good'
}, {
  val: 5,
  char: '🤩',
  label: 'Masterpiece (5/5)',
  shortName: 'Masterpiece'
}];
export function renderEmojiRatingHtml(rating, animeId = '') {
  const current = rating || 0;
  const normalized = current > 5 ? Math.round(current / 2) : current;
  let html = `<div class="emoji-rating" data-anime-id="${escapeHtml(animeId)}" role="group" aria-label="Rate this anime">`;
  for (const opt of EMOJI_RATING_OPTIONS) {
    const isSelected = opt.val === normalized;
    html += `<button type="button" class="emoji-btn ${isSelected ? 'selected' : ''}" data-val="${opt.val}" title="${opt.label}" aria-label="${opt.label}">${opt.char}</button>`;
  }
  html += `</div>`;
  return html;
}
export const renderStarRatingHtml = renderEmojiRatingHtml;