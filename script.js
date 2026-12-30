// Mobile navigation toggle
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  function closeNav() {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeNav();
  });
})();

// Hero slider (home page)
(function () {
  var slider = document.querySelector('.hero-slider');
  if (!slider) return;

  var slides = Array.prototype.slice.call(slider.querySelectorAll('.slide'));
  var dotsWrap = slider.querySelector('.slider-dots');
  var prevBtn = slider.querySelector('.slider-btn.prev');
  var nextBtn = slider.querySelector('.slider-btn.next');
  if (slides.length < 2) return;

  var activeIndex = slides.findIndex(function (slide) {
    return slide.classList.contains('active');
  });
  var current = activeIndex >= 0 ? activeIndex : 0;
  var timer = null;
  var DURATION = 6000;
  var dots = [];

  if (dotsWrap) {
    dots = slides.map(function (_, i) {
      var button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      button.addEventListener('click', function () { show(i); restart(); });
      dotsWrap.appendChild(button);
      return button;
    });
  }

  function show(index) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function next() { show(current + 1); }
  function prev() { show(current - 1); }

  function restart() {
    if (timer) window.clearInterval(timer);
    timer = window.setInterval(next, DURATION);
  }

  if (dots[current]) dots[current].classList.add('active');
  if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });
  if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });
  restart();
})();

// Enquiry forms: submit securely through FormSubmit and report the actual result.
(function () {
  var forms = document.querySelectorAll('form[data-formsubmit]');
  forms.forEach(function (form) {
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var status = form.querySelector('[role="status"]');
      var button = form.querySelector('button[type="submit"]');
      var originalText = button ? button.textContent : '';
      var honeyField = form.querySelector('[name="_honey"]');
      if (honeyField && honeyField.value) return;
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      if (status) status.textContent = 'Sending your enquiry securely…';
      try {
        var payload = {};
        new FormData(form).forEach(function (value, key) { payload[key] = value; });
        var recipient = 'info@nexusville.co.za';
        if (form.id === 'contact-enquiry') {
          var topicField = form.querySelector('[name="topic"]');
          var topic = topicField ? topicField.value.toLowerCase() : '';
          if (topic.indexOf('career') !== -1) recipient = 'careers@nexusville.co.za';
          else if (topic.indexOf('support') !== -1) recipient = 'support@nexusville.co.za';
          else if (topic.indexOf('sales') !== -1 || topic.indexOf('business solutions') !== -1) recipient = 'sales@nexusville.co.za';
          else if (topic.indexOf('nyadf') !== -1) recipient = 'nyadf@nexusville.co.za';
        }
        var response = await fetch('https://formsubmit.co/ajax/' + recipient, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        });
        var result = await response.json();
        if (!response.ok || result.success === false || result.success === 'false') throw new Error(result.message || 'Submission failed');
        if (status) status.textContent = 'Thank you. Your enquiry has been accepted by the form service for delivery to Nexusville. We will respond using the contact details you provided.';
        form.reset();
      } catch (error) {
        if (status) status.textContent = 'We could not submit your enquiry. Please try again or email ' + recipient + ' directly.';
      } finally {
        if (button) { button.disabled = false; button.textContent = originalText; }
      }
    });
  });
})();

// Footer year stays current automatically
(function () {
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
                      

/* iKhaya Golden Mic: require guardian details only for applicants under 18 */
(function () {
  var form = document.getElementById('ikhaya-application');
  if (!form) return;
  var age = form.querySelector('[name="Age group"]');
  var guardian = form.querySelector('#guardian');
  var confirmation = form.querySelector('#guardian-confirmation');
  if (!age || !guardian || !confirmation) return;
  function syncGuardianRequirements() {
    var isMinor = age.value === 'Under 18';
    guardian.required = isMinor;
    confirmation.required = isMinor;
    guardian.setAttribute('aria-required', isMinor ? 'true' : 'false');
    confirmation.setAttribute('aria-required', isMinor ? 'true' : 'false');
  }
  age.addEventListener('change', syncGuardianRequirements);
  syncGuardianRequirements();
})();


/* Consistent desktop dropdowns; restore the existing flat mobile menu unchanged. */
(function () {
  var navs = Array.prototype.slice.call(document.querySelectorAll('header nav[aria-label="Main navigation"], .site-nav'));
  if (!navs.length) return;
  var desktop = window.matchMedia('(min-width: 901px)');
  /* Three consistent navigation groups on every page, matching the iKhaya reference. */
  var groups = [
    {label:'Explore', test:/^(home|about|company profile|leadership|divisions|four pillars)$/i},
    {label:'Our Work', test:/^(ict company|ict solutions|ncee ecosystem|ncee investment.*|green village|ikhaya golden mic|partnerships|development opportunities|partner with nexusville)$/i},
    {label:'Services', test:/^(business solutions|compliance.*|contact|my work)$/i}
  ];
  function closeMenus(nav) {
    nav.querySelectorAll('.nav-dropdown.is-open').forEach(function (item) {
      item.classList.remove('is-open');
      var button=item.querySelector('.nav-dropdown-toggle');
      if(button) button.setAttribute('aria-expanded','false');
    });
  }
  function ungroup(nav) {
    var links=[];
    nav.querySelectorAll('.nav-dropdown-menu a').forEach(function(a){links.push(a);});
    nav.querySelectorAll(':scope > a').forEach(function(a){links.push(a);});
    nav.querySelectorAll('.nav-dropdown').forEach(function(w){w.remove();});
    links.forEach(function(a){nav.appendChild(a);});
  }
  function group(nav) {
    if(nav.dataset.nxGrouped==='true') return;
    var links=Array.prototype.slice.call(nav.querySelectorAll(':scope > a'));
    if(!links.length) return;
    var buckets=groups.map(function(g){return {group:g,links:[]};});
    links.forEach(function(link){
      var label=(link.textContent||'').replace(/\s+/g,' ').trim();
      var bucket=buckets.find(function(b){return b.group.test.test(label);});
      if(bucket) bucket.links.push(link);
      else buckets[0].links.push(link);
    });
    buckets.filter(function(b){return b.links.length;}).forEach(function(bucket,index){
      var wrap=document.createElement('div');
      wrap.className='nav-dropdown';
      var button=document.createElement('button');
      button.type='button'; button.className='nav-dropdown-toggle';
      button.textContent=bucket.group.label;
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-haspopup','true');
      var menu=document.createElement('div'); menu.className='nav-dropdown-menu';
      menu.id='nx-nav-menu-'+Math.random().toString(36).slice(2,9);
      button.setAttribute('aria-controls',menu.id);
      bucket.links.forEach(function(link){menu.appendChild(link);});
      button.addEventListener('click',function(){
        var opening=!wrap.classList.contains('is-open');
        closeMenus(nav);
        wrap.classList.toggle('is-open',opening);
        button.setAttribute('aria-expanded',opening?'true':'false');
      });
      wrap.appendChild(button);wrap.appendChild(menu);nav.appendChild(wrap);
    });
    nav.dataset.nxGrouped='true';
    nav.addEventListener('keydown',function(event){
      if(event.key==='Escape'){closeMenus(nav);var active=nav.querySelector('.nav-dropdown-toggle');if(active)active.focus();}
    });
    document.addEventListener('click',function(event){if(!nav.contains(event.target))closeMenus(nav);});
  }
  function sync(){
    navs.forEach(function(nav){
      if(desktop.matches) group(nav);
      else if(nav.dataset.nxGrouped==='true'){ungroup(nav);delete nav.dataset.nxGrouped;}
    });
  }
  sync();
  if(desktop.addEventListener) desktop.addEventListener('change',sync);
  else desktop.addListener(sync);

  var menuButton=document.getElementById('menu-toggle');
  var homeNav=document.getElementById('site-nav');
  if(menuButton&&homeNav){
    menuButton.addEventListener('click',function(){
      var open=homeNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded',open?'true':'false');
    });
  }
})();
