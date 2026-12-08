/**
 * UR Student Connect - Exchange Feature
 * Handles: listing display from DB, create listing form, modal, session guard.
 *
 * Endpoints used:
 *   GET  php/exchange/list.php    — fetch all active listings
 *   POST php/exchange/create.php  — save a new listing (authenticated)
 *   GET  php/auth/check_session.php — confirm user is logged in before opening modal
 */

(() => {
  'use strict';

  const ENDPOINTS = {
    list:         'php/exchange/list.php',
    create:       'php/exchange/create.php',
    checkSession: 'php/auth/check_session.php'
  };

  // Exchange SVG icon reused in every card
  const EXCHANGE_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none"
      stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/>
    <path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>
  </svg>`;

  // ── Helpers for the status message above the grid ─────────────────────────────────

  const setStatus = (message, show = true) => {
    const el = document.getElementById('exchange-listings-status');
    if (!el) return;
    el.textContent = message;
    el.style.display = show ? 'block' : 'none';
  };

  const clearStatus = () => setStatus('', false);

  // ── Build one listing card from a DB row ──────────────────────────────────────────

  /**
   * @param {Object} listing  Row from php/exchange/list.php
   * @returns {HTMLElement}   A <article class="listing-card"> element
   */
  const buildCard = (listing) => {
    // Safely escape text to prevent XSS
    const esc = (str) => {
      const d = document.createElement('div');
      d.textContent = str ?? '';
      return d.innerHTML;
    };

    const posterName = esc(listing.poster_name || 'Unknown student');
    const title      = esc(listing.title);
    const desc       = esc(listing.description);
    const need       = esc(listing.item_needed);
    const status     = esc(listing.status || 'active');

    // Format date: "6 Oct 2026"
    let dateStr = '';
    try {
      dateStr = new Date(listing.created_at).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    } catch {
      dateStr = listing.created_at ?? '';
    }

    const article = document.createElement('article');
    article.className = 'listing-card';
    article.innerHTML = `
      <div class="listing-card-header">
        <span class="listing-badge badge-exchange">
          ${EXCHANGE_ICON}
          Exchange
        </span>
        <span class="listing-status-tag">● ${status.charAt(0).toUpperCase() + status.slice(1)}</span>
      </div>
      <div class="listing-card-body">
        <h2 class="listing-title">${title}</h2>
        <p style="font-size:0.8125rem; color:var(--text-secondary); margin-bottom:0.75rem;">
          👤 Posted by <strong>${posterName}</strong>
          <span style="margin-left:0.5rem; opacity:0.7;">· ${dateStr}</span>
        </p>
        <div class="listing-price-highlight">Exchange</div>
        <ul class="listing-metadata-list">
          <li class="listing-meta-item"><span>Offering:</span> <strong>${title}</strong></li>
          <li class="listing-meta-item"><span>Needs:</span> <strong>${need}</strong></li>
          <li class="listing-meta-item"><span>Details:</span> <strong>${desc}</strong></li>
        </ul>
      </div>
      <div class="listing-card-footer">
        <a href="login.html" class="btn btn-primary btn-block">Propose Exchange</a>
      </div>
    `;
    return article;
  };

  // ── Load and render listings from the database ────────────────────────────────────

  const loadListings = async () => {
    const grid = document.getElementById('exchange-listings-grid');
    if (!grid) return;

    // Show loading state
    setStatus('Loading exchange listings…');
    grid.innerHTML = '';

    try {
      const response = await fetch(ENDPOINTS.list, {
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        setStatus('⚠ Could not load listings. Please try again later.');
        return;
      }

      clearStatus();

      if (!data.listings || data.listings.length === 0) {
        // Empty database — test_8: show a clean empty-state message, no fake data
        setStatus('No exchange listings available yet. Be the first to post one!');
        return;
      }

      // Render each DB row as a card
      const fragment = document.createDocumentFragment();
      data.listings.forEach(listing => {
        fragment.appendChild(buildCard(listing));
      });
      grid.appendChild(fragment);

    } catch (err) {
      console.error('Exchange list error:', err);
      setStatus('⚠ Unable to connect to the server. Please check your connection.');
    }
  };

  // ── Modal helpers ─────────────────────────────────────────────────────────────────

  const openModal = () => {
    const modal = document.getElementById('exchange-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    const firstInput = modal.querySelector('input, textarea');
    if (firstInput) firstInput.focus();
  };

  const closeModal = () => {
    const modal = document.getElementById('exchange-modal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    const form = modal.querySelector('#exchange-create-form');
    if (form) form.reset();
    clearModalAlert();
  };

  // ── Alert helpers inside the modal ───────────────────────────────────────────────

  const showModalAlert = (message, type = 'error') => {
    const box = document.getElementById('exchange-modal-alert');
    if (!box) return;
    box.className = `auth-alert auth-alert-${type}`;
    box.textContent = message;
    box.style.display = 'block';
  };

  const clearModalAlert = () => {
    const box = document.getElementById('exchange-modal-alert');
    if (!box) return;
    box.style.display = 'none';
    box.textContent = '';
  };

  // ── Create listing form submission ────────────────────────────────────────────────

  const initExchangeCreateForm = () => {
    const form = document.getElementById('exchange-create-form');
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent.trim() : 'Submit Listing';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearModalAlert();

      // Read field values using the IDs that exist in exchange.html
      const title       = (document.getElementById('exc-title')?.value       ?? '').trim();
      const description = (document.getElementById('exc-description')?.value ?? '').trim();
      const itemNeeded  = (document.getElementById('exc-item-needed')?.value  ?? '').trim();

      // Client-side validation — mirrors server-side validation in create.php
      if (!title || !description || !itemNeeded) {
        showModalAlert('Please fill in all required fields (Title, Description, and What you need).');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving…';
      }

      try {
        const response = await fetch(ENDPOINTS.create, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          // user_id is NOT sent — PHP session provides it server-side
          body: JSON.stringify({ title, description, item_needed: itemNeeded })
        });

        const result = await response.json();

        if (response.status === 401) {
          // Session expired
          showModalAlert('Your session has expired. Redirecting to login…', 'error');
          setTimeout(() => { window.location.href = 'login.html'; }, 2000);
          return;
        }

        if (response.ok && result.success) {
          showModalAlert('Exchange listing created successfully! Your listing is now live.', 'success');
          form.reset();

          // ── After success: refresh the listings from the DB so the new one appears ──
          // Small delay so the user sees the success message before the modal closes
          setTimeout(async () => {
            closeModal();
            await loadListings(); // re-fetch from DB — no duplicate, no fake data
          }, 1500);

        } else {
          showModalAlert(result.message || 'Failed to create the listing. Please try again.');
        }

      } catch (err) {
        console.error('Exchange create error:', err);
        showModalAlert('Unable to connect to the server. Please check your connection.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  };

  // ── "Propose an Exchange" button — session guard ──────────────────────────────────

  const initProposeButton = () => {
    const btn = document.getElementById('propose-exchange-btn');
    if (!btn) return;

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        const resp = await fetch(ENDPOINTS.checkSession, {
          headers: { 'Accept': 'application/json' }
        });
        const data = await resp.json();

        if (data.authenticated) {
          openModal();
        } else {
          window.location.href = 'login.html';
        }
      } catch {
        // Server unreachable — send to login as safe fallback
        window.location.href = 'login.html';
      }
    });
  };

  // ── Modal dismiss (backdrop click / × button / Escape) ───────────────────────────

  const initModalDismiss = () => {
    const modal = document.getElementById('exchange-modal');
    if (!modal) return;

    const closeBtn = document.getElementById('exchange-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.style.display === 'flex') closeModal();
    });
  };

  // ── Bootstrap ─────────────────────────────────────────────────────────────────────

  document.addEventListener('DOMContentLoaded', () => {
    loadListings();          // 1. Populate grid from database on page load
    initProposeButton();     // 2. Wire the "+ Propose an Exchange" button
    initExchangeCreateForm(); // 3. Wire the modal form submission
    initModalDismiss();       // 4. Wire modal close behaviours
  });
})();
