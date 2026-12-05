var SHELL_CACHE = 'rihlati-shell-v20zw';
var PAGE_CACHE = 'mo3tani-pages-v1';
var SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png'];

self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(SHELL_CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) {
            if ((k.indexOf('rihlati-') === 0 || k.indexOf('mo3tani-') === 0) && k !== SHELL_CACHE && k !== PAGE_CACHE) return caches.delete(k);
        }));
    }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
    var url = e.request.url;
    if (e.request.method !== 'GET') return;
    if (url.indexOf('madina_images') > -1) {
        e.respondWith(caches.open(PAGE_CACHE).then(function (c) {
            return c.match(e.request).then(function (hit) {
                if (hit) return hit;
                return fetch(e.request).then(function (resp) {
                    if (resp.ok || resp.type === 'opaque') c.put(e.request, resp.clone());
                    return resp;
                });
            });
        }));
        return;
    }
    var isNav = e.request.mode === 'navigate';
    var isManifest = url.indexOf('manifest.webmanifest') > -1;
    if (isNav || isManifest) {
        e.respondWith(fetch(e.request, { cache: 'reload' }).then(function (resp) {
            if (resp && resp.ok) {
                var cl2 = resp.clone();
                caches.open(SHELL_CACHE).then(function (c) { c.put(e.request, cl2); });
            }
            return resp;
        }).catch(function () {
            return caches.match(e.request).then(function (hit) { return hit || caches.match('index.html'); });
        }));
        return;
    }
    e.respondWith(caches.match(e.request).then(function (hit) {
        return hit || fetch(e.request).then(function (resp) {
            if (resp.ok && url.indexOf(self.location.origin) === 0) {
                var cl = resp.clone();
                caches.open(SHELL_CACHE).then(function (c) { c.put(e.request, cl); });
            }
            return resp;
        });
    }));
});
