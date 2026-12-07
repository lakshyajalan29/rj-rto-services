(function () {
  'use strict';

  var data = window.RTO_DATA;
  if (!data) return;

  var BUSINESS_INFO = data.BUSINESS_INFO;
  var TOP_SERVICES = data.TOP_SERVICES;
  var FAQS = data.FAQS;
  var STORAGE_KEY = 'rj_rto_latest_booking_v3';

  var state = {
    activeCategory: 'all',
    checklistServiceId: TOP_SERVICES[0].id,
    checkedDocs: {},
    bookingMode: 'appointment',
    openFaqId: FAQS[0].id,
    confirmedBooking: loadSavedBooking(),
  };

  /* ------------------------------------------------------------------------
     Utility helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadSavedBooking() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

  function saveBooking(booking) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(booking));
    } catch (_e) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function clearSavedBooking() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (_e) {
      // Ignore storage errors
    }
  }

  function getDefaultVisitDate() {
    var date = new Date();
    if (date.getDay() === 0) {
      date.setDate(date.getDate() + 1);
    }
    var yyyy = date.getFullYear();
    var mm = String(date.getMonth() + 1).padStart(2, '0');
    var dd = String(date.getDate()).padStart(2, '0');
    return yyyy + '-' + mm + '-' + dd;
  }

  function generateReferenceId() {
    var num = Math.floor(1000 + Math.random() * 9000);
    return 'RJ-' + num;
  }

  function findServiceById(id) {
    for (var i = 0; i < TOP_SERVICES.length; i++) {
      if (TOP_SERVICES[i].id === id) return TOP_SERVICES[i];
    }
    return TOP_SERVICES[0];
  }

  function getServiceTitle(id) {
    if (id === 'other') return 'Other RTO / Truck Service Query';
    var found = findServiceById(id);
    return found ? found.title : 'RTO Service Consultation';
  }

  function scrollToElement(selector) {
    var el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function buildWhatsAppLink(booking) {
    var lines = [
      'Hello RJ  RTO Services (Bilaspur),',
      booking.mode === 'appointment'
        ? 'I would like to confirm my office appointment (' + booking.referenceId + '):'
        : 'I have an RTO service inquiry (' + booking.referenceId + '):',
      'Name: ' + booking.name,
      'Mobile: ' + booking.phone,
      'Service: ' + booking.serviceTitle,
      'Vehicle: ' + booking.vehicleType,
    ];
    if (booking.mode === 'appointment') {
      lines.push('Preferred Visit: ' + booking.visitDate + ' (' + booking.timeSlot + ')');
    }
    if (booking.notes && booking.notes.trim()) {
      lines.push('Details: ' + booking.notes.trim());
    }
    return BUSINESS_INFO.whatsappBase + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /* ------------------------------------------------------------------------
     Sticky Header & Mobile Drawer
     ------------------------------------------------------------------------ */

  function initHeader() {
    var header = document.getElementById('site-header');
    var toggleBtn = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    var iconMenu = document.getElementById('icon-menu');
    var iconClose = document.getElementById('icon-close');

    function updateScrollState() {
      if (!header) return;
      if (window.scrollY > 18) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    function setDrawerOpen(open) {
      if (!header || !drawer || !toggleBtn) return;
      drawer.classList.toggle('is-open', open);
      header.classList.toggle('is-menu-open', open);
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (iconMenu) iconMenu.classList.toggle('is-hidden', open);
      if (iconClose) iconClose.classList.toggle('is-hidden', !open);
    }

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var isOpen = drawer && drawer.classList.contains('is-open');
        setDrawerOpen(!isOpen);
      });
    }

    if (drawer) {
      var drawerLinks = drawer.querySelectorAll('a[href^="#"], button[data-scroll-target]');
      drawerLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          setDrawerOpen(false);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Services Directory & Category Filter
     ------------------------------------------------------------------------ */

  var ICON_FILE_TEXT =
    '<svg class="icon icon--subtle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>';

  var ICON_ARROW_UP_RIGHT =
    '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';

  var ICON_CHECK =
    '<svg class="icon icon--sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  var ICON_CHEVRON_DOWN =
    '<svg class="icon icon--md faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  function renderServices() {
    var grid = document.getElementById('services-grid');
    if (!grid) return;

    var filtered =
      state.activeCategory === 'all'
        ? TOP_SERVICES
        : TOP_SERVICES.filter(function (s) {
            return s.category === state.activeCategory;
          });

    grid.innerHTML = filtered
      .map(function (service) {
        return (
          '<article class="service-card">' +
          '<div>' +
          '<div class="service-meta">' +
          '<span class="service-num tabular-nums">' +
          escapeHtml(service.number) +
          '.</span>' +
          '<span aria-hidden="true">&middot;</span>' +
          '<span>' +
          escapeHtml(service.categoryLabel) +
          '</span>' +
          '</div>' +
          '<h3 class="service-title">' +
          escapeHtml(service.title) +
          '</h3>' +
          '<p class="service-summary">' +
          escapeHtml(service.summary) +
          '</p>' +
          '<p class="service-audience">' +
          escapeHtml(service.audienceNote) +
          '</p>' +
          '</div>' +
          '<div class="service-actions">' +
          '<button type="button" class="action-link" data-action="inspect-docs" data-service-id="' +
          escapeHtml(service.id) +
          '">' +
          ICON_FILE_TEXT +
          '<span>View Document List</span>' +
          '</button>' +
          '<button type="button" class="action-link action-link--primary" data-action="book-service" data-service-id="' +
          escapeHtml(service.id) +
          '">' +
          '<span>Book / Inquire</span>' +
          ICON_ARROW_UP_RIGHT +
          '</button>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function initServicesFilter() {
    var tabContainer = document.getElementById('service-category-tabs');
    if (tabContainer) {
      tabContainer.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-category]');
        if (!btn) return;
        state.activeCategory = btn.getAttribute('data-category') || 'all';
        tabContainer.querySelectorAll('button[data-category]').forEach(function (tab) {
          var active = tab === btn;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderServices();
      });
    }

    var grid = document.getElementById('services-grid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-action]');
        if (!btn) return;
        var action = btn.getAttribute('data-action');
        var serviceId = btn.getAttribute('data-service-id');
        if (!serviceId) return;

        if (action === 'inspect-docs') {
          selectChecklistService(serviceId);
          scrollToElement('#documents');
        } else if (action === 'book-service') {
          openBookingWithService(serviceId, '');
        }
      });
    }

    var customBtn = document.getElementById('btn-custom-inquiry');
    if (customBtn) {
      customBtn.addEventListener('click', function () {
        openBookingWithService('other', '');
      });
    }
  }

  /* ------------------------------------------------------------------------
     Interactive Document Readiness Checklist
     ------------------------------------------------------------------------ */

  function selectChecklistService(serviceId) {
    state.checklistServiceId = serviceId;
    renderChecklistSidebar();
    renderChecklistPanel();
  }

  function renderChecklistSidebar() {
    var mobileSelect = document.getElementById('mobile-doc-service-select');
    var desktopList = document.getElementById('desktop-doc-service-list');

    if (mobileSelect) {
      if (mobileSelect.options.length === 0) {
        mobileSelect.innerHTML = TOP_SERVICES.map(function (service) {
          return (
            '<option value="' +
            escapeHtml(service.id) +
            '">' +
            escapeHtml(service.number + '. ' + service.title) +
            '</option>'
          );
        }).join('');
      }
      mobileSelect.value = state.checklistServiceId;
    }

    if (desktopList) {
      desktopList.innerHTML = TOP_SERVICES.map(function (service) {
        var isSelected = service.id === state.checklistServiceId;
        return (
          '<button type="button" role="tab" aria-selected="' +
          (isSelected ? 'true' : 'false') +
          '" class="service-list-btn' +
          (isSelected ? ' is-selected' : '') +
          '" data-checklist-service="' +
          escapeHtml(service.id) +
          '">' +
          '<span class="service-list-left">' +
          '<span class="service-list-num tabular-nums">' +
          escapeHtml(service.number) +
          '</span>' +
          '<span class="service-list-title">' +
          escapeHtml(service.shortTitle) +
          '</span>' +
          '</span>' +
          '<span class="service-list-count tabular-nums">' +
          service.documents.length +
          ' items</span>' +
          '</button>'
        );
      }).join('');
    }
  }

  function renderChecklistPanel() {
    var service = findServiceById(state.checklistServiceId);
    var numEl = document.getElementById('checklist-service-num');
    var catEl = document.getElementById('checklist-service-cat');
    var titleEl = document.getElementById('checklist-service-title');
    var countEl = document.getElementById('checklist-ready-count');
    var resetBtn = document.getElementById('checklist-reset-btn');
    var listEl = document.getElementById('checklist-items');
    var tipEl = document.getElementById('checklist-tip-text');
    var hintEl = document.getElementById('checklist-footer-hint');

    var checkedCount = 0;
    service.documents.forEach(function (_doc, idx) {
      if (state.checkedDocs[service.id + '-' + idx]) checkedCount++;
    });
    var totalCount = service.documents.length;

    if (numEl) numEl.textContent = service.number + '.';
    if (catEl) catEl.textContent = service.categoryLabel;
    if (titleEl) titleEl.textContent = service.title;
    if (countEl) countEl.textContent = checkedCount + ' of ' + totalCount + ' ready';
    if (resetBtn) resetBtn.classList.toggle('is-hidden', checkedCount === 0);
    if (tipEl) tipEl.textContent = service.firstTimerTip;
    if (hintEl) {
      hintEl.textContent =
        checkedCount === totalCount
          ? 'All listed papers are checked. You are ready for your visit.'
          : 'Missing a paper? Book an inquiry and we will guide you clearly.';
    }

    if (listEl) {
      listEl.innerHTML = service.documents
        .map(function (doc, idx) {
          var isChecked = Boolean(state.checkedDocs[service.id + '-' + idx]);
          return (
            '<li class="doc-item-row">' +
            '<button type="button" class="doc-check-btn' +
            (isChecked ? ' is-checked' : '') +
            '" aria-pressed="' +
            (isChecked ? 'true' : 'false') +
            '" data-doc-index="' +
            idx +
            '">' +
            '<span class="doc-checkbox">' +
            (isChecked ? ICON_CHECK : '') +
            '</span>' +
            '<span class="doc-item-label">' +
            escapeHtml(doc) +
            '</span>' +
            '</button>' +
            '</li>'
          );
        })
        .join('');
    }
  }

  function initChecklist() {
    var mobileSelect = document.getElementById('mobile-doc-service-select');
    if (mobileSelect) {
      mobileSelect.addEventListener('change', function (e) {
        selectChecklistService(e.target.value);
      });
    }

    var desktopList = document.getElementById('desktop-doc-service-list');
    if (desktopList) {
      desktopList.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-checklist-service]');
        if (!btn) return;
        selectChecklistService(btn.getAttribute('data-checklist-service'));
      });
    }

    var itemsList = document.getElementById('checklist-items');
    if (itemsList) {
      itemsList.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-doc-index]');
        if (!btn) return;
        var idx = btn.getAttribute('data-doc-index');
        var key = state.checklistServiceId + '-' + idx;
        state.checkedDocs[key] = !state.checkedDocs[key];
        renderChecklistPanel();
      });
    }

    var resetBtn = document.getElementById('checklist-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var service = findServiceById(state.checklistServiceId);
        service.documents.forEach(function (_doc, idx) {
          delete state.checkedDocs[service.id + '-' + idx];
        });
        renderChecklistPanel();
      });
    }

    var bookBtn = document.getElementById('checklist-book-btn');
    if (bookBtn) {
      bookBtn.addEventListener('click', function () {
        var service = findServiceById(state.checklistServiceId);
        var checkedCount = 0;
        service.documents.forEach(function (_doc, idx) {
          if (state.checkedDocs[service.id + '-' + idx]) checkedCount++;
        });
        var missingCount = service.documents.length - checkedCount;
        var note =
          missingCount > 0
            ? 'I checked the document list and need guidance regarding ' +
              missingCount +
              ' pending item' +
              (missingCount > 1 ? 's' : '') +
              '.'
            : 'I have all listed documents ready for my office visit.';
        openBookingWithService(service.id, note);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Appointment Booking & Quick Inquiry Form
     ------------------------------------------------------------------------ */

  function populateBookingServiceDropdown() {
    var select = document.getElementById('rto-service');
    if (!select) return;
    var optionsHtml = TOP_SERVICES.map(function (service) {
      return (
        '<option value="' +
        escapeHtml(service.id) +
        '">' +
        escapeHtml(service.number + '. ' + service.title) +
        '</option>'
      );
    }).join('');
    optionsHtml += '<option value="other">Other RTO / Truck Service Query</option>';
    select.innerHTML = optionsHtml;
  }

  function setBookingMode(mode) {
    state.bookingMode = mode;
    var modeTabs = document.getElementById('booking-mode-tabs');
    if (modeTabs) {
      modeTabs.querySelectorAll('button[data-mode]').forEach(function (btn) {
        var active = btn.getAttribute('data-mode') === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    var slotFields = document.getElementById('appointment-slot-fields');
    if (slotFields) {
      slotFields.classList.toggle('is-hidden', mode !== 'appointment');
    }

    var submitLabel = document.getElementById('booking-submit-label');
    if (submitLabel) {
      submitLabel.textContent = mode === 'appointment' ? 'Book Office Visit' : 'Submit Inquiry';
    }
  }

  function renderBookingState() {
    var form = document.getElementById('booking-form');
    var confirmation = document.getElementById('booking-confirmation');
    if (!form || !confirmation) return;

    if (!state.confirmedBooking) {
      form.classList.remove('is-hidden');
      confirmation.classList.add('is-hidden');
      return;
    }

    var b = state.confirmedBooking;
    form.classList.add('is-hidden');
    confirmation.classList.remove('is-hidden');

    var refEl = document.getElementById('conf-ref');
    var titleEl = document.getElementById('conf-title');
    var nameEl = document.getElementById('conf-name');
    var phoneEl = document.getElementById('conf-phone');
    var serviceEl = document.getElementById('conf-service');
    var vehicleEl = document.getElementById('conf-vehicle');
    var slotWrap = document.getElementById('conf-slot-wrap');
    var slotEl = document.getElementById('conf-slot');
    var notesWrap = document.getElementById('conf-notes-wrap');
    var notesEl = document.getElementById('conf-notes');
    var whatsappBtn = document.getElementById('conf-whatsapp-link');

    if (refEl) refEl.textContent = 'REQUEST READY · REF ' + b.referenceId;
    if (titleEl) {
      titleEl.textContent =
        b.mode === 'appointment'
          ? 'Your office visit summary is ready'
          : 'Your inquiry summary is ready';
    }
    if (nameEl) nameEl.textContent = b.name;
    if (phoneEl) phoneEl.textContent = '+91 ' + b.phone;
    if (serviceEl) serviceEl.textContent = b.serviceTitle;
    if (vehicleEl) vehicleEl.textContent = b.vehicleType;

    if (slotWrap && slotEl) {
      var showSlot = b.mode === 'appointment';
      slotWrap.classList.toggle('is-hidden', !showSlot);
      if (showSlot) slotEl.textContent = b.visitDate + ' · ' + b.timeSlot;
    }

    if (notesWrap && notesEl) {
      var hasNotes = Boolean(b.notes && b.notes.trim());
      notesWrap.classList.toggle('is-hidden', !hasNotes);
      if (hasNotes) notesEl.textContent = b.notes;
    }

    if (whatsappBtn) {
      whatsappBtn.setAttribute('href', buildWhatsAppLink(b));
    }
  }

  function openBookingWithService(serviceId, prefillNote) {
    var serviceSelect = document.getElementById('rto-service');
    var notesField = document.getElementById('rto-notes');
    if (serviceSelect) serviceSelect.value = serviceId;
    if (notesField && typeof prefillNote === 'string') {
      notesField.value = prefillNote;
    }
    state.confirmedBooking = null;
    renderBookingState();
    scrollToElement('#book-appointment');
  }

  function initBookingForm() {
    populateBookingServiceDropdown();

    var dateInput = document.getElementById('rto-date');
    var defaultDate = getDefaultVisitDate();
    if (dateInput) {
      dateInput.min = defaultDate;
      if (!dateInput.value) dateInput.value = defaultDate;
    }

    var modeTabs = document.getElementById('booking-mode-tabs');
    if (modeTabs) {
      modeTabs.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-mode]');
        if (!btn) return;
        state.confirmedBooking = null;
        setBookingMode(btn.getAttribute('data-mode'));
        renderBookingState();
      });
    }

    var nameInput = document.getElementById('rto-name');
    var phoneInput = document.getElementById('rto-phone');
    var nameErr = document.getElementById('err-name');
    var phoneErr = document.getElementById('err-phone');
    var dateErr = document.getElementById('err-date');

    function clearFieldError(inputEl, errEl) {
      if (inputEl) inputEl.classList.remove('is-invalid');
      if (errEl) errEl.textContent = '';
    }

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        clearFieldError(nameInput, nameErr);
      });
    }
    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        clearFieldError(phoneInput, phoneErr);
      });
    }
    if (dateInput) {
      dateInput.addEventListener('change', function () {
        clearFieldError(dateInput, dateErr);
      });
    }

    var form = document.getElementById('booking-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var cleanName = nameInput ? nameInput.value.trim() : '';
        var digitsOnly = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
        var visitDateVal = dateInput ? dateInput.value : '';
        var hasError = false;

        clearFieldError(nameInput, nameErr);
        clearFieldError(phoneInput, phoneErr);
        clearFieldError(dateInput, dateErr);

        if (cleanName.length < 2) {
          if (nameInput) nameInput.classList.add('is-invalid');
          if (nameErr) nameErr.textContent = 'Please enter your full name.';
          hasError = true;
        }

        if (!/^(?:91)?[6-9]\d{9}$/.test(digitsOnly)) {
          if (phoneInput) phoneInput.classList.add('is-invalid');
          if (phoneErr) phoneErr.textContent = 'Please enter a valid 10-digit Indian mobile number.';
          hasError = true;
        }

        if (state.bookingMode === 'appointment' && !visitDateVal) {
          if (dateInput) dateInput.classList.add('is-invalid');
          if (dateErr) dateErr.textContent = 'Please choose your preferred visit date.';
          hasError = true;
        }

        if (hasError) return;

        var normalizedPhone = digitsOnly.length === 12 ? digitsOnly.slice(2) : digitsOnly;
        var serviceSelect = document.getElementById('rto-service');
        var vehicleSelect = document.getElementById('rto-vehicle');
        var slotSelect = document.getElementById('rto-slot');
        var notesField = document.getElementById('rto-notes');

        var booking = {
          referenceId: generateReferenceId(),
          mode: state.bookingMode,
          name: cleanName,
          phone: normalizedPhone,
          serviceTitle: getServiceTitle(serviceSelect ? serviceSelect.value : TOP_SERVICES[0].id),
          vehicleType: vehicleSelect ? vehicleSelect.value : 'Two-Wheeler (Scooter / Bike)',
          visitDate: visitDateVal,
          timeSlot: slotSelect ? slotSelect.value : 'Morning · 11:00 AM – 2:00 PM',
          notes: notesField ? notesField.value.trim() : '',
          createdAt: new Date().toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
          }),
        };

        saveBooking(booking);
        state.confirmedBooking = booking;
        renderBookingState();
      });
    }

    var resetBtn = document.getElementById('booking-edit-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        clearSavedBooking();
        state.confirmedBooking = null;
        renderBookingState();
      });
    }

    setBookingMode('appointment');
    renderBookingState();
  }

  /* ------------------------------------------------------------------------
     Accessible FAQ Accordion
     ------------------------------------------------------------------------ */

  function renderFaqs() {
    var container = document.getElementById('faq-list');
    if (!container) return;

    container.innerHTML = FAQS.map(function (faq) {
      var isOpen = state.openFaqId === faq.id;
      return (
        '<div class="faq-item' +
        (isOpen ? ' is-open' : '') +
        '" data-faq-id="' +
        escapeHtml(faq.id) +
        '">' +
        '<button type="button" class="faq-trigger" aria-expanded="' +
        (isOpen ? 'true' : 'false') +
        '">' +
        '<span class="faq-question">' +
        escapeHtml(faq.question) +
        '</span>' +
        ICON_CHEVRON_DOWN +
        '</button>' +
        '<div class="faq-answer">' +
        escapeHtml(faq.answer) +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function initFaqAccordion() {
    var container = document.getElementById('faq-list');
    if (!container) return;

    container.addEventListener('click', function (e) {
      var trigger = e.target.closest('.faq-trigger');
      if (!trigger) return;
      var item = trigger.closest('.faq-item');
      if (!item) return;
      var id = item.getAttribute('data-faq-id');
      state.openFaqId = state.openFaqId === id ? '' : id;
      renderFaqs();
    });
  }

  /* ------------------------------------------------------------------------
     Global scroll buttons & Subtle Reveal Observer
     ------------------------------------------------------------------------ */

  function initScrollButtons() {
    document.querySelectorAll('[data-scroll-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-scroll-target');
        if (target) scrollToElement(target);
      });
    });

    var yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function initRevealAnimations() {
    var prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof window.IntersectionObserver !== 'function') return;

    document.documentElement.classList.add('js-enhanced');
    var nodes = document.querySelectorAll('.reveal');
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    nodes.forEach(function (node) {
      node.classList.add('reveal-pending');
      observer.observe(node);
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    renderServices();
    initServicesFilter();
    renderChecklistSidebar();
    renderChecklistPanel();
    initChecklist();
    initBookingForm();
    renderFaqs();
    initFaqAccordion();
    initScrollButtons();
    initRevealAnimations();
  });
})();
