/* Services tab list + gallery carousel (budowlanka.html).
 *
 * Replaces six near-identical jQuery `.hover()` blocks that each swapped an
 * <img> src and wrote heading/body copy in from a JavaScript string literal.
 * Three problems with that approach, all fixed here:
 *
 *   1. It was hover-only, so the content was unreachable by keyboard and on
 *      touch devices.
 *   2. The copy lived in JS, so it never appeared without scripting and was
 *      invisible to search engines and translation tools. It is markup now,
 *      and this file only toggles visibility.
 *   3. Its images were shuffled -- "Malarstwo" showed the plumbing photo and
 *      "Hydraulika" showed tiling. The panels carry their own images now.
 *
 * Implements the standard ARIA tabs pattern: click or arrow-key to move.
 */
(function () {
  "use strict";

  var tablist = document.querySelector('[data-services] [role="tablist"]');
  if (!tablist) return;

  var tabs = Array.prototype.slice.call(
    tablist.querySelectorAll('[role="tab"]')
  );
  if (!tabs.length) return;

  function panelFor(tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  }

  function select(tab, moveFocus) {
    tabs.forEach(function (other) {
      var selected = other === tab;
      other.setAttribute("aria-selected", String(selected));
      // Roving tabindex: only the active tab is in the tab order.
      other.tabIndex = selected ? 0 : -1;
      var panel = panelFor(other);
      if (panel) panel.hidden = !selected;
    });
    if (moveFocus) tab.focus();
  }

  tablist.addEventListener("click", function (event) {
    var tab = event.target.closest('[role="tab"]');
    if (tab) select(tab, false);
  });

  tablist.addEventListener("keydown", function (event) {
    var index = tabs.indexOf(event.target);
    if (index === -1) return;

    var next = null;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = tabs[(index + 1) % tabs.length];
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = tabs[(index - 1 + tabs.length) % tabs.length];
        break;
      case "Home":
        next = tabs[0];
        break;
      case "End":
        next = tabs[tabs.length - 1];
        break;
      default:
        return;
    }

    event.preventDefault();
    select(next, true);
  });

  // Establish the initial state from markup, so the panels render correctly
  // even if the HTML ships with all of them visible.
  var initial =
    tabs.filter(function (t) {
      return t.getAttribute("aria-selected") === "true";
    })[0] || tabs[0];
  select(initial, false);
})();

/* Gallery carousel. Swiper 5.4.5 is vendored under assets/vendor/ and has no
 * jQuery dependency. The original init requested a `.swiper-pagination`
 * element that did not exist anywhere in the document; the markup now
 * provides one. */
(function () {
  "use strict";

  if (typeof Swiper === "undefined") return;
  if (!document.querySelector(".swiper-container")) return;

  new Swiper(".swiper-container", {
    effect: "coverflow",
    grabCursor: true,
    centeredSlides: true,
    slidesPerView: "auto",
    loop: true,
    coverflowEffect: {
      rotate: 0,
      stretch: 0,
      depth: 100,
      modifier: 1,
      slideShadows: true
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true
    },
    a11y: {
      prevSlideMessage: "Poprzednie zdjęcie",
      nextSlideMessage: "Następne zdjęcie"
    }
  });
})();
