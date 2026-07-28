const loginForm = document.querySelector('#loginForm');
const loginError = document.querySelector('#loginError');
const passwordInput = document.querySelector('#password');
const togglePassword = document.querySelector('#togglePassword');
fetch('/api/me', { credentials: 'same-origin' }).then((response) => { if (response.ok) window.location.replace('/'); });
togglePassword.addEventListener('click', () => { const show = passwordInput.type === 'password'; passwordInput.type = show ? 'text' : 'password'; togglePassword.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
loginForm.addEventListener('submit', async (event) => { event.preventDefault(); const username = document.querySelector('#username').value.trim(); const password = passwordInput.value; loginError.textContent = ''; const response = await fetch('/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) }); if (response.ok) return window.location.assign('/'); loginError.textContent = 'Username သို့မဟုတ် password မမှန်ပါ။ ထပ်စမ်းကြည့်ပါ။'; passwordInput.value = ''; passwordInput.focus(); });
