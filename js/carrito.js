const WHATSAPP_NUMBER = '595985993848'; // Único número de WhatsApp del sitio.
const WHATSAPP_CONTACT_MESSAGE = 'Hola, quisiera hacer una consulta sobre el menú';
const WHATSAPP_ICON = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16.04 3A12.87 12.87 0 0 0 5.08 22.62L3 29l6.58-2.03A12.94 12.94 0 1 0 16.04 3Zm0 23.67c-2.04 0-4.03-.55-5.77-1.6l-.41-.24-3.9 1.2 1.24-3.79-.27-.42a10.66 10.66 0 1 1 9.11 4.85Zm5.85-7.99c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59a9.67 9.67 0 0 1-1.78-2.21c-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.25 3.44 5.46 4.83.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.9-.78 2.17-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z"/></svg>`;
const CART_KEY = 'fuegoBurgerCart';
let cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}');

function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));renderCart()}
function addToCart(id){const p=PRODUCTOS.find(x=>x.id===id);if(!p||p.agotado)return;cart[id]=(cart[id]||0)+1;saveCart();document.querySelectorAll('.cart-button').forEach(button=>{button.classList.remove('cart-bump');void button.offsetWidth;button.classList.add('cart-bump');button.addEventListener('animationend',()=>button.classList.remove('cart-bump'),{once:true})});showToast(`${p.nombre} se agregó al carrito`)}
function changeQty(id,delta){if(!cart[id])return;cart[id]+=delta;if(cart[id]<=0)delete cart[id];saveCart()}
function removeItem(id){delete cart[id];saveCart()}
function clearCart(){cart={};saveCart()}
function cartItems(){return Object.entries(cart).map(([id,qty])=>({p:PRODUCTOS.find(x=>x.id===id),qty})).filter(x=>x.p)}
function total(){return cartItems().reduce((sum,x)=>sum+x.p.precio*x.qty,0)}
function openCart(){document.querySelector('.cart-overlay').classList.add('open');document.body.classList.add('no-scroll')}
function closeCart(){document.querySelector('.cart-overlay').classList.remove('open');document.body.classList.remove('no-scroll')}
function whatsappUrl(message){return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
function whatsappOrder(){const items=cartItems();if(!items.length){showToast('Tu carrito está vacío');return}const lines=items.map(x=>`- ${x.qty} ${x.p.nombre} — ${formatGs(x.p.precio*x.qty)}`);const msg=`Hola, quiero realizar el siguiente pedido:\n\n${lines.join('\n')}\n\nTotal: ${formatGs(total())}\n\nNombre:\nDirección:\nForma de pago:`;window.open(whatsappUrl(msg),'_blank','noopener')}
function renderCart(){
  const root=document.getElementById('cart-root');
  if(!root)return;

  if(!root.querySelector('.cart-overlay')){
    root.innerHTML=`<div class="cart-overlay"><button class="cart-backdrop" data-close-cart aria-label="Cerrar carrito"></button><aside class="cart-panel" aria-label="Carrito de compras"><div class="cart-head"><div><span>Tu pedido</span><h2>Carrito <small></small></h2></div><button data-close-cart aria-label="Cerrar">×</button></div><div class="cart-items"></div><div class="cart-summary"></div></aside></div>`;
  }

  const items=cartItems();
  const cantidadTotal=items.reduce((s,x)=>s+x.qty,0);
  const itemsContainer=root.querySelector('.cart-items');
  const summaryContainer=root.querySelector('.cart-summary');

  root.querySelector('.cart-head small').textContent=`${cantidadTotal} items`;
  itemsContainer.innerHTML=items.length
    ? items.map(x=>`<article class="cart-item"><img src="${x.p.img}" alt=""><div><h3>${x.p.nombre}</h3><span>${formatGs(x.p.precio)}</span><div class="qty"><button data-qty="${x.p.id}" data-delta="-1" aria-label="Disminuir ${x.p.nombre}">−</button><b>${x.qty}</b><button data-qty="${x.p.id}" data-delta="1" aria-label="Aumentar ${x.p.nombre}">+</button></div></div><div class="cart-line"><button data-remove="${x.p.id}" aria-label="Eliminar ${x.p.nombre}">×</button><strong>${formatGs(x.p.precio*x.qty)}</strong></div></article>`).join('')
    : `<div class="cart-empty"><span>🛍</span><h3>Tu carrito está vacío</h3><p>Hay algo delicioso esperándote.</p><a href="menu.html" class="btn btn-primary">Explorar el menú</a></div>`;

  summaryContainer.innerHTML=items.length
    ? `<div class="cart-bottom"><button class="clear-cart" data-clear>Vaciar carrito</button><div class="total-row"><span>Total</span><strong>${formatGs(total())}</strong></div><small>El costo de delivery se confirma por WhatsApp.</small><button class="whatsapp-order" data-whatsapp>${WHATSAPP_ICON}<span>Realizar pedido por WhatsApp</span></button></div>`
    : '';

  document.querySelectorAll('[data-cart-count]').forEach(el=>{
    el.textContent=cantidadTotal;
    el.classList.toggle('has-items',items.length>0);
  });
}
document.addEventListener('click',e=>{const add=e.target.closest('[data-add]');if(add)addToCart(add.dataset.add);if(e.target.closest('[data-open-cart]'))openCart();if(e.target.closest('[data-close-cart]'))closeCart();const q=e.target.closest('[data-qty]');if(q)changeQty(q.dataset.qty,Number(q.dataset.delta));const rm=e.target.closest('[data-remove]');if(rm)removeItem(rm.dataset.remove);if(e.target.closest('[data-clear]'))clearCart();if(e.target.closest('[data-whatsapp]'))whatsappOrder()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()});
renderCart();
document.querySelectorAll('[data-whatsapp-contact]').forEach(link=>{link.href=whatsappUrl(WHATSAPP_CONTACT_MESSAGE);link.target='_blank';link.rel='noopener noreferrer';if(link.classList.contains('whatsapp-float'))link.innerHTML=WHATSAPP_ICON;else link.insertAdjacentHTML('afterbegin',WHATSAPP_ICON);link.setAttribute('aria-label','Consultar por WhatsApp')});
