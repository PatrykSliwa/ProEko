/* Shrinks the fixed navbar once the page is scrolled.
 *
 * Replaces the copy of this logic that existed in both Budowlanka/action.js
 * and Tytulowa/action.js (where it was never even loaded). The original used
 * `window.onscroll = ...`, which silently replaces any other scroll handler on
 * the page, and wrote element.style.height / .fontSize directly. This adds a
 * passive listener and toggles a single class; the sizes live in navbar.css.
 */
(function () {
  "use strict";

  var SHRINK_AT = 80;
  var nav = document.querySelector(".site-nav");
  if (!nav) return;

  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle("is-compact", y > SHRINK_AT);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  update(); // handle a reload partway down the page
})();
