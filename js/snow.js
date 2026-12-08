(function () {
  'use strict';

  var config = window.SNOW_CONFIG || {};
  var count = config.count || 60;
  var speed = config.speed || 1;
  var size = config.size || 3;
  var opacity = config.opacity || 0.8;
  var color = config.color || '';

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  var canvas = document.createElement('canvas');
  canvas.id = 'snow-canvas';
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var flakes = [];
  var width = 0;
  var height = 0;
  var rafId = null;
  var lastTime = 0;

  function isDark() {
    var cls = document.documentElement.className || '';
    if (cls.indexOf('appearance-dark') !== -1) return true;
    if (cls.indexOf('appearance-light') !== -1) return false;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function flakeColor() {
    if (color) return color;
    return isDark() ? '255,255,255' : '120,150,190';
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  function createFlakes() {
    flakes = [];
    var target = Math.max(20, Math.min(count, Math.round(width / 18)));
    for (var i = 0; i < target; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * 0.6 + 0.4) * size,
        vy: (Math.random() * 0.6 + 0.4) * speed,
        vx: (Math.random() - 0.5) * 0.4 * speed,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.008
      });
    }
  }

  function draw(time) {
    if (!lastTime) lastTime = time;
    var delta = Math.min(time - lastTime, 50) / 16.67;
    lastTime = time;

    ctx.clearRect(0, 0, width, height);
    var rgb = flakeColor();
    ctx.fillStyle = 'rgba(' + rgb + ',' + opacity + ')';

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += f.swaySpeed * delta;
      f.x += (f.vx + Math.sin(f.sway) * 0.3) * delta;
      f.y += f.vy * delta;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(draw);
  }

  function start() {
    resize();
    createFlakes();
    if (rafId) window.cancelAnimationFrame(rafId);
    lastTime = 0;
    rafId = window.requestAnimationFrame(draw);
  }

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 200);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(draw);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
