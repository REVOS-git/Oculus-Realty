function localDateInputValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

document.querySelectorAll('.oc-inquiry').forEach(form => {
  const tour = form.elements['tour-date'];
  const start = form.elements['start-date'];
  const end = form.elements['end-date'];

  function validateDates() {
    const today = localDateInputValue();
    if (tour) tour.min = today;
    if (!start || !end) return;

    start.min = today;
    end.min = start.value && start.value > today ? start.value : today;
    const datesOverlap = start.value && end.value && end.value <= start.value;
    end.setCustomValidity(datesOverlap ? 'Choose a move-out date after your move-in date.' : '');
  }

  start?.addEventListener('input', validateDates);
  end?.addEventListener('input', validateDates);
  validateDates();
  window.addEventListener('pageshow', validateDates);
});

document.querySelectorAll('.oc-inquiry-dialog').forEach(dialog => {
  const form = dialog.querySelector('.oc-inquiry');
  const listing = form.elements['listing'];
  const defaultListing = listing.value;
  const notes = form.elements['message'];
  const context = dialog.querySelector('[data-inquiry-context]');
  let opener;

  dialog.querySelector('[data-inquiry-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (opener?.getClientRects().length) opener.focus({ preventScroll: true });
  });

  // Delegate clicks so filters can render new listing buttons without adding handlers.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-inquiry-open]');
    if (!button || button.getAttribute('aria-controls') !== dialog.id || dialog.open) return;

    const selectedListing = button.dataset.inquiryListing ?? defaultListing;
    if (listing.value !== selectedListing) notes.value = '';
    listing.value = selectedListing;
    context.hidden = selectedListing === 'Nautilus 220';
    context.textContent = context.hidden ? '' : selectedListing;

    opener = button;
    dialog.showModal();
  });
});
