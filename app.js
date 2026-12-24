(function () {
  'use strict';

  // --- Sanitización de URLs ---
  function safeUrl(raw) {
    if (typeof raw !== 'string') return null;
    var trimmed = raw.trim();
    if (!trimmed) return null;
    // Permitir solo esquemas seguros
    if (/^(https?:|mailto:|tel:|whatsapp:)/i.test(trimmed)) {
      try {
        // Validar parseo básico
        if (/^https?:/i.test(trimmed)) {
          var u = new URL(trimmed);
          if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
          return u.href;
        }
        return trimmed;
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Aplicar rel noopener a enlaces externos
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
    a.rel = 'noopener noreferrer';
  });

  // --- Reloj y estado en vivo ---
  var HOURS = {
    0: { open: 9 * 60, close: 13 * 60 },   // domingo
    1: { open: 5 * 60, close: 22 * 60 },   // lunes
    2: { open: 5 * 60, close: 22 * 60 },   // martes
    3: { open: 5 * 60, close: 22 * 60 },   // miércoles
    4: { open: 5 * 60, close: 22 * 60 },   // jueves
    5: { open: 5 * 60, close: 22 * 60 },   // viernes
    6: { open: 8 * 60, close: 15 * 60 }    // sábado
  };

  function nowInGT() {
    var now = new Date();
    // Guatemala = UTC-6 (sin DST)
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc - 6 * 3600000);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function fmtTime(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return pad(h) + ':' + pad(m);
  }

  function tick() {
    var d = nowInGT();
    var mins = d.getHours() * 60 + d.getMinutes();
    var day = d.getDay();
    var h = HOURS[day];
    var clock = document.getElementById('clock');
    var status = document.getElementById('status');
    if (!clock || !status) return;

    clock.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());

    if (mins >= h.open && mins < h.close) {
      status.textContent = 'Abierto ahora · hasta las ' + fmtTime(h.close);
    } else {
      // encontrar próxima apertura
      var next = null;
      if (mins < h.open) {
        next = { day: day, open: h.open };
      } else {
        // mañana
        var nd = new Date(d);
        nd.setDate(nd.getDate() + 1);
        var nday = nd.getDay();
        next = { day: nday, open: HOURS[nday].open };
      }
      var labelDay = (next.day === day) ? 'hoy' : 'mañana';
      status.textContent = 'Cerrado · abre ' + fmtTime(next.open) + ' ' + labelDay;
    }
  }

  tick();
  setInterval(tick, 1000);

  // --- Reducir movimiento: detener marquee si se prefiere ---
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var mq = document.querySelector('.marquee');
    if (mq) mq.style.animation = 'none';
  }
})();
