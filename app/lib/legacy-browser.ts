/**
 * Runs from <head> before any other script, so older browsers have what Next.js, React and the album need.
 * Plain ES5 on purpose: one newer piece of syntax would stop the whole script on the phones it is for.
 * Also marks <html> with `no-flex-gap` / `no-webp`, which globals.css uses for fallbacks.
 */
export const LEGACY_BROWSER_SETUP = `(function () {
  var w = window, root = document.documentElement;
  function add(target, name, value) {
    if (target && !target[name]) Object.defineProperty(target, name, { value: value, configurable: true, writable: true });
  }
  function at(index) {
    index = Math.trunc(index) || 0;
    return this[index < 0 ? this.length + index : index];
  }
  add(w, 'globalThis', w);
  add(w, 'queueMicrotask', function (task) {
    Promise.resolve().then(task).catch(function (error) { setTimeout(function () { throw error; }); });
  });
  add(Array.prototype, 'at', at);
  add(String.prototype, 'at', at);
  add(Array.prototype, 'flat', function flat(depth) {
    depth = depth === undefined ? 1 : depth;
    return this.reduce(function (all, item) {
      return all.concat(Array.isArray(item) && depth > 1 ? flat.call(item, depth - 1) : depth < 1 ? [item] : item);
    }, []);
  });
  add(Array.prototype, 'flatMap', function (fn, self) { return this.map(fn, self).flat(); });
  add(Array.prototype, 'findLast', function (fn, self) {
    for (var i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return this[i];
  });
  add(Array.prototype, 'findLastIndex', function (fn, self) {
    for (var i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return i;
    return -1;
  });
  add(String.prototype, 'replaceAll', function (search, replacement) {
    if (search instanceof RegExp) return this.replace(search, replacement);
    return this.replace(new RegExp(String(search).replace(/[.*+?^$\{}()|[\\]\\\\]/g, '\\\\$&'), 'g'), replacement);
  });
  add(Object, 'hasOwn', function (object, key) { return Object.prototype.hasOwnProperty.call(object, key); });
  add(Object, 'fromEntries', function (entries) {
    var result = {};
    Array.from(entries).forEach(function (entry) { result[entry[0]] = entry[1]; });
    return result;
  });
  add(Promise, 'allSettled', function (items) {
    return Promise.all(Array.from(items).map(function (item) {
      return Promise.resolve(item).then(
        function (value) { return { status: 'fulfilled', value: value }; },
        function (reason) { return { status: 'rejected', reason: reason }; }
      );
    }));
  });
  if (!w.WeakRef) {
    w.WeakRef = function (target) { this.target = target; };
    w.WeakRef.prototype.deref = function () { return this.target; };
  }
  if (!w.FinalizationRegistry) {
    w.FinalizationRegistry = function () {};
    w.FinalizationRegistry.prototype.register = w.FinalizationRegistry.prototype.unregister = function () {};
  }
  // Enough for the album, which only needs its own size when it opens and when the phone is rotated.
  if (!w.ResizeObserver) {
    w.ResizeObserver = function (callback) {
      var self = this;
      this.targets = [];
      this.notify = function () {
        if (!self.targets.length) return;
        callback(self.targets.map(function (target) {
          return { target: target, contentRect: target.getBoundingClientRect() };
        }), self);
      };
    };
    w.ResizeObserver.prototype.observe = function (target) {
      if (!this.targets.length) w.addEventListener('resize', this.notify);
      this.targets.push(target);
      w.requestAnimationFrame(this.notify);
    };
    w.ResizeObserver.prototype.unobserve = function (target) {
      this.targets = this.targets.filter(function (item) { return item !== target; });
      if (!this.targets.length) w.removeEventListener('resize', this.notify);
    };
    w.ResizeObserver.prototype.disconnect = function () {
      this.targets = [];
      w.removeEventListener('resize', this.notify);
    };
  }

  var probe = document.createElement('div');
  probe.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
  probe.appendChild(document.createElement('div'));
  probe.appendChild(document.createElement('div'));
  root.appendChild(probe);
  if (probe.scrollHeight !== 1) root.classList.add('no-flex-gap');
  root.removeChild(probe);

  var webp = new Image();
  webp.onload = function () { if (!webp.width) webp.onerror(); };
  webp.onerror = function () { root.classList.add('no-webp'); };
  webp.src = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
})();`;
