/* 🔔 Notificações do Mural de Fretes no celular (Web Push). Quem manda é o robô do GitHub (_avisos/avisar.js).
   Este ajudante só mostra a notificação e abre o mural ao tocar. Fica num lugar só dele (escopo ./avisos/):
   não guarda páginas e não mexe no funcionamento do mural. */
const MURAL = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { t: 'Mural de Fretes', b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.t || 'Mural de Fretes', {
    body: d.b || '', icon: 'mf-192.png', tag: d.tag || undefined, renotify: !!d.tag, data: { u: d.u || MURAL }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.u) || MURAL;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
    const aberto = lista.find(c => c.url.indexOf(MURAL) === 0 && c.url.indexOf('/lojas/') < 0 && c.url.indexOf('painel') < 0);
    return aberto ? aberto.focus() : self.clients.openWindow(url);
  }));
});
