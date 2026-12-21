
// أي منتج جديد تنسخيه ياخذ رقمه بروحه
document.querySelectorAll('.product').forEach((p, i) => {
  [['.pick', 'p', '.pic'], ['.fav', 'w', '.heart'], ['.cart', 'a', '.add']].forEach(([box, k, lab]) => {
    p.querySelector(box).id = k + (i + 1);
    p.querySelector(lab).htmlFor = k + (i + 1);
  });
});
// Repeat the gallery for a continuous rightward loop.
(() => {
  const track = document.querySelector('.gallery .track');
  const originals = [...track.querySelectorAll('.odd')];
  originals.forEach((item, index) => {
    // كل قطعة تاخذ رقمها بروحها حتى لو تكرر الرقم في HTML
    [['.cart', 'g', '.buy'], ['.fav', 'h', '.like']].forEach(([box, k, lab]) => {
      item.querySelector(box).id = k + (index + 1);
      item.querySelector(lab).htmlFor = k + (index + 1);
    });
    item.dataset.galleryItem = index + 1;
    const copy = item.cloneNode(true);
    copy.querySelectorAll('input').forEach(input => input.remove());
    copy.querySelector(':scope > label').removeAttribute('for');
    track.append(copy);
  });
  const sync = () => {
    track.querySelectorAll('.odd').forEach(item => {
      const n = item.dataset.galleryItem;
      item.classList.toggle('is-cart', document.getElementById('g' + n).checked);
      item.classList.toggle('is-fav', document.getElementById('h' + n).checked);
    });
  };
  document.addEventListener('change', sync);
  sync();
})();
// Product-image clicks toggle the selection so its price and actions stay visible.
// Gallery controls remain hover-only; clicking gallery art does not pin them open.
document.querySelectorAll('.gallery .odd > label').forEach(label => {
  label.addEventListener('click', event => event.preventDefault());
});
// Drag the lamp along the track to browse the product images.
document.querySelectorAll('.group').forEach(group => {
  const row = group.querySelector('.row'), pager = group.querySelector('.pager');
  row.dir = 'ltr';
  pager.innerHTML = '<div class="lamp-slider"><span class="slider-line" aria-hidden="true"></span><span class="slider-lamp" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 2v9"/><path d="M7 27a13 13 0 0 1 26 0z"/><path d="M15 33h10"/><circle cx="20" cy="37" r="1.6" fill="currentColor"/></svg></span><input type="range" min="0" max="100" step="1" value="0" aria-label="Scroll product images"></div>';
  const slider = pager.querySelector('input'), track = pager.querySelector('.lamp-slider');
  let dragging = false;
  const limit = () => Math.max(0, row.scrollWidth - row.clientWidth);
  const paint = value => track.style.setProperty('--position', value);
  const update = () => {
    const max = limit();
    pager.hidden = max < 2;
    if (dragging) return;
    const value = max ? Math.max(0, Math.min(100, row.scrollLeft / max * 100)) : 0;
    slider.value = value;
    paint(value);
  };
  slider.addEventListener('pointerdown', () => {
    dragging = true; row.classList.add('is-dragging'); track.classList.add('is-active');
  });
  slider.addEventListener('input', () => {
    dragging = true; row.classList.add('is-dragging');
    paint(Number(slider.value));
    row.scrollLeft = limit() * Number(slider.value) / 100;
  });
  const finish = () => {
    if (!dragging) return;
    dragging = false; row.classList.remove('is-dragging'); track.classList.remove('is-active');
    const max = limit(), box = row.getBoundingClientRect();
    const k = box.width / row.offsetWidth || 1;   // معامل التصغير (zoom) حتى تبقى الحسابات صحيحة
    const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
    const points = [0, max];
    row.querySelectorAll('.product').forEach(p => points.push(Math.min(max, Math.max(0, (p.getBoundingClientRect().left - box.left) / k + row.scrollLeft - pad))));
    const nearest = points.reduce((a,b) => Math.abs(b-row.scrollLeft) < Math.abs(a-row.scrollLeft) ? b : a, 0);
    row.scrollTo({left:nearest, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    update();
  };
  slider.addEventListener('change', finish);
  slider.addEventListener('pointercancel', finish);
  window.addEventListener('pointerup', finish);
  slider.addEventListener('blur', finish);
  row.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(row);
  update();
});
const filters = document.querySelectorAll('.filters a');
const updateFilters = () => filters.forEach(a => {
  const selected = a.getAttribute('href') === (location.hash || '#shop');
  a.classList.toggle('selected', selected);
  if (selected) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
});
window.addEventListener('hashchange', updateFilters);
document.querySelectorAll('.filters a').forEach(link => link.addEventListener('click', () => {
  const target = link.getAttribute('href');
  const groups = target === '#shop' ? document.querySelectorAll('.shop .group') : document.querySelectorAll(target);
  groups.forEach(group => {
    const row = group.querySelector('.row');
    if (row) row.scrollTo({left: 0, behavior: 'instant'});
  });
}));
filters.forEach(a => a.addEventListener('click', () => {
  filters.forEach(b => { b.classList.toggle('selected', b === a); if (b === a) b.setAttribute('aria-current','location'); else b.removeAttribute('aria-current'); });
}));
updateFilters();
// السلة والمفضلة
function fill(type, box) {
  const list = document.querySelector(box);
  list.querySelectorAll('.line').forEach(l => l.remove());
  document.querySelectorAll('.' + type + ':checked').forEach(x => {
    const p = x.closest('.product');
    const i = x.id.slice(1) - 1;
    const odd = document.querySelectorAll('.odd')[i];
    const line = document.createElement('p');
    line.className = 'line';
    const img = document.createElement('img');
    img.src = (p || odd).querySelector('img').getAttribute('src');
    const text = p ? p.querySelector('.product-name').textContent + ' · ' + p.querySelector('.price').textContent
                   : 'Art light · ' + odd.querySelector('span').textContent;
    line.append(img, text);
    list.append(line);
  });
}
document.addEventListener('change', () => { fill('cart', '.cartbox'); fill('fav', '.favbox'); });

// Sign in / Create account
(() => {
  const q = s => document.querySelector(s);
  const form = q('#acct-form'), err = q('#acct-error');
  let mode = 'in';
  const setMode = m => {
    mode = m; const up = m === 'up';
    q('#acct-title').textContent = up ? 'Create an account' : 'Welcome back';
    q('#acct-name-wrap').hidden = !up;
    q('#acct-submit').textContent = up ? 'Create account' : 'Sign in';
    q('#acct-switch-text').textContent = up ? 'Already have an account?' : 'New here?';
    q('#acct-switch').textContent = up ? 'Sign in' : 'Create an account';
    q('#acct-pass').autocomplete = up ? 'new-password' : 'current-password';
    err.textContent = '';
  };
  const fail = (m, sel) => { err.textContent = m; q(sel).focus(); };
  q('#acct-switch').addEventListener('click', () => setMode(mode === 'in' ? 'up' : 'in'));
  form.addEventListener('input', () => err.textContent = '');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = q('#acct-name').value.trim(), phone = q('#acct-phone').value.trim(), pass = q('#acct-pass').value;
    if (mode === 'up' && !name) return fail('Please enter your full name.', '#acct-name');
    if (!/^\+?[0-9\s-]{8,15}$/.test(phone)) return fail('Please enter a valid phone number.', '#acct-phone');
    if (pass.length < 6) return fail('Password must be at least 6 characters.', '#acct-pass');
    document.body.classList.add('logged');
    form.reset(); q('#loginopen').checked = false; setMode('in');
  });
})();
document.querySelector('#acct-logout').addEventListener('click', () => {
  document.body.classList.remove('logged');
  document.querySelector('.acct').closest('.loginwrap').previousElementSibling.checked = false;
});
// اللمس (التليفون/التابلت): لمسة على الصورة تعمل نفس ما يعمله الماوس (hover) على اللابتوب
// - Shop: يظهر الاسم والوصف والسعر والقلب والسلة
// - Collection: يظهر الاسم والوصف
// - Sculptural Lighting: يظهر السعر والقلب والسلة
(() => {
  const touch = matchMedia('(hover: none)');
  const ITEM = '.product, .col-item, .odd';
  const PICTURE = '.product .pic, .col-item, .odd > label:not(.buy):not(.like)';
  const closeAll = () => document.querySelectorAll('.show').forEach(x => x.classList.remove('show'));
  document.addEventListener('click', e => {
    if (!touch.matches || e.target.matches('input')) return;
    const picture = e.target.closest(PICTURE);
    if (!picture) {
      if (!e.target.closest('.info, .odd > p')) closeAll();
      return;
    }
    e.preventDefault();
    const item = picture.closest(ITEM), open = !item.classList.contains('show');
    closeAll();
    if (open) item.classList.add('show');
  });
})();


// الضغط على الصورة أو الأزرار ما يثبتش العناصر: تظهر بس والماوس فوقها
document.querySelectorAll('.product .pic').forEach(pic => pic.addEventListener('click', e => e.preventDefault()));
document.addEventListener('mousedown', e => {
  if (e.target.closest('.product label, .odd label')) e.preventDefault();
});
