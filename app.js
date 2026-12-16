/* ==========================================================================
   VERIDIAN LABS — Shared Multi-Page Interaction, Curriculum & Pace Controller
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'vl_theme_v1';
  var ALLOWED = ['herbarium-paper', 'mist-sage', 'botanical-ink'];
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Progressive Cross-Document View Transitions (http/https only so file:// never aborts) */
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    var st = document.createElement('style');
    st.textContent = '@view-transition { navigation: auto; }';
    document.head.appendChild(st);
  }

  /* 2. Cross-Page 3-Theme Persistence */
  function applyTheme(t) {
    if (ALLOWED.indexOf(t) === -1) t = 'herbarium-paper';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-pick') === t ? 'true' : 'false');
    }
  }

  applyTheme(document.documentElement.getAttribute('data-theme') || 'herbarium-paper');
  var tBtns = document.querySelectorAll('[data-theme-pick]');
  for (var i = 0; i < tBtns.length; i++) {
    tBtns[i].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-theme-pick'));
    });
  }

  /* 3. Mobile Nav Drawer */
  var menuBtn = document.getElementById('vlMenuBtn');
  var drawer = document.getElementById('vlMobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  /* 4. Canopy Mist Veil Cross-Page Transition */
  var veil = document.getElementById('vlVeil');
  if (veil) {
    window.addEventListener('pageshow', function () {
      veil.classList.remove('is-active');
    });
    var links = document.querySelectorAll('a[data-transition]');
    for (var l = 0; l < links.length; l++) {
      links[l].addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        var href = this.getAttribute('href');
        if (!href || href.charAt(0) === '#' || prefersReduced) return;
        ev.preventDefault();
        veil.classList.add('is-active');
        window.setTimeout(function () { window.location.href = href; }, 280);
      });
    }
  }

  /* 5. Subtle Hero Panorama Parallax (index.html) */
  var pano = document.querySelector('[data-vl-parallax]');
  if (pano && !prefersReduced) {
    var pTick = false;
    var updatePano = function () {
      pTick = false;
      var r = pano.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var ratio = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      pano.style.setProperty('--vl-parallax', ((ratio - 0.5) * 12).toFixed(2) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(updatePano); }
    }, { passive: true });
    updatePano();
  }

  /* 6. Syllabus Stem-Step Scroll Reveal (index.html) */
  var steps = document.querySelectorAll('[data-stem-step]');
  var stemFill = document.getElementById('vlStemFill');
  if (steps.length) {
    if (prefersReduced) {
      for (var s = 0; s < steps.length; s++) steps[s].classList.add('is-active');
      if (stemFill) stemFill.style.setProperty('--stem-progress', '100%');
    } else {
      var sTick = false;
      var updateStem = function () {
        sTick = false;
        var vh = window.innerHeight || 800;
        var lit = 0;
        for (var k = 0; k < steps.length; k++) {
          if (steps[k].getBoundingClientRect().top < vh * 0.86) {
            steps[k].classList.add('is-active');
            lit++;
          }
        }
        if (stemFill) {
          stemFill.style.setProperty('--stem-progress', Math.max(20, Math.round((lit / steps.length) * 100)) + '%');
        }
      };
      window.addEventListener('scroll', function () {
        if (!sTick) { sTick = true; window.requestAnimationFrame(updateStem); }
      }, { passive: true });
      updateStem();
    }
  }

  /* 7. Curriculum Track Tabs & Personal Study Plan Queue (courses.html) */
  var tabsWrap = document.getElementById('vlTabsWrap');
  var tabBar = document.getElementById('vlTabBar');
  var courseCards = document.querySelectorAll('[data-course-card]');
  if (tabsWrap && courseCards.length) {
    var tabs = tabsWrap.querySelectorAll('[role="tab"]');
    function moveBar(activeTab) {
      if (!tabBar || !activeTab) return;
      var wr = tabsWrap.getBoundingClientRect();
      var tr = activeTab.getBoundingClientRect();
      tabBar.style.width = tr.width + 'px';
      tabBar.style.transform = 'translateX(' + (tr.left - wr.left) + 'px)';
    }

    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener('click', function () {
        var cat = this.getAttribute('data-track-filter');
        for (var j = 0; j < tabs.length; j++) {
          tabs[j].setAttribute('aria-selected', tabs[j] === this ? 'true' : 'false');
        }
        moveBar(this);
        var idx = 0;
        for (var c = 0; c < courseCards.length; c++) {
          var show = cat === 'all' || courseCards[c].getAttribute('data-track') === cat;
          courseCards[c].hidden = !show;
          courseCards[c].classList.remove('is-entering');
          if (show) {
            void courseCards[c].offsetWidth;
            courseCards[c].style.setProperty('--card-delay', (idx * 50) + 'ms');
            courseCards[c].classList.add('is-entering');
            idx++;
          }
        }
      });
    }

    var firstActive = tabsWrap.querySelector('[aria-selected="true"]') || tabs[0];
    if (firstActive) {
      moveBar(firstActive);
      window.addEventListener('resize', function () {
        var cur = tabsWrap.querySelector('[aria-selected="true"]');
        if (cur) moveBar(cur);
      });
    }

    var plan = [];
    var planBtns = document.querySelectorAll('[data-plan-id]');
    var planSummary = document.getElementById('vlPlanSummary');
    var planMeta = document.getElementById('vlPlanMeta');
    var clearPlan = document.getElementById('vlPlanClear');

    function renderPlan() {
      if (!planSummary || !planMeta) return;
      if (!plan.length) {
        planSummary.textContent = '0 courses queued in your study plan';
        planMeta.textContent = 'Select courses above to compute total study hours and certificate credits.';
        return;
      }
      var hrs = 0;
      var credits = 0;
      for (var p = 0; p < plan.length; p++) {
        hrs += plan[p].hours;
        credits += plan[p].credits;
      }
      planSummary.textContent = plan.length + (plan.length === 1 ? ' course' : ' courses') + ' queued (' + hrs + ' guided hours · ' + credits + ' credits)';
      planMeta.textContent = 'At 8 hrs/week, your queued study path completes in approximately ' + Math.ceil(hrs / 8) + ' weeks.';
    }

    for (var pb = 0; pb < planBtns.length; pb++) {
      planBtns[pb].addEventListener('click', function () {
        var id = this.getAttribute('data-plan-id');
        var idx = -1;
        for (var m = 0; m < plan.length; m++) if (plan[m].id === id) idx = m;
        if (idx !== -1) {
          plan.splice(idx, 1);
          this.setAttribute('aria-pressed', 'false');
          this.textContent = 'Add to Study Plan';
        } else {
          plan.push({
            id: id,
            hours: parseInt(this.getAttribute('data-hours'), 10),
            credits: parseInt(this.getAttribute('data-credits'), 10)
          });
          this.setAttribute('aria-pressed', 'true');
          this.textContent = 'In Study Plan';
        }
        renderPlan();
      });
    }

    if (clearPlan) {
      clearPlan.addEventListener('click', function () {
        plan = [];
        for (var q = 0; q < planBtns.length; q++) {
          planBtns[q].setAttribute('aria-pressed', 'false');
          planBtns[q].textContent = 'Add to Study Plan';
        }
        renderPlan();
      });
    }
    renderPlan();
  }

  /* 8. Tuition & Pace Calculator + Cohort Enrollment Form (enroll.html) */
  var hrsRange = document.getElementById('vlHoursRange');
  var hrsVal = document.getElementById('vlHoursVal');
  var formatBtns = document.querySelectorAll('[data-format-price]');
  var billBtns = document.querySelectorAll('[data-bill-mode]');
  var reimbBtns = document.querySelectorAll('[data-reimb-pct]');

  var tuitionOut = document.getElementById('vlTuitionOut');
  var monthlyOut = document.getElementById('vlMonthlyOut');
  var weeksOut = document.getElementById('vlWeeksOut');
  var segFills = document.querySelectorAll('[data-meter-seg]');

  var baseTuition = 1680;
  var billMode = 'single';
  var reimbPct = 0;

  function updateTuition() {
    if (!hrsRange) return;
    var hrs = parseInt(hrsRange.value, 10);
    if (hrsVal) hrsVal.textContent = hrs + ' hrs / week';

    var totalHours = 96;
    var weeks = Math.max(6, Math.ceil(totalHours / hrs));
    var discounted = billMode === 'single' ? Math.round(baseTuition * 0.9) : baseTuition;
    var net = Math.round(discounted * (1 - reimbPct / 100));
    var monthly = billMode === 'single' ? net : Math.round(net / 6);

    if (tuitionOut) tuitionOut.textContent = '$' + net.toLocaleString('en-US') + ' net tuition';
    if (monthlyOut) monthlyOut.textContent = billMode === 'single' ? 'Single payment (10% saved)' : '$' + monthly.toLocaleString('en-US') + ' / mo × 6';
    if (weeksOut) weeksOut.textContent = weeks + ' weeks (96 guided hrs)';

    // Update 4-segment mastery velocity bars based on weekly hours
    var ratio = (hrs - 4) / 12; // 0..1
    for (var i = 0; i < segFills.length; i++) {
      var segPct = Math.max(25, Math.min(100, Math.round((ratio * 1.15 - i * 0.14) * 100)));
      segFills[i].style.setProperty('--seg-fill', segPct + '%');
    }
  }

  if (hrsRange) {
    hrsRange.addEventListener('input', updateTuition);
    for (var f = 0; f < formatBtns.length; f++) {
      formatBtns[f].addEventListener('click', function () {
        baseTuition = parseInt(this.getAttribute('data-format-price'), 10);
        for (var j = 0; j < formatBtns.length; j++) formatBtns[j].setAttribute('aria-pressed', formatBtns[j] === this ? 'true' : 'false');
        updateTuition();
      });
    }
    for (var b = 0; b < billBtns.length; b++) {
      billBtns[b].addEventListener('click', function () {
        billMode = this.getAttribute('data-bill-mode');
        for (var j = 0; j < billBtns.length; j++) billBtns[j].setAttribute('aria-pressed', billBtns[j] === this ? 'true' : 'false');
        updateTuition();
      });
    }
    for (var r = 0; r < reimbBtns.length; r++) {
      reimbBtns[r].addEventListener('click', function () {
        reimbPct = parseInt(this.getAttribute('data-reimb-pct'), 10);
        for (var j = 0; j < reimbBtns.length; j++) reimbBtns[j].setAttribute('aria-pressed', reimbBtns[j] === this ? 'true' : 'false');
        updateTuition();
      });
    }
    updateTuition();
  }

  var trackSelect = document.getElementById('vlTrackSelect');
  if (trackSelect && location.search) {
    try {
      var pre = new URLSearchParams(location.search).get('track');
      if (pre) {
        for (var o = 0; o < trackSelect.options.length; o++) {
          if (trackSelect.options[o].value === pre) {
            trackSelect.value = pre;
            break;
          }
        }
      }
    } catch (e) {}
  }

  var form = document.getElementById('vlEnrollForm');
  var status = document.getElementById('vlEnrollStatus');
  if (form && status) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('vlStudentName').value || '').trim();
      var email = (document.getElementById('vlStudentEmail').value || '').trim();
      var track = trackSelect ? trackSelect.options[trackSelect.selectedIndex].text : 'Applied Cohort';
      if (!name || email.indexOf('@') === -1) {
        status.hidden = false;
        status.textContent = 'Please provide your full name and a valid email address to reserve a cohort seat.';
        return;
      }
      var code = 'VL-' + (2400 + ((name.length * 131 + email.length * 41) % 7200));
      status.hidden = false;
      status.textContent =
        'Enrollment dossier ' + code + ' received for ' + name + ' (' + track + '). Your syllabus packet and orientation link have been queued.';
    });
  }
})();
