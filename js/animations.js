/* Scroll reveal ringan — tanpa library */
(function () {
    'use strict';

    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var targets = document.querySelectorAll(
        '.section-heading, .center-heading, .frame-card, .step-card, ' +
        '.cta, .about-illustration, .about-copy, .quote-band, ' +
        '.gallery-item, .filter-row'
    );

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) {
        // jeda berurutan antar kartu dalam satu baris (maks 4)
        var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        var i = Math.max(0, siblings.indexOf(el)) % 4;
        el.style.setProperty('--d', (i * 0.08) + 's');
        el.classList.add('reveal');
        observer.observe(el);
    });
})();
