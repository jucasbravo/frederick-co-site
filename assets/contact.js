/* Contact form, phone bar and click tracking, shared by every page */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var page = form.dataset.page, section = document.getElementById('contact'), mbar = document.getElementById('mbar');

  /* Websites page: the form fits a project or a site audit. Links with data-topic pick one on the way down. */
  var topics = [].slice.call(form.querySelectorAll('input[name="topic"]'));
  function fitTopic() {
    var on = topics.filter(function (r) { return r.checked; })[0], kind = on.dataset.topic;
    form.elements._subject.value = on.dataset.subject;
    form.elements.website.required = kind === 'audit';
    form.querySelector('button[type="submit"]').textContent = on.dataset.send;
    form.querySelector('.contact__ok').textContent = on.dataset.ok;
    form.querySelectorAll('label[data-audit]').forEach(function (l) { l.textContent = l.dataset[kind]; });
  }
  if (topics.length) {
    topics.forEach(function (r) { r.addEventListener('change', fitTopic); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-topic]');
      if (!a) return;
      topics.forEach(function (r) { r.checked = r.dataset.topic === a.dataset.topic; });
      fitTopic();
    });
    fitTopic();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = form.querySelector('button[type="submit"]'), label = btn.textContent;
    form.classList.remove('is-error');
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw 0;
        form.classList.add('is-sent');
        form.querySelector('.contact__ok').focus({ preventScroll: true });
        /* on phones the form is much taller than the thank-you, so bring that back into view */
        if (form.getBoundingClientRect().top < 76) window.scrollTo(0, window.scrollY + form.getBoundingClientRect().top - 120);
        if (window.gtag) gtag('event', 'generate_lead', topics.length ? { form: page, topic: form.elements.topic.value } : { form: page });
      })
      .catch(function () { form.classList.add('is-error'); })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  /* The bar shows after the first screen and leaves once the contact section arrives */
  if (mbar) {
    var bar = function () {
      var past = window.scrollY > window.innerHeight * 0.6;
      mbar.classList.toggle('is-on', past && section.getBoundingClientRect().top > window.innerHeight * 0.7);
    };
    window.addEventListener('scroll', bar, { passive: true });
    window.addEventListener('resize', bar);
    bar();
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track], a[href="#contact"]');
    if (a && window.gtag) gtag('event', 'cta_click', { cta: a.dataset.track || 'start', page: page });
  });
})();
