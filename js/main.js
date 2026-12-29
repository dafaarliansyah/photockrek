document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');

  if (toggle && nav) {
      toggle.addEventListener('click', () => {
          const open = nav.classList.toggle('open');

          toggle.setAttribute('aria-expanded', String(open));
      });
  }

  document.querySelectorAll('.filter-chip').forEach(btn => {
      btn.addEventListener('click', () => {
          document.querySelectorAll('.filter-chip').forEach(b => {
              b.classList.remove('active');
          });

          btn.classList.add('active');

          const filter = btn.dataset.filter;

          document.querySelectorAll('.gallery-item').forEach(item => {
              item.hidden = filter !== 'all' && item.dataset.category !== filter;
          });
      });
  });

  const frame = new URLSearchParams(location.search).get('frame');
  const select = document.getElementById('frameChoice');

  if (
      frame &&
      select &&
      [...select.options].some(o => o.value === frame)
  ) {
      select.value = frame;
  }
});
