/**
 * Show an alert message
 * @param {string} message - The message to display
 * @param {string} type - 'success' or 'error'
 */
function showAlert(message, type) {
  const existingAlerts = document.querySelectorAll('.alert');
  existingAlerts.forEach(a => a.remove());

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  document.body.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = '0';
    alert.style.transform = 'translateX(100%)';
    setTimeout(() => alert.remove(), 500);
  }, 3000);
}

/**
 * Return the backend root URL (set in config.js)
 */
function apiUrl(path) {
  const base = (window.API_URL || '').replace(/\/$/, '');
  return `${base}${path}`;
}

/** Check if user is authenticated */
function isAuthenticated() {
  return !!sessionStorage.getItem('token');
}

/** Get user type ('student' | 'lecturer' | null) */
function getUserType() {
  return sessionStorage.getItem('userType');
}

/** Parse a JWT token and return its payload */
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Error parsing JWT:', e);
    return {};
  }
}

/** Format a date as a readable local string */
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

/** Calculate time remaining until futureDate */
function calculateTimeRemaining(futureDate) {
  const diff = new Date(futureDate).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  return {
    days:    Math.floor(diff / 86_400_000),
    hours:   Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    total:   diff
  };
}

/** Build fetch headers with Bearer token */
function createAuthHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${sessionStorage.getItem('token')}`
  };
}

function isCurrentPage(path) {
  return window.location.pathname.endsWith(path);
}

function redirectToDashboard() {
  const type = getUserType();
  if (!type) { window.location.href = 'index.html'; return; }
  window.location.href = type === 'student' ? 'student-dashboard.html' : 'lecturer-dashboard.html';
}

// Guard protected pages
document.addEventListener('DOMContentLoaded', () => {
  const publicPages = [
    'index.html', 'about.html',
    'student-login.html', 'student-register.html',
    'lecturer-login.html', 'lecturer-register.html'
  ];
  if (publicPages.some(p => isCurrentPage(p))) return;

  if (!isAuthenticated()) {
    showAlert('Please log in to access this page', 'error');
    window.location.href = 'index.html';
    return;
  }
  if (isCurrentPage('student-dashboard.html') && getUserType() !== 'student') {
    showAlert('Access denied. Please log in as a student.', 'error');
    window.location.href = 'student-login.html';
  }
  if (isCurrentPage('lecturer-dashboard.html') && getUserType() !== 'lecturer') {
    showAlert('Access denied. Please log in as a lecturer.', 'error');
    window.location.href = 'lecturer-login.html';
  }
});
