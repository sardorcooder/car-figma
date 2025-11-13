// app.js — Kompleks frontend: filter(), map(), dark mode, pagination, favorites

// -------------------- Data (sample, kengaytirish mumkin) --------------------
const CARS = [
  { id:1, title:"Toyota Corolla", type:"Sedan", price:12000, year:2019, fuel:"Petrol", transmission:"Automatic", mileage:45000, img:"https://picsum.photos/seed/car1/800/480" },
  { id:2, title:"Hyundai Tucson", type:"SUV", price:27000, year:2022, fuel:"Diesel", transmission:"Automatic", mileage:15000, img:"https://picsum.photos/seed/car2/800/480" },
  { id:3, title:"Chevrolet Spark", type:"Hatchback", price:9000, year:2016, fuel:"Petrol", transmission:"Manual", mileage:85000, img:"https://picsum.photos/seed/car3/800/480" },
  { id:4, title:"BMW X5", type:"SUV", price:45000, year:2020, fuel:"Diesel", transmission:"Automatic", mileage:38000, img:"https://picsum.photos/seed/car4/800/480" },
  { id:5, title:"Honda Civic", type:"Sedan", price:18000, year:2021, fuel:"Petrol", transmission:"Manual", mileage:25000, img:"https://picsum.photos/seed/car5/800/480" },
  { id:6, title:"Kia Rio", type:"Hatchback", price:10000, year:2018, fuel:"Petrol", transmission:"Manual", mileage:72000, img:"https://picsum.photos/seed/car6/800/480" },
  { id:7, title:"Tesla Model 3", type:"Sedan", price:52000, year:2023, fuel:"Electric", transmission:"Automatic", mileage:6000, img:"https://picsum.photos/seed/car7/800/480" },
  { id:8, title:"Mazda CX-5", type:"SUV", price:32000, year:2021, fuel:"Petrol", transmission:"Automatic", mileage:28000, img:"https://picsum.photos/seed/car8/800/480" },
  { id:9, title:"Audi A4", type:"Sedan", price:30000, year:2019, fuel:"Diesel", transmission:"Automatic", mileage:49000, img:"https://picsum.photos/seed/car9/800/480" },
  { id:10, title:"Renault Clio", type:"Hatchback", price:8500, year:2015, fuel:"Petrol", transmission:"Manual", mileage:98000, img:"https://picsum.photos/seed/car10/800/480" },
  // ... qo'shimcha elementlar qo'shish uchun (massivni kengaytiring)
];

// ------------- State & DOM refs -------------
const state = {
  data: CARS.slice(),
  page: 1,
  perPage: 6,
  view: 'grid', // 'grid' or 'list'
  sort: 'relevance',
  favorites: new Set(JSON.parse(localStorage.getItem('favorites')||'[]')),
  dark: (localStorage.getItem('theme') || 'light') === 'dark'
};

const refs = {
  typeFilters: document.getElementById('typeFilters'),
  fuelChips: document.getElementById('fuelChips'),
  transChips: document.getElementById('transChips'),
  searchInput: document.getElementById('searchInput'),
  minPrice: document.getElementById('minPrice'),
  maxPrice: document.getElementById('maxPrice'),
  minYear: document.getElementById('minYear'),
  maxYear: document.getElementById('maxYear'),
  applyFilters: document.getElementById('applyFilters'),
  clearFilters: document.getElementById('clearFilters'),
  cardsGrid: document.getElementById('cardsGrid'),
  resultsMeta: document.getElementById('resultsMeta'),
  sortSelect: document.getElementById('sortSelect'),
  gridView: document.getElementById('gridView'),
  listView: document.getElementById('listView'),
  pagination: document.getElementById('pagination'),
  themeToggle: document.getElementById('themeToggle'),
  openSidebar: document.getElementById('openSidebar'),
  detailModal: document.getElementById('detailModal'),
  modalClose: document.getElementById('modalClose'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalBody: document.getElementById('modalBody')
};

// ----------------- Init UI (populate dynamic filters) -----------------
function initFilters() {
  const types = Array.from(new Set(CARS.map(c=>c.type)));
  refs.typeFilters.innerHTML = types.map(t => `
    <label><input type="checkbox" value="${t}" checked /> ${t}</label>
  `).join('');

  const fuels = Array.from(new Set(CARS.map(c=>c.fuel)));
  refs.fuelChips.innerHTML = fuels.map(f => `<button class="chip active" data-fuel="${f}">${f}</button>`).join('');

  const trans = Array.from(new Set(CARS.map(c=>c.transmission)));
  refs.transChips.innerHTML = trans.map(t => `<button class="chip active" data-trans="${t}">${t}</button>`).join('');
}

// ----------------- Utility helpers -----------------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const numberWithCommas = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ----------------- Filter & Sort logic (filter uses filter(), mapping uses map()) -----------------
function getActiveFilters() {
  const types = Array.from(refs.typeFilters.querySelectorAll('input[type=checkbox]:checked')).map(i=>i.value);
  const fuels = Array.from(refs.fuelChips.querySelectorAll('.chip.active')).map(b=>b.dataset.fuel);
  const trans = Array.from(refs.transChips.querySelectorAll('.chip.active')).map(b=>b.dataset.trans);

  return {
    q: refs.searchInput.value.trim().toLowerCase(),
    types, fuels, trans,
    minPrice: Number(refs.minPrice.value) || 0,
    maxPrice: Number(refs.maxPrice.value) || Infinity,
    minYear: Number(refs.minYear.value) || 0,
    maxYear: Number(refs.maxYear.value) || Infinity
  };
}

function applyAllFiltersAndSort() {
  const f = getActiveFilters();

  // filter() pipeline
  let filtered = state.data.filter(car => {
    // type
    if (f.types.length && !f.types.includes(car.type)) return false;
    // fuel
    if (f.fuels.length && !f.fuels.includes(car.fuel)) return false;
    // trans
    if (f.trans.length && !f.trans.includes(car.transmission)) return false;
    // price
    if (car.price < f.minPrice || car.price > f.maxPrice) return false;
    // year
    if (car.year < f.minYear || car.year > f.maxYear) return false;
    // query text
    if (f.q) {
      const hay = `${car.title} ${car.type} ${car.fuel} ${car.transmission}`.toLowerCase();
      if (!hay.includes(f.q)) return false;
    }
    return true;
  });

  // sort (map used later for presentation)
  if (state.sort === 'price-asc') filtered.sort((a,b)=>a.price-b.price);
  if (state.sort === 'price-desc') filtered.sort((a,b)=>b.price-a.price);
  if (state.sort === 'year-asc') filtered.sort((a,b)=>a.year-b.year);
  if (state.sort === 'year-desc') filtered.sort((a,b)=>b.year-a.year);

  return filtered;
}

// ----------------- Render functions -----------------
function renderCards() {
  const filtered = applyAllFiltersAndSort();
  // update meta
  refs.resultsMeta.textContent = `${filtered.length} ta natija`;

  // pagination
  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / state.perPage));
  state.page = Math.min(state.page, pages);

  const start = (state.page - 1) * state.perPage;
  const pageSlice = filtered.slice(start, start + state.perPage);

  // map() for markup generation (explicit map usage)
  const markup = pageSlice.map(car => {
    const isFav = state.favorites.has(car.id);
    return `
      <article class="card" data-id="${car.id}" role="listitem">
        <div class="card-visual" style="background-image:url('${car.img}')"></div>
        <div class="card-body">
          <div class="card-row">
            <div>
              <div class="card-title">${car.title}</div>
              <div class="card-meta">${car.year} • ${numberWithCommas(car.mileage)} km</div>
            </div>
            <div class="price">$${numberWithCommas(car.price)}</div>
          </div>

          <div class="tags">
            <span class="tag">${car.type}</span>
            <span class="tag">${car.fuel}</span>
            <span class="tag">${car.transmission}</span>
          </div>

          <div class="card-actions">
            <button class="btn-sm details-btn" data-id="${car.id}">Batafsil</button>
            <div style="display:flex;gap:8px">
              <button class="btn-sm fav-btn" data-id="${car.id}" aria-pressed="${isFav}">${isFav? '♥' : '♡'}</button>
              <button class="btn-sm compare-btn" data-id="${car.id}">Taqqosla</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  refs.cardsGrid.innerHTML = markup;

  // pagination render
  renderPagination(pages);

  // attach event listeners to new buttons
  $$('.details-btn').forEach(btn => btn.addEventListener('click', e => openDetailModal(Number(e.currentTarget.dataset.id))));
  $$('.fav-btn').forEach(btn => btn.addEventListener('click', e => toggleFavorite(Number(e.currentTarget.dataset.id))));
  $$('.card').forEach(card => card.addEventListener('click', (e) => {
    // if clicked on card but not on action buttons -> open modal
    if (e.target.closest('.details-btn') || e.target.closest('.fav-btn')) return;
    const id = Number(card.dataset.id);
    openDetailModal(id);
  }));
}

function renderPagination(pages) {
  if (!refs.pagination) return;
  const current = state.page;
  const pageBtns = Array.from({length:pages}, (_,i)=>i+1).map(p => `<button class="page-btn ${p===current? 'active':''}" data-page="${p}">${p}</button>`).join(' ');
  refs.pagination.innerHTML = pageBtns;
  $$('.page-btn').forEach(btn => btn.addEventListener('click', e => {
    state.page = Number(e.currentTarget.dataset.page);
    renderCards();
    window.scrollTo({top:0,behavior:'smooth'});
  }));
}

// ----------------- Modal (detail) -----------------
function openDetailModal(id) {
  const car = CARS.find(c=>c.id===id);
  if(!car) return;
  refs.modalBody.innerHTML = `
    <div class="modal-gallery" style="background-image:url('${car.img}')"></div>
    <div class="modal-info">
      <h3 id="modalTitle">${car.title}</h3>
      <div class="specs">
        <div><strong>Price:</strong><div>$${numberWithCommas(car.price)}</div></div>
        <div><strong>Year:</strong><div>${car.year}</div></div>
        <div><strong>Mileage:</strong><div>${numberWithCommas(car.mileage)} km</div></div>
        <div><strong>Fuel:</strong><div>${car.fuel}</div></div>
      </div>

      <p style="color:var(--muted);margin-top:10px">Lorem ipsum — demo tavsif. Bu yerga batafsil xususiyatlar, sotuvchi ma'lumotlari va kontaktlar qo'yiladi.</p>

      <div class="modal-actions">
        <button class="btn primary" id="modalFav">${state.favorites.has(id)? 'Sevimlidan olib tashlash':'Sevimlarga qo‘shish'}</button>
        <button class="btn" id="modalCloseBtn2">Yopish</button>
      </div>
    </div>
  `;
  refs.detailModal.classList.add('show');
  refs.detailModal.setAttribute('aria-hidden', 'false');

  // handlers
  $('#modalCloseBtn2').addEventListener('click', closeModal);
  $('#modalFav').addEventListener('click', () => {
    toggleFavorite(id);
    $('#modalFav').textContent = state.favorites.has(id)? 'Sevimlidan olib tashlash':'Sevimlarga qo‘shish';
  });
}

function closeModal() {
  refs.detailModal.classList.remove('show');
  refs.detailModal.setAttribute('aria-hidden', 'true');
  refs.modalBody.innerHTML = '';
}

// ----------------- Favorites -----------------
function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id); else state.favorites.add(id);
  localStorage.setItem('favorites', JSON.stringify(Array.from(state.favorites)));
  renderCards();
}

// ----------------- Theme -----------------
function applyTheme() {
  if (state.dark) document.body.classList.add('dark'); else document.body.classList.remove('dark');
  localStorage.setItem('theme', state.dark? 'dark':'light');
  refs.themeToggle.textContent = state.dark ? '☀️' : '🌙';
}

// ----------------- Events & interactions -----------------
function wireUI() {
  refs.applyFilters.addEventListener('click', () => { state.page=1; renderCards(); });
  refs.clearFilters.addEventListener('click', () => {
    // reset
    $$('.checkboxes input[type=checkbox]').forEach(i=>i.checked=true);
    $$('.chip').forEach(c=>c.classList.add('active'));
    refs.minPrice.value = ''; refs.maxPrice.value = '';
    refs.minYear.value = ''; refs.maxYear.value = '';
    refs.searchInput.value = '';
    state.page = 1; renderCards();
  });

  // chip toggles
  document.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip) { chip.classList.toggle('active'); state.page=1; renderCards(); }
  });

  // search debounce
  let t = null;
  refs.searchInput.addEventListener('input', ()=>{ clearTimeout(t); t=setTimeout(()=>{ state.page=1; renderCards(); },300); });

  // sort
  refs.sortSelect.addEventListener('change', (e)=>{ state.sort = e.target.value; renderCards(); });

  // grid/list view toggles (if present)
  if (refs.gridView) refs.gridView.addEventListener('click', ()=>{ state.view='grid'; refs.gridView.classList.add('active'); if(refs.listView) refs.listView.classList.remove('active'); refs.cardsGrid.classList.remove('list'); });
  if (refs.listView) refs.listView.addEventListener('click', ()=>{ state.view='list'; refs.listView.classList.add('active'); refs.gridView.classList.remove('active'); refs.cardsGrid.classList.add('list'); });

  // theme
  refs.themeToggle.addEventListener('click', ()=>{ state.dark = !state.dark; applyTheme(); });

  // sidebar open (mobile)
  if (refs.openSidebar) refs.openSidebar.addEventListener('click', ()=>{ document.querySelector('.sidebar').classList.toggle('open'); });

  // modal close
  refs.modalCloseBtn.addEventListener('click', closeModal);
  refs.modalClose.addEventListener('click', closeModal);

  // keyboard escape to close modal
  document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closeModal(); });
}

// ----------------- Init app -----------------
function init() {
  initFilters();
  wireUI();
  applyTheme();
  renderCards();
}

// run
init();
