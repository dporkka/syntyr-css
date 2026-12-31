const input = document.querySelector('#asset-search');
const status = document.querySelector('#asset-status');
const cards = [...document.querySelectorAll('.asset-card')];
document.querySelector('#asset-search-label').hidden = false;
input.addEventListener('input', () => {
  const term = input.value.trim().toLowerCase();
  let count = 0;
  for (const card of cards) {
    card.hidden = !card.querySelector('h3').textContent.toLowerCase().includes(term) &&
      !card.querySelector('p').textContent.toLowerCase().includes(term);
    if (!card.hidden) count++;
  }
  for (const group of document.querySelectorAll('.asset-grid')) {
    group.closest('section').hidden = !group.querySelector('.asset-card:not([hidden])');
  }
  status.textContent = count + ' matching assets';
});
for (const button of document.querySelectorAll('.asset-variant button')) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const field = button.previousElementSibling.querySelector('textarea');
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Copied ' + button.textContent.slice(5) + '.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Text selected. Copy using your keyboard or device menu.';
    }
  });
}
