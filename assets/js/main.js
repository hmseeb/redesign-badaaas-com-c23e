/* ==========================================================================
   BadAAAS AI — site behaviour
   - mobile navigation
   - sticky-header state
   - reveal-on-scroll
   - LeadrVision form handling (fetch + plain HTML fallback)
   ========================================================================== */
(function () {
  'use strict';

  var FORM_ENDPOINT =
    'https://vision.leadrai.com/api/forms/a9f9def7d010adc9410422cad7429792';

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      mobileNav.classList.toggle('is-open', !open);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('is-open');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        toggle.setAttribute('aria-expanded', 'false');
        mobileNav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Sticky header state
     --------------------------------------------------------------------- */
  var header = document.querySelector('.site-header');

  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */
  var revealables = Array.prototype.slice.call(
    document.querySelectorAll('.reveal')
  );

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) {
      el.classList.add('is-in');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    revealables.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     Forms — LeadrVision
     --------------------------------------------------------------------- */
  var forms = Array.prototype.slice.call(
    document.querySelectorAll('form[data-leadrvision]')
  );

  function setPageField() {
    forms.forEach(function (form) {
      var field = form.querySelector('input[name="_page"]');
      if (field) {
        field.value = window.location.href;
      }
    });
  }

  function successBox(form) {
    var id = form.getAttribute('data-success-target');
    return id ? document.getElementById(id) : null;
  }

  function showSuccess(form) {
    var box = successBox(form);
    if (box) {
      box.classList.add('is-visible');
      if (box.getAttribute('tabindex') === null) {
        box.setAttribute('tabindex', '-1');
      }
      if (!reduceMotion && typeof box.focus === 'function') {
        box.focus({ preventScroll: true });
      }
    }
  }

  function showError(form, message) {
    var box = form.querySelector('.form-error');
    if (!box) {
      return;
    }
    if (message) {
      box.textContent = message;
    }
    box.classList.add('is-visible');
  }

  function clearError(form) {
    var box = form.querySelector('.form-error');
    if (box) {
      box.classList.remove('is-visible');
    }
  }

  function serialize(form) {
    var data = new FormData(form);
    var out = {};
    data.forEach(function (value, key) {
      if (typeof value === 'string') {
        out[key] = value;
      }
    });
    out._page = window.location.href;
    return out;
  }

  forms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      if (!window.fetch || !window.FormData) {
        return; // let the browser post normally
      }

      event.preventDefault();
      clearError(form);

      var submitBtn = form.querySelector('[type="submit"]');
      var originalLabel = submitBtn ? submitBtn.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(serialize(form))
      })
        .then(function (response) {
          return response.json().catch(function () {
            return { ok: response.ok };
          });
        })
        .then(function (payload) {
          if (payload && payload.ok) {
            form.reset();
            setPageField();
            showSuccess(form);
            return;
          }
          showError(
            form,
            'Sorry, something went wrong sending that. Please call (470) 450-7033 and we will take the details by phone.'
          );
        })
        .catch(function () {
          // Network failure: fall back to a normal form post so the
          // submission still reaches LeadrVision.
          HTMLFormElement.prototype.submit.call(form);
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        });
    });
  });

  setPageField();

  /* ---------------------------------------------------------------------
     ?submitted=1 — confirmation after a plain HTML post
     --------------------------------------------------------------------- */
  var params = new URLSearchParams(window.location.search);

  if (params.get('submitted') === '1') {
    var banner = document.getElementById('submitted-banner');
    var first = null;

    forms.forEach(function (form) {
      var box = successBox(form);
      if (box) {
        box.classList.add('is-visible');
        if (!first) {
          first = box;
        }
      }
    });

    if (banner) {
      banner.classList.add('is-visible');
      if (!first) {
        first = banner;
      }
    }

    if (first) {
      window.setTimeout(function () {
        first.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'center'
        });
      }, 60);
    }
  }
})();
