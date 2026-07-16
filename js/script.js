function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = `✓  ${message}`;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

const normalizar = texto => String(texto ?? '')
  .trim()
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');

toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '×' : '☰';
});

document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

const observer = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
          window.setTimeout(() => entry.target.style.removeProperty('transition-delay'), 700);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' })
  : null;

function activarAnimaciones(contenedor = document) {
  contenedor.querySelectorAll('.product-card, .info-grid article, .reveal').forEach((elemento, index) => {
    elemento.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    if (observer) observer.observe(elemento);
    else elemento.classList.add('visible');
  });
}

const popular = document.getElementById('popular-grid');
if (popular) {
  popular.innerHTML = PRODUCTOS.filter(producto => producto.popular).map(productCard).join('');
  activarAnimaciones(popular);
}

const menuGrid = document.getElementById('menu-grid');

if (menuGrid) {
  let categoriaActiva = 'todos';
  let busquedaActiva = '';
  const contador = document.getElementById('result-count');
  const estadoVacio = document.getElementById('empty-state');
  const mensajeVacio = estadoVacio.querySelector('p');
  const buscador = document.getElementById('search');
  const botonesFiltro = [...document.querySelectorAll('[data-filter]')];

  const categoriasValidas = new Set(PRODUCTOS.map(producto => normalizar(producto.categoria)));

  function filtrarProductos() {
    const categoria = normalizar(categoriaActiva);
    const busqueda = normalizar(busquedaActiva);

    const resultados = PRODUCTOS.filter(producto => {
      const coincideCategoria = categoria === 'todos'
        || normalizar(producto.categoria) === categoria;
      const coincideBusqueda = !busqueda
        || normalizar(producto.nombre).includes(busqueda)
        || normalizar(producto.desc).includes(busqueda);

      return coincideCategoria && coincideBusqueda;
    });

    menuGrid.innerHTML = resultados.map(productCard).join('');
    contador.textContent = resultados.length;
    estadoVacio.hidden = resultados.length > 0;

    if (!resultados.length) {
      mensajeVacio.textContent = busqueda
        ? 'No encontramos productos que coincidan con tu búsqueda.'
        : 'No hay productos disponibles en esta categoría.';
    }

    activarAnimaciones(menuGrid);
  }

  botonesFiltro.forEach(boton => {
    const valorFiltro = normalizar(boton.dataset.filter);
    boton.disabled = valorFiltro !== 'todos' && !categoriasValidas.has(valorFiltro);

    boton.addEventListener('click', () => {
      botonesFiltro.forEach(item => item.classList.remove('active'));
      boton.classList.add('active');
      categoriaActiva = boton.dataset.filter;
      filtrarProductos();
    });
  });

  buscador.addEventListener('input', evento => {
    busquedaActiva = evento.target.value;
    filtrarProductos();
  });

  filtrarProductos();
}

document.querySelectorAll(`
  .hero-content > *,
  .section-heading > *,
  .story > *,
  .promo-copy > *,
  .promo-art,
  .menu-hero > *,
  .menu-tools,
  .menu-meta
`).forEach(elemento => elemento.classList.add('reveal'));

document.querySelectorAll('.promo-art, .product-img').forEach(elemento => {
  elemento.classList.add('reveal-image');
});

activarAnimaciones();
