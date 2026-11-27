const CACHE = 'geek-v1';
const ARCHIVOS = [
  './',
  'index.html',
  'catalogo.html',
  'producto.html',
  'carrito.html',
  'contacto.html',
  '404.html',
  'data/productos.json',
  'js/main.js',
  'js/inicio.js',
  'js/catalogo.js',
  'js/producto.js',
  'js/carrito.js',
  'js/contacto.js',
  'css/base.css',
  'css/components.css',
  'css/pages.css',
  'css/variables.css',
  'img/p1.jpg',
  'img/p2.jpg',
  'img/p3.jpg',
  'img/p4.jpg',
  'img/p5.jpg',
  'img/p6.jpg',
  'img/p7.jpg',
  'img/p8.jpg',
  'img/p9.jpg',
  'img/p10.jpg',
  'img/p11.jpg',
  'img/p12.jpg',
  'img/p13.jpg',
  'img/p14.jpg',
  'img/p15.jpg',
  'img/p16.jpg',
  'img/p17.jpg',
  'img/p18.jpg',
  'img/p19.jpg',
  'img/p20.jpg',
  'img/p1.svg',
  'img/p2.svg',
  'img/p3.svg',
  'img/p4.svg',
  'img/p5.svg',
  'img/p6.svg',
  'img/p7.svg',
  'img/p8.svg',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(res => res || fetch(e.request))
  );
});