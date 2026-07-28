document.querySelectorAll('.step-head').forEach((button) => {
  button.addEventListener('click', () => {
    const step = button.closest('.step');
    const isOpen = step.classList.contains('open');
    document.querySelectorAll('.step').forEach((item) => {
      item.classList.remove('open');
      item.querySelector('.step-head').setAttribute('aria-expanded', 'false');
      item.querySelector('.step-head b').textContent = '+';
    });
    if (!isOpen) {
      step.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
      button.querySelector('b').textContent = '−';
    }
  });
});

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    document.querySelectorAll('.resource').forEach((card) => {
      card.classList.toggle('hidden', filter !== 'all' && !card.classList.contains(filter));
    });
  });
});

const logoutButton = document.querySelector('#logoutButton');
if (logoutButton) logoutButton.addEventListener('click', async () => { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }); window.location.assign('/login.html'); });
