/* Contact form, phone bar and click tracking, shared by every page */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var page = form.dataset.page, section = document.getElementById('contact'), mbar = document.getElementById('mbar');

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
        if (window.gtag) gtag('event', 'generate_lead', { form: page });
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
