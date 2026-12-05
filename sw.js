// Bản đặt trên web của Phòng tập – lưu trang vào máy để mở được khi mất mạng. Đổi VERSION mỗi bản mới (dung_ban_web.py tự đổi).
const VERSION = 'PT-0612a';
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(['./'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  // Cùng tên miền với app khác (Đếm Tinh): chỉ xóa đệm của mình (tên bắt đầu 'PT-').
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('PT-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // Chỉ lo trang của mình (GET cùng địa chỉ). NỘP BÀI (POST tới nơi nhận) đi thẳng, không qua đây.
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Trang: ưu tiên bản mới trên mạng (tự cập nhật), mất mạng thì dùng bản đã lưu.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok && e.request.mode === 'navigate') { const cp = r.clone(); caches.open(VERSION).then(c => c.put('./', cp)); }
    return r;
  }).catch(() => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })));
});
