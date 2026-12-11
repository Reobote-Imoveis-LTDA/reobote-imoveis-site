const WA_NUMBER = '5511949516889';
const waLink = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

const bindWa = root => root.querySelectorAll('[data-wa]').forEach(el => {
  el.href = waLink(el.dataset.wa);
  el.target = '_blank';
  el.rel = 'noopener';
});

// Os dados dos imóveis (IMOVEIS, ALUGUEIS) ficam em imoveis.js, carregado antes deste arquivo.
const todosImoveis = [...IMOVEIS, ...ALUGUEIS];
const CATEGORIAS = [['todos', 'Todos'], ['Casa', 'Casas'], ['Apartamento', 'Apartamentos']];
const LIMITE = 8;
// Código de referência (ref): REO-0001, REO-0002... Nunca reutilizar o número de um imóvel removido.
const titulo = p => `${p.tipo}, ${p.local}`;

const stat = (icon, val, label) =>
  `<li><svg><use href="#i-${icon}"/></svg><b>${val}</b><small>${label}</small></li>`;
const stats = p => p.stats.map(s => stat(...s)).join('');
const interesse = p => p.alug
  ? `Olá! Tenho interesse em alugar: ${titulo(p)}, ${p.cidade} (${p.preco}). Cód. ${p.ref}`
  : `Olá! Tenho interesse em visitar: ${titulo(p)}, ${p.cidade} (${p.preco}). Cód. ${p.ref}`;

const card = p => `
  <article class="prop has-more" data-id="${p.id}" data-i="${(p.alug ? ALUGUEIS : IMOVEIS).indexOf(p)}" data-cat="${p.cat}" data-q="${[p.tipo, p.local, p.cidade, p.end || '', p.ref].join(' ')}">
    <div class="ph"><img src="img/${p.fotos[0]}.jpg" alt="${titulo(p)}" loading="lazy"><i class="tag">${p.alug ? 'Aluguel' : 'Venda'}</i><button type="button" class="more">Ver detalhes</button></div>
    <div class="prop-body">
      <div class="prop-top"><h3>${p.tipo},<br>${p.local}</h3><small class="ref">Cód. ${p.ref}</small></div>
      <b class="price">${p.preco}</b>
      <ul class="stats">${stats(p)}</ul>
      <a class="btn-line" data-wa="${interesse(p)}">Quero visitar</a>
    </div>
  </article>`;

// Grupos por cidade (só aparecem cidades que têm imóvel) + filtro por categoria
const cidades = [...new Set(IMOVEIS.map(p => p.cidade))];
document.getElementById('grupos').innerHTML = cidades.map(c => `
  <div class="group" data-cidade="${c}">
    <p class="eyebrow">Oportunidade imóveis</p>
    <h2>Imóveis em ${c}</h2>
    ${[0, 1].map(k => `<div class="rowc" data-row="${k}"><div class="props">${k ? '' : IMOVEIS.filter(p => p.cidade === c).map(card).join('')}</div><div class="dots" aria-hidden="true"></div></div>`).join('')}
  </div>`).join('');
document.getElementById('alugar').innerHTML = `
  <div class="group alug" data-cidade="Guarulhos">
    <p class="eyebrow">Locação</p>
    <h2>Imóveis para alugar</h2>
    ${[0, 1].map(k => `<div class="rowc" data-row="${k}"><div class="props">${k ? '' : ALUGUEIS.map(card).join('')}</div><div class="dots" aria-hidden="true"></div></div>`).join('')}
  </div>`;
document.getElementById('filtros').innerHTML = CATEGORIAS.map(([k, t], i) =>
  `<button type="button" class="chip${i ? '' : ' on'}" data-cat="${k}">${t} <small>${k === 'todos' ? IMOVEIS.length : IMOVEIS.filter(p => p.cat === k).length}</small></button>`).join('');
document.getElementById('mais').innerHTML = `<a class="btn-line" role="button" tabindex="0">Ver todos os imóveis (${IMOVEIS.length})</a>`;

bindWa(document);

// Botões "flow": injeta setas e círculo (visual no CSS .fb)
const ARROW = '<svg class="a %c" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const flowify = root => root.querySelectorAll('.btn, .btn-line, .top-cta').forEach(el => {
  if (el.classList.contains('fb')) return;
  el.classList.add('fb');
  el.innerHTML = ARROW.replace('%c', 'a2') + `<span class="t">${el.textContent.trim()}</span><i class="c"></i>` + ARROW.replace('%c', 'a1');
});
flowify(document);

// Pop-up de detalhes do imóvel
const modal = document.getElementById('modal');
const mBody = modal.querySelector('.m-body');
// Galeria: carrossel com arraste, setas, contador e miniaturas que expandem a ativa
const initGallery = (photo, strip) => {
  const track = photo.querySelector('.m-track');
  const prev = photo.querySelector('.prev'), next = photo.querySelector('.next');
  const count = photo.querySelector('.m-count');
  const thumbs = [...strip.children];
  const total = thumbs.length;
  let idx = 0, startX = 0, dx = 0, startT = 0, drag = false;

  const go = i => {
    idx = Math.max(0, Math.min(total - 1, i));
    track.style.transition = 'transform .35s cubic-bezier(.22,.8,.3,1)';
    track.style.transform = `translateX(${-idx * 100}%)`;
    prev.disabled = idx === 0;
    next.disabled = idx === total - 1;
    count.textContent = `${idx + 1} / ${total}`;
    thumbs.forEach((t, k) => t.classList.toggle('on', k === idx));
    requestAnimationFrame(() => {
      const t = thumbs[idx];
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    });
  };
  prev.addEventListener('click', () => go(idx - 1));
  next.addEventListener('click', () => go(idx + 1));
  thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));

  photo.addEventListener('pointerdown', e => {
    if (e.target.closest('.m-nav')) return;
    drag = true; startX = e.clientX; startT = e.timeStamp; dx = 0;
    track.style.transition = 'none';
    photo.setPointerCapture(e.pointerId);
  });
  photo.addEventListener('pointermove', e => {
    if (!drag) return;
    dx = e.clientX - startX;
    track.style.transform = `translateX(calc(${-idx * 100}% + ${dx}px))`;
  });
  const end = e => {
    if (!drag) return;
    drag = false;
    const w = photo.clientWidth || 1;
    const v = dx / Math.max(e.timeStamp - startT, 1);
    go(Math.abs(dx) > w * .3 || Math.abs(v) > .5 ? idx + (dx < 0 ? 1 : -1) : idx);
  };
  photo.addEventListener('pointerup', end);
  photo.addEventListener('pointercancel', end);
  go(0);
};

const galleryHTML = (p, extra = '') => `
      <div class="m-photo">
        <div class="m-track">${p.fotos.map((f, i) => `<img src="img/${f}.jpg" alt="${titulo(p)} – foto ${i + 1}" draggable="false"${i ? ' loading="lazy"' : ''}>`).join('')}</div>
        <button type="button" class="m-nav prev" aria-label="Foto anterior"><svg viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg></button>
        <button type="button" class="m-nav next" aria-label="Próxima foto"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
        <span class="m-count"></span>${extra}
      </div>
      <div class="m-thumbs">${p.fotos.map((f, i) => `<button type="button" aria-label="Foto ${i + 1}"><img src="img/${f}.jpg" alt="" draggable="false" loading="lazy"></button>`).join('')}</div>`;

const openModal = p => {
  mBody.innerHTML = `
    <div class="m-gal">
      ${galleryHTML(p)}
      <div class="m-price">
        <b class="price">${p.preco}</b>
        ${(p.cond || []).map(c => `<span>${c}</span>`).join('')}
      </div>
    </div>
    <div class="m-info">
      <p class="eyebrow">${p.alug ? 'Aluguel' : 'Venda'} · ${p.cidade} – SP</p>
      <h3>${titulo(p)}</h3>
      <small class="ref">Cód. ${p.ref}</small>
      ${p.end ? `<p class="m-end"><svg><use href="#i-pin"/></svg>${p.end}</p>` : ''}
      <ul class="stats">${stats(p)}</ul>
      <p class="m-desc">${p.desc}</p>
      <ul class="m-dif">${p.dif.map(([i, t]) => `<li><svg><use href="#i-${i}"/></svg>${t}</li>`).join('')}</ul>
      <a class="btn" data-wa="${interesse(p)}">Quero visitar</a>
    </div>`;
  initGallery(mBody.querySelector('.m-photo'), mBody.querySelector('.m-thumbs'));
  bindWa(mBody);
  flowify(mBody);
  modal.showModal();
  modal.scrollTop = 0;
  document.body.classList.add('lock');
};
document.querySelectorAll('.prop.has-more').forEach(c => {
  const p = todosImoveis.find(x => x.id === c.dataset.id);
  c.querySelectorAll('.ph, h3').forEach(el => el.addEventListener('click', () => openModal(p)));
});
modal.querySelector('.m-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
modal.addEventListener('close', () => document.body.classList.remove('lock'));

// Busca por bairro/cidade/nome + filtro por categoria + "ver todos"
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const filtro = { q: '', cat: 'todos', todos: false };
const maisBox = document.getElementById('mais');
// Celular: duas linhas de carrossel independentes (cards alternados); cada uma tem suas bolinhas
const mobile = matchMedia('(max-width: 699px)');
const distribuir = () => document.querySelectorAll('.group').forEach(g => {
  const linhas = [...g.querySelectorAll('.rowc')];
  const cards = [...g.querySelectorAll('.prop')].sort((a, b) => a.dataset.i - b.dataset.i);
  cards.forEach((c, k) => linhas[mobile.matches ? k % 2 : 0].querySelector('.props').append(c));
  linhas[1].hidden = !mobile.matches;
});
const colunaAtiva = props => {
  const cards = [...props.children].filter(c => !c.hidden);
  if (cards.length < 2) return 0;
  if (props.scrollLeft >= props.scrollWidth - props.clientWidth - 4) return cards.length - 1;
  return Math.min(cards.length - 1, Math.round(props.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft)));
};
const pintarDots = row => {
  const ativa = colunaAtiva(row.querySelector('.props'));
  [...row.querySelector('.dots').children].forEach((d, i) => d.classList.toggle('on', i === ativa));
};
const montarDots = row => {
  const props = row.querySelector('.props');
  const n = [...props.children].filter(c => !c.hidden).length;
  row.querySelector('.dots').innerHTML = n > 1 ? '<i></i>'.repeat(n) : '';
  props.scrollLeft = 0;
  pintarDots(row);
};
document.querySelectorAll('.rowc').forEach(r => r.querySelector('.props').addEventListener('scroll', () => pintarDots(r), { passive: true }));
const aplicarFiltro = () => {
  const limitar = !filtro.q && filtro.cat === 'todos' && !filtro.todos;
  let total = 0, ocultos = 0;
  document.querySelectorAll('.group:not(.alug)').forEach(g => {
    let vis = 0;
    [...g.querySelectorAll('.prop')].sort((a, b) => a.dataset.i - b.dataset.i).forEach(c => {
      const ok = (!filtro.q || norm(c.dataset.q).includes(filtro.q)) && (filtro.cat === 'todos' || c.dataset.cat === filtro.cat);
      const show = ok && !(limitar && vis >= LIMITE);
      if (ok && !show) ocultos++;
      c.hidden = !show;
      vis += show;
    });
    g.hidden = !vis;
    total += vis;
  });
  document.querySelector('.empty').hidden = total > 0;
  maisBox.hidden = !ocultos;
  document.querySelectorAll('.rowc').forEach(montarDots);
};
document.getElementById('busca').addEventListener('submit', e => {
  e.preventDefault();
  filtro.q = norm(new FormData(e.target).get('q').trim());
  aplicarFiltro();
  // fecha o teclado e rola por JS: o scrollIntoView suave é interrompido no celular pelo teclado e pelo palco fixo da transição
  document.activeElement?.blur();
  const sec = document.getElementById('imoveis');
  const alvo = () => sec.getBoundingClientRect().top + scrollY - 70;
  // o teclado fechando muda a altura da tela e, com ela, a altura da transição do topo: depois de chegar, reconfere a posição
  const corrigir = () => {
    let n = 0;
    const iv = setInterval(() => {
      if (Math.abs(sec.getBoundingClientRect().top - 70) > 3) scrollTo({ top: alvo(), behavior: 'instant' });
      if (++n >= 16) clearInterval(iv);
    }, 150);
  };
  setTimeout(() => {
    const a = alvo(), de = scrollY, dur = Math.min(900, 300 + Math.abs(a - de) * .25), t0 = performance.now();
    const passo = t => {
      const p = Math.min(1, (t - t0) / dur);
      scrollTo({ top: de + (a - de) * (1 - (1 - p) ** 3), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    setTimeout(corrigir, dur + 50);
  }, 450);
});
document.getElementById('filtros').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  filtro.cat = b.dataset.cat;
  document.querySelectorAll('#filtros .chip').forEach(x => x.classList.toggle('on', x === b));
  aplicarFiltro();
});
maisBox.firstElementChild.addEventListener('click', () => { filtro.todos = true; aplicarFiltro(); });
distribuir();
aplicarFiltro();
mobile.addEventListener('change', () => { distribuir(); aplicarFiltro(); });

// Imóvel em destaque: mesma galeria e mesmos detalhes do pop-up
const feat = IMOVEIS.find(p => p.id === 'casa-alto-padrao');
const featInfo = document.querySelector('.feature-info');
featInfo.innerHTML = `
  <p class="eyebrow">Imóvel em destaque</p>
  <h3>${titulo(feat)}</h3>
  <small class="ref">Cód. ${feat.ref}</small>
  <b class="price">${feat.preco}</b>
  <ul class="stats">${stats(feat)}</ul>
  <p class="f-desc">${feat.desc}</p>
  <ul class="m-dif">${feat.dif.map(([i, t]) => `<li><svg><use href="#i-${i}"/></svg>${t}</li>`).join('')}</ul>
  <a class="btn-line" data-wa="${interesse(feat)}">Quero visitar</a>`;
bindWa(featInfo);
flowify(featInfo);
const featMedia = document.querySelector('.feature-media');
featMedia.innerHTML = galleryHTML(feat, `<span class="loc">${feat.cidade} – SP</span><i class="tag">Venda</i>`);
initGallery(featMedia.querySelector('.m-photo'), featMedia.querySelector('.m-thumbs'));

// Menu translúcido -> sólido ao rolar
const header = document.getElementById('topo');
const onScroll = () => header.classList.toggle('solid', scrollY > 4);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Menu mobile
const burger = header.querySelector('.burger');
const setMenu = open => {
  header.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
};
burger.addEventListener('click', () => setMenu(!header.classList.contains('open')));
header.querySelectorAll('.top-panel a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Formulário de venda
const form = document.getElementById('form-vender');
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  const err = form.querySelector('.err');
  const ok = ['nome', 'tipo', 'local'].every(k => (f[k] || '').trim());
  err.hidden = ok;
  if (!ok) return;
  const msg = [
    'Olá! Quero vender meu imóvel.',
    `Nome: ${f.nome}`,
    `Tipo: ${f.tipo}`,
    `Local: ${f.local}`,
    f.valor && `Valor pretendido: ${f.valor}`,
    f.obs && `Detalhes: ${f.obs}`
  ].filter(Boolean).join('\n');
  window.open(waLink(msg), '_blank', 'noopener');
});

// Transição hero -> segunda seção: zoom descendo a câmera + segunda seção subindo em paralaxe
const journey = document.getElementById('journey');
const heroBg = journey.querySelector('.hero-bg');
const heroEl = document.getElementById('hero');
const sala = journey.querySelector('.sala');
const fazWrap = journey.querySelector('.fazemos .wrap');
const clamp01 = v => Math.min(Math.max(v, 0), 1);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (t, a, b) => ease(clamp01((t - a) / (b - a)));
let tAlvo = 0, tAtual = 0, rodando = false;
// Telas baixas (celular): se os cards não cabem, a seção começa abaixo do menu e sobe no fim da rolagem
const faz = journey.querySelector('.fazemos');
const TOPO = 84, BASE = 72;
let extra = 0;
const medir = () => {
  faz.classList.remove('longa');
  extra = Math.max(0, Math.ceil(fazWrap.offsetHeight + TOPO + BASE - innerHeight));
  faz.classList.toggle('longa', extra > 0);
  journey.style.height = extra ? `calc(225svh + ${extra}px)` : '';
};
const alcance = () => journey.offsetHeight - extra - innerHeight;

// Celular: sem zoom nem fade na hero (o campo de busca fica parado e o teclado não o desmonta); só o paralaxe da imagem com a segunda seção subindo
const celular = matchMedia('(max-width:1023px)');
const quadro = () => {
  const vh = innerHeight;
  const movel = celular.matches;
  const a = movel ? 0 : seg(tAtual, 0, 1);       // 1ª rolagem: zoom na hero
  const b = movel ? seg(tAtual, 0, 1.6) : seg(tAtual, .7, 1.8);     // 2ª rolagem: segunda seção sobe
  heroBg.style.transformOrigin = `50% ${a * 70}%`;
  heroBg.style.transform = movel ? `translateY(${-b * 8}%)` : `scale(${1 + a * .65})`;
  const texto = movel ? 0 : seg(tAtual, 0, .55);
  heroEl.style.opacity = 1 - texto;
  heroEl.style.transform = texto ? `scale(${1 + texto * .14})` : '';
  heroEl.style.visibility = texto >= 1 ? 'hidden' : 'visible';
  sala.style.transform = `translateY(${(1 - b) * 100}%)`;
  const c = extra ? clamp01((scrollY - alcance()) / extra) : 0;
  fazWrap.style.transform = `translateY(${(1 - b) * 1.5 * vh - c * extra}px)`;
};
const passo = () => {
  tAtual += (tAlvo - tAtual) * .14;
  if (Math.abs(tAlvo - tAtual) < .0008) tAtual = tAlvo;
  quadro();
  rodando = tAtual !== tAlvo;
  if (rodando) requestAnimationFrame(passo);
};
const campo = document.querySelector('#busca input');
const aoRolar = () => {
  if (document.activeElement === campo) return; // digitando: a transição fica parada
  tAlvo = clamp01(scrollY / alcance()) * 2;
  if (!rodando) { rodando = true; requestAnimationFrame(passo); }
};
addEventListener('scroll', aoRolar, { passive: true });
let largura = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === largura) return; // teclado abrindo/fechando só muda a altura
  largura = innerWidth;
  medir(); aoRolar();
});
campo.addEventListener('blur', () => aoRolar());
addEventListener('load', () => { medir(); aoRolar(); });
medir();
tAtual = tAlvo = clamp01(scrollY / alcance()) * 2;
quadro();

// Link "Serviços": leva ao ponto em que a segunda seção está inteira na tela
document.querySelectorAll('a[href="#servicos"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: journey.offsetTop + alcance() * .92, behavior: 'smooth' });
}));

// Passo a passo (linha do tempo): o passo ativo marca os anteriores como concluídos
const passos = [...document.querySelectorAll('#passos li')];
const setPasso = n => passos.forEach((li, i) => {
  li.classList.toggle('done', i + 1 < n);
  li.classList.toggle('current', i + 1 === n);
});
passos.forEach((li, i) => li.addEventListener('mouseenter', () => setPasso(i + 1)));
passos.forEach((li, i) => li.addEventListener('click', () => setPasso(i + 1)));
setPasso(1);

// Rodapé: entrada escalonada ao aparecer na tela
const entra = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); entra.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.foot .enter').forEach(el => entra.observe(el));

// FAQ: abre uma pergunta por vez
document.querySelectorAll('.qa').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.qa[open]').forEach(o => { if (o !== d) o.open = false; });
}));

// Revelar ao rolar (escalonado) + barra de progresso da página
const REVELAR = '#imoveis .eyebrow, #imoveis .group h2, #imoveis .prop, #imoveis .feature, #vender .wrap > .eyebrow, #vender .wrap > h2, #vender .sell-txt, #vender .form, .faq-head, .qa, .cta > *';
const revela = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); revela.unobserve(e.target); }
}), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll(REVELAR).forEach(el => {
  const irmaos = [...el.parentElement.children].filter(c => c.matches(REVELAR));
  el.style.setProperty('--i', Math.min(irmaos.indexOf(el), 5));
  el.classList.add('rv');
  revela.observe(el);
});
const barra = document.createElement('div');
barra.className = 'progress';
barra.setAttribute('aria-hidden', 'true');
document.body.prepend(barra);
const progresso = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  barra.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
};
addEventListener('scroll', progresso, { passive: true });
progresso();

/* contato: mensagem livre vai para o WhatsApp */
document.querySelectorAll('.cta-form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const msg = f.querySelector('input').value.trim();
  window.open(waLink(msg ? `Olá! Vim pelo site da Reobote Imóveis. ${msg}` : 'Olá! Vim pelo site da Reobote Imóveis e gostaria de atendimento.'), '_blank', 'noopener');
}));
