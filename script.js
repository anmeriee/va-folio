/* ==========================================================================
   Navigation, Scroll Header, Editorial Reveals & Global UI Behavior
   ========================================================================== */

(function () {
  'use strict';

  const header = document.querySelector('.site-header');
  const openBtn = document.querySelector('[data-nav-open]');
  const closeBtn = document.querySelector('[data-nav-close]');
  const drawer = document.getElementById('mobile-drawer');
  const yearEl = document.querySelector('[data-year]');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  if (header) {
    const syncScrollState = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncScrollState();
    window.addEventListener('scroll', syncScrollState, { passive: true });
  }

  // Subtle Editorial Scroll-Reveal (honors prefers-reduced-motion)
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length && 'IntersectionObserver' in window && !prefersReduced) {
    revealEls.forEach(function (el) {
      el.classList.add('is-pending');
    });

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  if (!openBtn || !closeBtn || !drawer) {
    return;
  }

  let lastFocused = null;

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function openDrawer() {
    lastFocused = document.activeElement;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    } else {
      openBtn.focus();
    }
  }

  openBtn.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (!drawer.classList.contains('is-open')) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = getFocusable(drawer);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();

/* ==========================================================================
   Homepage Interactive Dual-Discipline Venn Explorer
   ========================================================================== */

(function () {
  'use strict';

  const triggers = document.querySelectorAll('[data-venn-trigger]');
  const readout = document.querySelector('[data-venn-readout]');
  if (!triggers.length || !readout) return;

  const lenses = {
    shared: {
      label: 'Shared Foundation:',
      text: 'Organization, attention to detail, accuracy, and structured problem-solving connect my administrative and technical work.'
    },
    admin: {
      label: 'Administrative & Business Support:',
      text: 'Payment processing, records management, reconciliation assistance, calendar and email organization, document preparation, and spreadsheets.'
    },
    tech: {
      label: 'Technology & Digital Solutions:',
      text: 'Web application development, system workflows, database management, AI-assisted workflows, and digital workflow improvement.'
    }
  };

  function setLens(key) {
    const data = lenses[key];
    if (!data) return;

    triggers.forEach(function (el) {
      if (el.tagName === 'BUTTON') {
        el.setAttribute('aria-pressed', el.getAttribute('data-venn-trigger') === key ? 'true' : 'false');
      }
    });

    readout.textContent = '';
    const strong = document.createElement('strong');
    strong.textContent = data.label + ' ';
    readout.appendChild(strong);
    readout.appendChild(document.createTextNode(data.text));
  }

  triggers.forEach(function (el) {
    el.addEventListener('click', function () {
      setLens(el.getAttribute('data-venn-trigger'));
    });

    if (el.tagName !== 'BUTTON') {
      el.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setLens(el.getAttribute('data-venn-trigger'));
        }
      });
    }
  });
})();

/* ==========================================================================
   Workroom & Toolkit Interactivity
   - Shared category/pathway filtering (supports ?track=admin / ?track=tech)
   - Accessible expandable demonstration panels
   - Interactive AI Email tone switcher & Tech Workflow demo formatter
   ========================================================================== */

(function () {
  'use strict';

  // 1. Shared Filter Controller (used on Work & Capabilities and Toolkit)
  const filterGroups = document.querySelectorAll('[data-filter-group]');

  filterGroups.forEach(function (group) {
    const targetSelector = group.getAttribute('data-filter-target');
    const buttons = Array.from(group.querySelectorAll('[data-filter]'));
    const items = Array.from(document.querySelectorAll(targetSelector));
    const statusEl = document.querySelector('[data-filter-status]');

    function applyFilter(filterValue) {
      let visibleCount = 0;

      buttons.forEach(function (btn) {
        const isActive = btn.getAttribute('data-filter') === filterValue;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      items.forEach(function (item) {
        const categories = (item.getAttribute('data-category') || '').split(/\s+/);
        const matches = filterValue === 'all' || categories.includes(filterValue);
        item.classList.toggle('is-hidden', !matches);
        if (matches) visibleCount += 1;
      });

      if (statusEl) {
        statusEl.textContent = 'Showing ' + visibleCount + ' ' + (visibleCount === 1 ? 'item' : 'items') + '.';
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter'));
      });
    });

    const params = new URLSearchParams(window.location.search);
    const track = params.get('track');
    if (track && buttons.some(function (b) { return b.getAttribute('data-filter') === track; })) {
      applyFilter(track);
    }
  });

  // 2. Expandable Workroom Demonstration Samples
  const demoToggles = document.querySelectorAll('[data-demo-toggle]');

  demoToggles.forEach(function (btn) {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    btn.addEventListener('click', function () {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const nextState = !expanded;
      btn.setAttribute('aria-expanded', nextState ? 'true' : 'false');
      panel.hidden = !nextState;
      btn.textContent = nextState ? 'Hide Demonstration Sample' : 'Inspect Demonstration Sample';
    });
  });

  // 2b. Expandable Interactive Skill Folders (About Me)
  const skillToggles = document.querySelectorAll('[data-skill-folder]');

  skillToggles.forEach(function (btn) {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    const iconEl = btn.querySelector('.skill-folder__icon');
    if (!panel) return;

    btn.addEventListener('click', function () {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const nextState = !expanded;
      btn.setAttribute('aria-expanded', nextState ? 'true' : 'false');
      panel.hidden = !nextState;
      if (iconEl) {
        iconEl.textContent = nextState ? '\u2212' : '+';
      }
    });
  });

  // 3. Interactive AI-Assisted Professional Email Tone Switcher
  const toneTabs = document.querySelectorAll('[data-tone-tab]');
  const tonePromptEl = document.querySelector('[data-tone-prompt]');
  const toneDraftEl = document.querySelector('[data-tone-draft]');

  const toneSamples = {
    scheduling: {
      prompt: 'Prompt: Draft a concise scheduling confirmation proposing two 30-minute windows in the recipient\'s time zone, confirming agenda items, and keeping a calm, polite tone.',
      draft: 'Subject: Scheduling Confirmation \u2014 Weekly Check-In\n\nHello [Recipient Name],\n\nThank you for reaching out. To confirm our upcoming check-in, could we meet on either Tuesday at 10:00 AM or Thursday at 2:00 PM [Time Zone]?\n\nAgenda items:\n1. Review upcoming tasks and schedules\n2. Confirm any documents needed before Friday\n\nOnce you pick a time, I will send the calendar invite right away.\n\nBest regards,\nAngel Betito'
    },
    followup: {
      prompt: 'Prompt: Write a polite, direct follow-up on an overdue deliverable without sounding abrupt; offer clear next options and a target response date.',
      draft: 'Subject: Follow-Up: Q2 Document Review\n\nHello [Recipient Name],\n\nI hope your week is going well. Checking in on the Q2 document review shared earlier this week.\n\nTo keep our timeline on track, please let us know by Thursday at 3:00 PM whether you have edits to include or if you prefer that we proceed with the current draft.\n\nWarm regards,\n[Sender / Angel Betito]'
    },
    summary: {
      prompt: 'Prompt: Convert raw meeting notes into a scannable executive recap with Decisions Made, Action Items, Owners, and Due Dates.',
      draft: 'Subject: Meeting Recap & Next Steps \u2014 Weekly Alignment\n\nKey Decisions:\n- Standardized weekly reporting cutoff set to Fridays at 12:00 PM.\n- Shared template folder reorganized into active vs. archive tiers.\n\nAction Items:\n- [Owner A]: Finalize budget tracker formulas by Wednesday.\n- [Owner B]: Confirm vendor onboarding checklist by Friday.\n\nPlease reply if anything needs adjustment.'
    }
  };

  if (toneTabs.length && tonePromptEl && toneDraftEl) {
    toneTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const key = tab.getAttribute('data-tone-tab');
        const sample = toneSamples[key];
        if (!sample) return;

        toneTabs.forEach(function (t) {
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });

        tonePromptEl.textContent = sample.prompt;
        toneDraftEl.textContent = sample.draft;
      });
    });
  }

  // 4. Interactive Technical Workflow Demo (Structured Intake Formatter)
  const wfForm = document.querySelector('[data-workflow-demo]');
  const wfOutput = document.querySelector('[data-workflow-output]');

  if (wfForm && wfOutput) {
    wfForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const taskInput = wfForm.querySelector('[name="wfTask"]');
      const ownerInput = wfForm.querySelector('[name="wfOwner"]');
      const priorityInput = wfForm.querySelector('[name="wfPriority"]');

      const task = (taskInput.value || '').trim();
      const owner = (ownerInput.value || '').trim();
      const priority = priorityInput.value;

      if (!task || !owner) {
        wfOutput.textContent = 'Validation check: Please provide both a Task Title and an Owner to generate a structured JSON/checklist record.';
        return;
      }

      const record = {
        id: 'WF-' + String(Math.floor(100 + Math.random() * 900)),
        task: task,
        owner: owner,
        priority: priority,
        status: 'Ready for Triage',
        formattedAt: new Date().toISOString().slice(0, 10)
      };

      wfOutput.textContent = JSON.stringify(record, null, 2);
    });
  }
})();

/* ==========================================================================
   Contact Form Validation & Supabase REST API Submission
   ========================================================================== */

(function () {
  'use strict';

  const SUPABASE_URL = 'https://dmnhsdgnlakbkpncbmjc.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_xT82GFNN6Y_6Ywlv0pV-IA_mjQCMdsm';
  const CONTACT_ENDPOINT = SUPABASE_URL + '/rest/v1/contact_submissions';

  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const submitBtn = form.querySelector('[data-submit-btn]') || form.querySelector('button[type="submit"]');
  const alertBox = document.querySelector('[data-form-alert]');
  const resultBox = document.querySelector('[data-form-result]');
  const draftEl = document.querySelector('[data-draft-preview]');
  const copyBtn = document.querySelector('[data-copy-draft]');
  const copyStatus = document.querySelector('[data-copy-status]');
  const resetBtn = document.querySelector('[data-reset-form]');
  const mailtoBtn = document.querySelector('[data-mailto-draft]');
  const defaultSubmitLabel = submitBtn ? submitBtn.textContent : 'Send Inquiry \u2192';
  let isSubmitting = false;

  const fields = [
    {
      el: form.querySelector('#contact-name'),
      err: form.querySelector('#error-name'),
      validate: function (val) {
        return val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).';
      }
    },
    {
      el: form.querySelector('#contact-email'),
      err: form.querySelector('#error-email'),
      validate: function (val) {
        const trimmed = val.trim();
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
          ? ''
          : 'Please enter a valid email address.';
      }
    },
    {
      el: form.querySelector('#contact-pathway'),
      err: form.querySelector('#error-pathway'),
      validate: function (val) {
        return val ? '' : 'Please select the discipline or inquiry topic.';
      }
    },
    {
      el: form.querySelector('#contact-message'),
      err: form.querySelector('#error-message'),
      validate: function (val) {
        return val.trim().length >= 10
          ? ''
          : 'Please include a brief note (at least 10 characters).';
      }
    }
  ];

  function validateField(field) {
    const message = field.validate(field.el.value);
    if (message) {
      field.el.setAttribute('aria-invalid', 'true');
      field.err.textContent = message;
      return false;
    }
    field.el.removeAttribute('aria-invalid');
    field.err.textContent = '';
    return true;
  }

  fields.forEach(function (field) {
    field.el.addEventListener('blur', function () {
      validateField(field);
    });
    field.el.addEventListener('input', function () {
      if (field.el.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (isSubmitting) return;

    if (alertBox) {
      alertBox.hidden = true;
      alertBox.textContent = '';
    }

    let firstInvalid = null;
    let allValid = true;

    fields.forEach(function (field) {
      const ok = validateField(field);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field.el;
      }
    });

    if (!allValid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const name = form.querySelector('#contact-name').value.trim();
    const email = form.querySelector('#contact-email').value.trim();
    const orgRaw = (form.querySelector('#contact-org').value || '').trim();
    const orgDisplay = orgRaw || 'Not specified';
    const pathway = form.querySelector('#contact-pathway').value;
    const message = form.querySelector('#contact-message').value.trim();

    const payload = {
      name: name,
      email: email,
      organization: orgRaw === '' ? null : orgRaw,
      pathway: pathway,
      message: message
    };

    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = 'Sending Inquiry...';
    }

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: 'Bearer ' + SUPABASE_PUBLISHABLE_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Supabase insert failed with status ' + response.status);
      }

      const summary =
        'Portfolio Inquiry for Angel Betito\n' +
        '----------------------------------\n' +
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Organization / Role: ' + orgDisplay + '\n' +
        'Pathway / Topic: ' + pathway + '\n\n' +
        'Message:\n' + message;

      if (draftEl) {
        draftEl.textContent = summary;
      }

      if (mailtoBtn) {
        const subject = encodeURIComponent('Portfolio Inquiry (' + pathway + ') \u2014 ' + name);
        const body = encodeURIComponent(summary);
        mailtoBtn.setAttribute('href', 'mailto:betitoangel27@gmail.com?subject=' + subject + '&body=' + body);
      }

      if (resultBox) {
        resultBox.hidden = false;
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (copyStatus) {
        copyStatus.textContent = '';
      }
    } catch (error) {
      if (resultBox) {
        resultBox.hidden = true;
      }
      if (alertBox) {
        alertBox.textContent =
          'Unable to send your inquiry right now. Your form details are still intact\u2014please try again in a moment, or email betitoangel27@gmail.com directly.';
        alertBox.hidden = false;
      }
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = defaultSubmitLabel;
      }
    }
  });

  if (copyBtn && draftEl) {
    copyBtn.addEventListener('click', function () {
      const text = draftEl.textContent || '';
      if (!navigator.clipboard) {
        if (copyStatus) {
          copyStatus.textContent = 'Clipboard API unavailable here \u2014 please select and copy the draft box above.';
        }
        return;
      }

      navigator.clipboard.writeText(text).then(
        function () {
          if (copyStatus) {
            copyStatus.textContent = 'Inquiry summary copied to clipboard.';
          }
        },
        function () {
          if (copyStatus) {
            copyStatus.textContent = 'Could not copy automatically \u2014 please select and copy the text above.';
          }
        }
      );
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      form.reset();
      fields.forEach(function (f) {
        f.el.removeAttribute('aria-invalid');
        f.err.textContent = '';
      });
      if (alertBox) {
        alertBox.hidden = true;
        alertBox.textContent = '';
      }
      if (resultBox) resultBox.hidden = true;
      if (copyStatus) copyStatus.textContent = '';
      fields[0].el.focus();
    });
  }
})();
