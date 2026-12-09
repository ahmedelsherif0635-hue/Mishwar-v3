// =====================================================================
//  مشوار — Service Worker
//  وظيفته حاجتين بس:
//  1) يخلي الموقع يتثبت على الموبايل كتطبيق.
//  2) يخلي الموقع يفتح حتى لو النت قطع (بيفضل محفوظ).
//  من تصميم وبرمجة: أحمد صلاح
// =====================================================================

// اسم الكاش. لو غيّرت الملفات المهمة، غيّر الرقم ده عشان المتصفح يجيب الجديد.
const CACHE_NAME = "mishwar-v3-split-13";

// الملفات الأساسية اللي بنحفظها أول ما التطبيق يتثبت.
const SHELL = ["./", "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];

// ---------------------------------------------------------------------
// [1] التثبيت: بنحفظ الملفات الأساسية
// ---------------------------------------------------------------------
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => {}),
  );
});

// ---------------------------------------------------------------------
// [2] التنشيط: بنمسح أي كاش قديم
// ---------------------------------------------------------------------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// ---------------------------------------------------------------------
// [3] الجلب: بنجيب من النت الأول، ولو النت وقع بنجيب من الكاش
// ---------------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const request = event.request;

  // بنتعامل مع طلبات GET بتاعة موقعنا بس
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("./"))),
  );
});

