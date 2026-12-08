/**
 * UR Student Connect - Authentication Client Script
 * Handles registration, login, session checking, and logout via PHP endpoints
 */

(() => {
  'use strict';

  // Base path helper for PHP auth endpoints
  const ENDPOINTS = {
    register: 'php/auth/register.php',
    login: 'php/auth/login.php',
    logout: 'php/auth/logout.php',
    checkSession: 'php/auth/check_session.php'
  };

  /**
   * Display a status banner inside the alert container
   * @param {HTMLElement} container - The alert container element
   * @param {string} message - Message text to display
   * @param {'error'|'success'|'info'} type - Type of alert
   */
  const showAlert = (container, message, type = 'error') => {
    if (!container) return;
    container.className = `auth-alert auth-alert-${type}`;
    container.textContent = message;
    container.style.display = 'block';
  };

  /**
   * Hide the alert banner
   * @param {HTMLElement} container 
   */
  const hideAlert = (container) => {
    if (!container) return;
    container.style.display = 'none';
    container.textContent = '';
  };

  /**
   * Update the navigation bar when user is authenticated
   * @param {Object} user - User object with id, full_name, email
   */
  const updateNavbarForLoggedInUser = (user) => {
    const authHeaders = document.querySelectorAll('.header-auth');
    authHeaders.forEach(header => {
      // Keep only first name or short name for tidy display
      const firstName = user.full_name ? user.full_name.split(' ')[0] : 'Student';

      header.innerHTML = `
        <span class="user-greeting" title="${user.email}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--primary);">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
          </svg>
          Hi, ${firstName}
        </span>
        <button type="button" class="btn-logout" id="logout-btn">Log Out</button>
      `;

      const logoutBtn = header.querySelector('#logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
      }
    });
  };

  /**
   * Handle user logout
   */
  const handleLogout = async () => {
    try {
      const response = await fetch(ENDPOINTS.logout, {
        method: 'POST',
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();
      if (data.success) {
        // Redirect to login page after logout
        window.location.href = 'login.html';
      }
    } catch (err) {
      console.error('Logout error:', err);
      // Fallback reload
      window.location.href = 'login.html';
    }
  };

  /**
   * Check if user is currently authenticated and adjust UI accordingly
   */
  const checkSession = async () => {
    try {
      const response = await fetch(ENDPOINTS.checkSession, {
        headers: { 'Accept': 'application/json' }
      });
      const data = await response.json();

      if (data.authenticated && data.user) {
        updateNavbarForLoggedInUser(data.user);

        // If user is already logged in and views login or register page, inform them
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const alertBox = document.getElementById('auth-alert');

        if (alertBox && (loginForm || registerForm)) {
          showAlert(
            alertBox,
            `You are already logged in as ${data.user.full_name} (${data.user.email}). Redirecting to home...`,
            'info'
          );
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 2000);
        }
      }
    } catch (err) {
      // Backend may be offline or DB not yet created; silently ignore for guest view
      console.warn('Session check unavailable:', err);
    }
  };

  /**
   * 1. Registration Form Handler
   */
  const initRegisterForm = () => {
    const form = document.getElementById('register-form');
    if (!form) return;

    const alertBox = document.getElementById('auth-alert');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Complete Registration';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert(alertBox);

      // Extract form values
      const fullNameInput = document.getElementById('reg-fullname');
      const emailInput    = document.getElementById('reg-email');
      const passInput     = document.getElementById('reg-password');
      const confirmInput  = document.getElementById('reg-confirm-password');

      const full_name        = fullNameInput ? fullNameInput.value.trim() : '';
      const email            = emailInput ? emailInput.value.trim() : '';
      const password         = passInput ? passInput.value : '';
      const confirm_password = confirmInput ? confirmInput.value : '';

      // Client-side validations
      if (!full_name || !email || !password || !confirm_password) {
        showAlert(alertBox, 'Please complete all required fields.');
        return;
      }

      if (password.length < 6) {
        showAlert(alertBox, 'Password must be at least 6 characters long.');
        return;
      }

      if (password !== confirm_password) {
        showAlert(alertBox, 'Passwords do not match. Please verify both fields.');
        return;
      }

      // Disable button during submission
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';
      }

      try {
        const response = await fetch(ENDPOINTS.register, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            full_name,
            email,
            password,
            confirm_password
          })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          showAlert(alertBox, result.message || 'Account created successfully! Redirecting to login...', 'success');
          form.reset();

          // Redirect to login page after short delay
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 1500);
        } else {
          showAlert(alertBox, result.message || 'Registration failed. Please try again.');
        }
      } catch (err) {
        console.error('Registration network error:', err);
        showAlert(alertBox, 'Unable to connect to the server. Please ensure the backend is running.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  };

  /**
   * 2. Login Form Handler
   */
  const initLoginForm = () => {
    const form = document.getElementById('login-form');
    if (!form) return;

    const alertBox = document.getElementById('auth-alert');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Log In';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert(alertBox);

      // Extract form values
      const emailInput = document.getElementById('student-email');
      const passInput  = document.getElementById('student-password');

      const email    = emailInput ? emailInput.value.trim() : '';
      const password = passInput ? passInput.value : '';

      // Client-side validations
      if (!email || !password) {
        showAlert(alertBox, 'Please enter both your email address and password.');
        return;
      }

      // Disable button during submission
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
      }

      try {
        const response = await fetch(ENDPOINTS.login, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (response.ok && result.success) {
          showAlert(alertBox, result.message || 'Login successful! Redirecting...', 'success');
          // Redirect to homepage or user dashboard
          setTimeout(() => {
            window.location.href = 'index.html';
          }, 1000);
        } else {
          showAlert(alertBox, result.message || 'Invalid email or password.');
        }
      } catch (err) {
        console.error('Login network error:', err);
        showAlert(alertBox, 'Unable to connect to the authentication server. Please check your connection.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  };

  // Initialize all auth components when DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    checkSession();
    initRegisterForm();
    initLoginForm();
  });
})();
