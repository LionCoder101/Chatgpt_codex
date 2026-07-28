(async function protectRoadmap() {
  const response = await fetch('/api/me', { credentials: 'same-origin' });
  if (!response.ok) window.location.replace('/login.html');
})();
