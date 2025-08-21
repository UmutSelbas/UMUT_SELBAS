(function () {
  'use strict';

  const INFO = {
    api: 'https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json',
    title: 'Beğenebileceğinizi Düşündüklerimiz',
    choose: '.hero.banner',
    warehouse: {
      products: 'us_products_v1',
      favorites: 'us_favorites_v1'
    },
    features: {
      badges: true,
      media: true
    }
  };

  const SHOWCASE = {
    products: [],
    favorites: [],

    async run() {
      if (window.location.pathname !== '/') { console.log('wrong page showcase could not b started'); return; }
      this.favorites = this.Readfavorites();
      await this.Readproducts();
      this.Addstyles();
      this.draw();
      this.connectCase();
    },

    Readfavorites() {
      try { return JSON.parse(localStorage.getItem(INFO.warehouse.favorites)) || []; } catch { return []; }
    },

    async Readproducts() {
      const cache = localStorage.getItem(INFO.warehouse.products);
      if (cache) { try { this.products = JSON.parse(cache); return; } catch {} }
      const r = await fetch(INFO.api);
      if (!r.ok) throw new Error('data didnt get');
      const data = await r.json();
      this.products = Array.isArray(data) ? data : [];
      localStorage.setItem(INFO.warehouse.products, JSON.stringify(this.products));
    },

    placementPoint() {
      const t = document.querySelector(INFO.choose);
      return t || document.body;
    },

    draw() {
      const aim = this.placementPoint();
      if (!aim) return;
      const old = document.querySelector('.us-inclusive');
      if (old) old.remove();

      const leftSvg = '<svg viewBox="0 0 24 24"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"></path></svg>';
      const rightSvg = '<svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"></path></svg>';

      const cards = this.products.map((u, i) => this.cardHTML(u, i)).join('');

      const html = `
        <section class="us-inclusive">
          <h2 class="us-title">${INFO.title}</h2>
          <div class="us-stem">
            <button class="us-direction us-left" aria-label="Back">${leftSvg}</button>
            <div class="us-line">${cards}</div>
            <button class="us-direction us-right" aria-label="Next">${rightSvg}</button>
          </div>
        </section>
      `;
      aim.insertAdjacentHTML('afterend', html);
    },

    badgeHTML(p, i) {
      const COK = 'https://www.e-bebek.com/assets/images/cok-satan@2x.png';
      const YLD = 'https://www.e-bebek.com/assets/images/yildiz-urun@2x.png';
      const dizi = [];
      if (p.best_seller || p?.flags?.best_seller) dizi.push(COK);
      if (p.star_product || p?.flags?.star_product) dizi.push(YLD);
      if (!dizi.length) {
        if (i % 4 === 0) dizi.push(COK, YLD);
        else { if (i % 2 === 0) dizi.push(COK); if (i % 3 === 0) dizi.push(YLD); }
      }
      const tekil = [...new Set(dizi)];
      if (!tekil.length) return '';
      return `<div class="us-badges">${tekil.map(s => `<img src="${s}" alt="">`).join('')}</div>`;
    },

    mediaTagHTML(p, i) {
      const ICON_VIDEO = 'https://www.e-bebek.com/assets/svg/play-badge.svg';
      const ICON_AR = 'https://www.e-bebek.com/assets/svg/ar-icon-white.svg';
      const rv = p.video ?? p.has_video ?? p?.flags?.video;
      const ra = p.ar ?? p.has_ar ?? p?.flags?.ar;
      const accept = v => v === true || (typeof v === 'string' && /^(true|1|yes)$/i.test(v));
      const gVideo = rv === undefined ? i % 2 === 0 : accept(rv);
      const gAR = ra === undefined ? i % 3 === 0 : accept(ra);
      if (!gVideo && !gAR) return '';
      return `
        <div class="us-media-chips">
          ${gVideo ? `<span class="us-tag"><img src="${ICON_VIDEO}" alt=""><span>VİDEO</span></span>` : ''}
          ${gAR ? `<span class="us-tag"><img src="${ICON_AR}" alt=""><span>AR</span></span>` : ''}
        </div>
      `;
    },

    cardHTML(p, i) {
      const fav = this.favorites.includes(String(p.id));
      const discount = Number(p.original_price) && Number(p.price) < Number(p.original_price);
      const f = (n) => (Number(n) || 0).toFixed(2).replace('.', ',');

      const starsSvg = '<svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path></svg>';
      const ratingHtml = `
        <div class="us-stars">${starsSvg.repeat(5)}</div>
        <span class="us-rating-count">(${p.rating_count || 0})</span>
      `;

      const badges = INFO.features.badges ? this.badgeHTML(p, i) : '';
      const media = INFO.features.media ? this.mediaTagHTML(p, i) : '';

      return `
        <div class="us-card" data-id="${p.id}">
          ${badges}
          <a class="us-connection" href="${p.url}" target="_blank" rel="noopener">
            <div class="us-media-box">
              <img class="us-media" src="${p.img}" alt="${p.name}">
              ${media}
            </div>
            <div class="us-info">
              <p class="us-name">${p.brand} - ${p.name}</p>
              <div class="us-point">${ratingHtml}</div>
              ${discount ? `
                <div class="us-old-line">
                  <span class="us-old">${f(p.original_price)} TL</span>
                  <span class="us-discount">%${Math.round(((p.original_price - p.price)/p.original_price)*100)}</span>
                </div>
                <div class="us-price us-new">${f(p.price)} TL</div>
              ` : `<div class="us-price">${f(p.price)} TL</div>`}
            </div>
          </a>
          <button class="us-add-to-cart">Sepete Ekle</button>
          <button class="us-favorites ${fav ? 'on' : ''}" aria-label="Favori">
            <svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z"></path></svg>
          </button>
        </div>
      `;
    },

    Addstyles() {
      if (document.getElementById('us-stil')) return;
      const css = `
.us-inclusive{
  --gap:16px;
  --gutter:clamp(48px,10vw,180px);
  --max:1168px;
  margin:40px auto;
  border-radius:28px;
  font-family:Poppins,Arial,sans-serif;
  background:#fff;
  overflow:visible;
  width:min(var(--max),calc(100% - 2*var(--gutter)));
}
@media (max-width:1311.98px){ .us-inclusive{ --max:984px; } }

.us-title{
  margin:0;
  font-size:26px;
  font-weight:400;
  color:#F28E00;
  text-align:left;
  background:#FFF7F0;
  padding:16px 24px;
  border-top-left-radius:28px;
  border-top-right-radius:28px;
}

.us-stem{
  position:relative;
  padding:16px 0 20px;
  overflow:visible;
}

.us-line{
  --sutun:3;
  display:grid;
  grid-auto-flow:column;
  gap:var(--gap);
  padding:10px 0;
  overflow-x:auto;
  scroll-behavior:smooth;
  scrollbar-width:none;
  grid-auto-columns:calc((100% - (var(--sutun) - 1)*var(--gap))/var(--sutun));
}
.us-line::-webkit-scrollbar{ display:none; }
@media (min-width:1312px){ .us-line{ --sutun:4; } }

.us-card{
  background:#fff;
  border-radius:16px;
  border:1px solid #E5E7EB;
  padding:12px;
  display:flex;
  flex-direction:column;
  position:relative;
  transition:box-shadow .3s,border-color .2s;
}
.us-card:hover{
  box-shadow:0 8px 25px rgba(0,0,0,.08);
  border-color:#F28E00;
}

.us-connection{
  text-decoration:none;
  color:#333;
  display:flex;
  flex-direction:column;
  flex:1 1 auto;
}

.us-media-box{
  aspect-ratio:1/1;
  margin-bottom:10px;
  position:relative;
}
@media (min-width:1024px){
  .us-media-box{ aspect-ratio:2/3; }
}
.us-media{
  width:100%;
  height:100%;
  object-fit:contain;
  display:block;
}

.us-badges{
  position:absolute;
  top:8px; left:8px;
  display:flex;
  flex-direction:column;
  gap:4px;
  z-index:3;
  pointer-events:none;
}
.us-badges img{
  width:44px; height:auto;
}
@media (max-width:576px){
  .us-badges img{ width:38px; }
}

.us-media-chips{
  position:absolute;
  left:8px; bottom:8px;
  display:flex;
  gap:8px;
  z-index:2;
  pointer-events:none;
}
.us-tag{
  display:inline-flex;
  align-items:center;
  gap:6px;
  padding:4px 10px;
  background:#6b7280;
  color:#fff;
  border-radius:999px;
  font-size:11px;
  font-weight:700;
  line-height:1;
}
.us-tag img{ width:14px; height:14px; display:block; }

.us-info{ display:flex; flex-direction:column; text-align:left; }

.us-name{
  font-size:12px;
  font-weight:400;
  color:#6b7280;
  line-height:1.35;
  max-height:2.7em;
  overflow:hidden;
  margin:0 0 6px 0;
}

.us-point{ display:flex; align-items:center; justify-content:flex-start; }
.us-stars{ display:flex; }
.us-stars svg{ width:16px; height:16px; fill:#FFC700; }
.us-rating-count{ font-size:12px; color:#888; margin-left:6px; }

.us-old-line{
  display:flex; align-items:center; gap:8px;
  justify-content:flex-start; margin-top:2px;
}
.us-old{ text-decoration:line-through; color:#9CA3AF; font-size:12px; }
.us-discount{
  display:inline-flex; align-items:center; gap:6px; padding:4px 8px;
  font-weight:700; font-size:11px; color:#166534; background:#DCFCE7;
  border-radius:999px; line-height:1;
}

.us-price{ font-size:15px; font-weight:500; color:#6b7280; margin-top:4px; }
.us-price.us-new{ color:#16A34A; font-size:17px; }

.us-add-to-cart{
  margin-top:auto;
  width:100%;
  padding:10px;
  border-radius:18px;
  background:#FFF7F0;
  border:1px solid #FBE8D6;
  color:#F28E00;
  font-size:13.5px;
  font-weight:600;
  cursor:pointer;
  transition:all .2s;
}
.us-add-to-cart:hover{ background:#F28E00; color:#fff; border-color:#F28E00; }

.us-favorites{
  position:absolute; top:10px; right:10px;
  background:#fff; border:1px solid #ddd; border-radius:50%;
  width:32px; height:32px;
  display:flex; align-items:center; justify-content:center;
  cursor:pointer; padding:0; z-index:4;
}
.us-favorites svg{ width:18px; height:18px; }
.us-favorites svg path{
  fill:transparent; stroke:#aaa; stroke-width:2px; transition:fill .2s, stroke .2s;
}
.us-favorites:hover svg path{ stroke:#F28E00; }
.us-favorites.on svg path{ fill:#F28E00; stroke:#F28E00; }

.us-direction{
  position:absolute; top:50%; transform:translateY(-50%);
  background:#FFE8D6; border-radius:50%;
  width:44px; height:44px;
  box-shadow:0 4px 10px rgba(0,0,0,0.08);
  border:1px solid #FBE8D6;
  cursor:pointer; display:none; align-items:center; justify-content:center;
  z-index:60;
}
.us-left{  left:calc(-44px - var(--gap)); }
.us-right{ right:calc(-44px - var(--gap)); }

.us-direction svg{ fill:#F28E00; width:24px; height:24px; }
.us-direction:hover,
.us-direction:focus-visible{ background:#fff; border-color:#F28E00; }
.us-direction:hover svg,
.us-direction:focus-visible svg{ fill:#F28E00; }

@media (min-width:1024px){
  .us-direction{ display:flex; }
  .us-line{ overflow:hidden; }
}
      `;
      const tag = document.createElement('style');
      tag.id = 'us-stil';
      tag.textContent = css;
      document.head.appendChild(tag);
    },

    connectCase() {
      const stem = document.querySelector('.us-stem');
      if (!stem) return;
      const line = stem.querySelector('.us-line');

      stem.addEventListener('click', e => {
        const fav = e.target.closest('.us-favorites');
        const left = e.target.closest('.us-left');
        const right = e.target.closest('.us-right');

        if (fav) {
          e.preventDefault();
          e.stopPropagation();
          const card = fav.closest('.us-card');
          const id = card?.dataset?.id;
          if (!id) return;
          const on = fav.classList.toggle('on');
          this.changeFavorites(id, on);
          return;
        }
        if (left) { line.scrollBy({ left: -line.clientWidth, behavior: 'smooth' }); return; }
        if (right) { line.scrollBy({ left: line.clientWidth, behavior: 'smooth' }); return; }
      });
    },

    changeFavorites(id, on) {
      const arr = this.favorites.slice();
      const ix = arr.indexOf(String(id));
      if (on && ix === -1) arr.push(String(id));
      if (!on && ix > -1) arr.splice(ix, 1);
      this.favorites = arr;
      localStorage.setItem(INFO.warehouse.favorites, JSON.stringify(arr));
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SHOWCASE.run());
  } else {
    SHOWCASE.run();
  }
})();
