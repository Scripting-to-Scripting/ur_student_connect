/**
 * UR Student Connect - Frontend Application Logic
 * Modular ES6 JavaScript for Navigation, Demo Listings, Search Filtering & Interactions
 */

(() => {
  'use strict';

  // 1. Mobile Navigation Controller
  const initNavigation = () => {
    const navToggle = document.querySelector('.nav-toggle');
    const navWrapper = document.querySelector('.nav-wrapper');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (!navToggle || !navWrapper) return;

    const toggleMenu = (open) => {
      const isExpanded = open !== undefined ? open : navToggle.getAttribute('aria-expanded') !== 'true';
      navToggle.setAttribute('aria-expanded', String(isExpanded));
      navWrapper.classList.toggle('open', isExpanded);
      document.body.style.overflow = isExpanded && window.innerWidth <= 768 ? 'hidden' : '';
    };

    navToggle.addEventListener('click', () => toggleMenu());

    // Close menu when clicking navigation links on mobile
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          toggleMenu(false);
        }
      });
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (navWrapper.classList.contains('open') && !navWrapper.contains(e.target) && !navToggle.contains(e.target)) {
        toggleMenu(false);
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navWrapper.classList.contains('open')) {
        toggleMenu(false);
        navToggle.focus();
      }
    });

    // Reset overflow on resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        document.body.style.overflow = '';
        navWrapper.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  };

  // 2. Demonstration Listings Data
  // (NOTE: In future PHP/MySQL integration, replace this array with fetch('/api/listings.php'))
  const demoListings = [
    {
      id: 1,
      type: 'Exchange',
      categoryBadge: 'badge-exchange',
      iconName: 'exchange',
      title: 'Maize (20 kg)',
      location: 'Rukara Campus',
      status: 'Open Exchange',
      details: [
        { label: 'Offering', value: '20 kg Fresh Maize' },
        { label: 'Looking for', value: 'Rice (equivalent)' },
        { label: 'Campus', value: 'Rukara / Kayonza' }
      ],
      priceTag: 'Resource Exchange',
      buttonText: 'View Exchange'
    },
    {
      id: 2,
      type: 'Accommodation',
      categoryBadge: 'badge-accommodation',
      iconName: 'house',
      title: 'Single Room near Campus',
      location: 'Near Rukara Main Gate',
      status: 'Available Now',
      details: [
        { label: 'Rent', value: '35,000 RWF / month' },
        { label: 'Includes', value: 'Water & Electricity' },
        { label: 'Distance', value: '5 min walk to campus' }
      ],
      priceTag: '35,000 RWF/mo',
      buttonText: 'View Details'
    },
    {
      id: 3,
      type: 'Marketplace',
      categoryBadge: 'badge-marketplace',
      iconName: 'book',
      title: 'Mathematics Textbook',
      location: 'Rukara Library Area',
      status: 'In Stock',
      details: [
        { label: 'Condition', value: 'Used - Good condition' },
        { label: 'Listing Type', value: 'Exchange or 5,000 RWF' },
        { label: 'Edition', value: 'Calculus 8th Edition' }
      ],
      priceTag: '5,000 RWF / Swap',
      buttonText: 'View Listing'
    },
    {
      id: 4,
      type: 'Marketplace',
      categoryBadge: 'badge-marketplace',
      iconName: 'laptop',
      title: 'Student Laptop (Core i5)',
      location: 'Rukara Hostel A',
      status: 'Verified Listing',
      details: [
        { label: 'Specs', value: '8GB RAM • 256GB SSD' },
        { label: 'Condition', value: 'Clean & Working battery' },
        { label: 'Ideal for', value: 'Assignments & Projects' }
      ],
      priceTag: '140,000 RWF',
      buttonText: 'View Listing'
    }
  ];

  // Helper: Return SVG icon based on category/type
  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'exchange':
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>`;
      case 'house':
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
      case 'book':
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10"/><path d="M6 10h10"/></svg>`;
      case 'laptop':
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`;
    }
  };

  // 3. Render Listings into Responsive Grid
  const renderListings = (listings) => {
    const container = document.getElementById('listings-container');
    if (!container) return;

    if (!listings || listings.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; background: #FFFFFF; border: 1px dashed var(--border); border-radius: var(--radius-lg); padding: 3rem 1.5rem; text-align: center;">
          <p style="font-size: 1.125rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.5rem;">No matching listings found</p>
          <p style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 1.25rem;">Try adjusting your keywords or select another campus category.</p>
          <button type="button" class="btn btn-outline btn-sm" id="reset-listings-btn">Reset All Listings</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-listings-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          renderListings(demoListings);
          const searchInput = document.getElementById('search-input');
          if (searchInput) searchInput.value = '';
          const categorySelect = document.getElementById('category-filter');
          if (categorySelect) categorySelect.value = 'all';
        });
      }
      return;
    }

    container.innerHTML = '';

    listings.forEach(item => {
      const card = document.createElement('article');
      card.className = 'listing-card';

      const detailsHtml = item.details.map(d => `
        <li class="listing-meta-item">
          <span>${d.label}:</span>
          <strong>${d.value}</strong>
        </li>
      `).join('');

      card.innerHTML = `
        <div class="listing-card-header">
          <span class="listing-badge ${item.categoryBadge}">
            ${getCategoryIcon(item.iconName)}
            ${item.type}
          </span>
          <span class="listing-status-tag">● ${item.status}</span>
        </div>
        <div class="listing-card-body">
          <h3 class="listing-title">${item.title}</h3>
          <p style="display: flex; align-items: center; gap: 4px; font-size: 0.8125rem; color: var(--text-secondary); margin-bottom: 0.75rem;">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            ${item.location}
          </p>
          <div class="listing-price-highlight">${item.priceTag}</div>
          <ul class="listing-metadata-list">
            ${detailsHtml}
          </ul>
        </div>
        <div class="listing-card-footer">
          <button type="button" class="btn btn-primary btn-block listing-action-btn" data-id="${item.id}" data-title="${item.title}">
            ${item.buttonText}
          </button>
        </div>
      `;

      container.appendChild(card);
    });

    // Attach click feedback
    container.querySelectorAll('.listing-action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const title = e.currentTarget.getAttribute('data-title');
        showFeedbackModal(title);
      });
    });
  };

  // 4. Modal / Friendly Dialog Feedback
  const showFeedbackModal = (title) => {
    // Check if modal already exists
    let modal = document.getElementById('listing-dialog-overlay');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'listing-dialog-overlay';
      modal.style.cssText = `
        position: fixed; inset: 0; background: rgba(17, 24, 39, 0.6);
        display: flex; align-items: center; justify-content: center;
        z-index: 1000; padding: 1.5rem; backdrop-filter: blur(4px);
      `;
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="background: #FFFFFF; border-radius: 16px; max-width: 440px; width: 100%; padding: 2rem; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); border: 1px solid var(--border); text-align: center;">
        <div style="width: 52px; height: 52px; background: #FEF3C7; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#92400E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <h3 style="font-size: 1.25rem; font-weight: 800; color: #111827; margin-bottom: 0.5rem;">Connect on "${title}"</h3>
        <p style="font-size: 0.875rem; color: #4B5563; line-height: 1.5; margin-bottom: 1.5rem;">
          This listing is active in the University of Rwanda student community. Log in with your UR student account to message the student or initiate a direct exchange request.
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center;">
          <button type="button" class="btn btn-secondary btn-sm" id="close-dialog-btn">Close</button>
          <a href="login.html" class="btn btn-primary btn-sm">Log In to Connect</a>
        </div>
      </div>
    `;

    modal.style.display = 'flex';

    const closeBtn = document.getElementById('close-dialog-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.style.display = 'none';
    });
  };

  // 5. Search & Filter Interaction
  const initSearch = () => {
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const categorySelect = document.getElementById('category-filter');
    const quickTags = document.querySelectorAll('.quick-tag');

    const performFilter = () => {
      const term = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const category = categorySelect ? categorySelect.value.toLowerCase() : 'all';

      const filtered = demoListings.filter(item => {
        const matchesCategory = (category === 'all') || (item.type.toLowerCase() === category);
        const matchesTerm = !term ||
          item.title.toLowerCase().includes(term) ||
          item.location.toLowerCase().includes(term) ||
          item.type.toLowerCase().includes(term) ||
          item.details.some(d => d.value.toLowerCase().includes(term) || d.label.toLowerCase().includes(term));

        return matchesCategory && matchesTerm;
      });

      renderListings(filtered);

      // Scroll smoothly to results if submitted
      const resultsSection = document.getElementById('recent-listings');
      if (resultsSection && term) {
        resultsSection.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (searchForm) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        performFilter();
      });
    }

    if (categorySelect) {
      categorySelect.addEventListener('change', performFilter);
    }

    // Quick tag clicks
    quickTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const keyword = tag.getAttribute('data-term') || tag.textContent.trim();
        if (searchInput) {
          searchInput.value = keyword;
          performFilter();
        }
      });
    });
  };

  // 6. Smooth Internal Link Scrolling
  const initSmoothScroll = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href').substring(1);
        if (!targetId) return;

        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          e.preventDefault();
          const headerHeight = document.querySelector('.site-header')?.offsetHeight || 72;
          const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
          history.pushState(null, '', `#${targetId}`);
        }
      });
    });
  };

  // 7. Initialize Application
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    renderListings(demoListings);
    initSearch();
    initSmoothScroll();
  });
})();
