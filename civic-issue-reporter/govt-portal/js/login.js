// govt login handler
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const errorText = document.getElementById('errorText');
  const loginBtn = document.getElementById('loginBtn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();

      errorText.style.display = 'none';
      loginBtn.disabled = true;
      loginBtn.textContent = 'Authenticating...';

      try {
        const res = await fetch('http://localhost:5000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });

        if (!res.ok) {
          throw new Error('Invalid credentials');
        }

        const data = await res.json();
        localStorage.setItem('govtToken', data.token);
        localStorage.setItem('govtOfficer', username);
        window.location.href = 'dashboard.html';
      } catch (err) {
        errorText.textContent = 'Invalid credentials. Please use admin / admin123.';
        errorText.style.display = 'block';
        loginBtn.disabled = false;
        loginBtn.textContent = '🔐 Login to Dashboard';
      }
    });
  }
});
