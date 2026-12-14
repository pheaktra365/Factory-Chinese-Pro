const key = "factory-v1";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./manifest.webmanifest",
          "./192.png",
          "./512.png",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope) &&
    !e.request.url.includes("/api/")
  )
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          if (r.ok) {
            let copy = r.clone();
            caches
              .open(key)
              .then((c) => c.put(e.request, copy))
              .catch(() => {});
          }
          return r;
        })
        .catch(() =>
          caches
            .match(e.request)
            .then((r) => r || caches.match("./index.html")),
        ),
    );
};
