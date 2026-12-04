/* ==========================================================================
   Кофейня «ПАР» — скрипты страницы
   Без внешних библиотек. Работает и по протоколу file://.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  /* ------------------------------------------------------------------ */
  /* 1. Шапка: фон при прокрутке                                        */
  /* ------------------------------------------------------------------ */
  var header = doc.getElementById("header");
  var toTop = doc.getElementById("to-top");

  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    header.classList.toggle("is-scrolled", y > 24);
    if (toTop) {
      toTop.hidden = y < 600;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ */
  /* 2. Мобильное меню                                                  */
  /* ------------------------------------------------------------------ */
  var burger = doc.getElementById("burger");
  var nav = doc.getElementById("nav");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    nav.classList.toggle("is-open", open);
  }

  function isMenuOpen() {
    return burger.getAttribute("aria-expanded") === "true";
  }

  burger.addEventListener("click", function () {
    setMenu(!isMenuOpen());
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest(".nav__link")) {
      setMenu(false);
    }
  });

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isMenuOpen()) {
      setMenu(false);
      burger.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860 && isMenuOpen()) {
      setMenu(false);
    }
  });

  /* ------------------------------------------------------------------ */
  /* 3. Плавная прокрутка с учётом высоты шапки                          */
  /* ------------------------------------------------------------------ */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  doc.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute("href");
    if (!id || id === "#") return;
    var target = doc.querySelector(id);
    if (!target) return;

    event.preventDefault();
    var headerHeight = header.offsetHeight || 76;
    var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight + 1;

    window.scrollTo({
      top: top,
      behavior: reduceMotion ? "auto" : "smooth"
    });

    if (history.replaceState) {
      history.replaceState(null, "", id);
    }
    if (target.hasAttribute("tabindex")) {
      target.focus({ preventScroll: true });
    }
  });

  /* ------------------------------------------------------------------ */
  /* 4. Подсветка активного пункта меню                                  */
  /* ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav__link"));
  var sections = navLinks
    .map(function (link) { return doc.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          var active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("is-active", active);
          if (active) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Появление блоков при прокрутке                                   */
  /* ------------------------------------------------------------------ */
  var revealTargets = doc.querySelectorAll(
    ".feature, .card, .gallery__item, .form, .info, .about__body > p"
  );

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    Array.prototype.forEach.call(revealTargets, function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + "ms";
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* 6. Форма обратной связи                                            */
  /* ------------------------------------------------------------------ */
  var form = doc.getElementById("feedback-form");
  var status = doc.getElementById("form-status");

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/;

  function fieldOf(input) {
    return input.closest(".field");
  }

  function setError(input, message) {
    var field = fieldOf(input);
    var error = field.querySelector(".field__error");
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  function clearError(input) {
    var field = fieldOf(input);
    var error = field.querySelector(".field__error");
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    if (error) {
      error.textContent = "";
      error.hidden = true;
    }
  }

  function validateName(input) {
    var value = input.value.trim();
    if (value.length < 2) {
      setError(input, "Укажите имя — не короче двух символов.");
      return false;
    }
    if (!/^[А-Яа-яЁёA-Za-z\s-]+$/.test(value)) {
      setError(input, "Имя может содержать только буквы, пробел и дефис.");
      return false;
    }
    clearError(input);
    return true;
  }

  function validateEmail(input) {
    var value = input.value.trim();
    if (!value) {
      setError(input, "Укажите адрес электронной почты.");
      return false;
    }
    if (value.indexOf("@") === -1) {
      setError(input, "В адресе не хватает символа «@»: например, name@example.ru.");
      return false;
    }
    if (!EMAIL_RE.test(value)) {
      setError(input, "Проверьте адрес: например, name@example.ru.");
      return false;
    }
    clearError(input);
    return true;
  }

  function validateMessage(input) {
    var value = input.value.trim();
    if (value.length < 10) {
      setError(input, "Опишите вопрос подробнее — минимум 10 символов.");
      return false;
    }
    clearError(input);
    return true;
  }

  if (form) {
    var nameInput = form.querySelector("#name");
    var emailInput = form.querySelector("#email");
    var messageInput = form.querySelector("#message");

    var rules = [
      [nameInput, validateName],
      [emailInput, validateEmail],
      [messageInput, validateMessage]
    ];

    rules.forEach(function (pair) {
      pair[0].addEventListener("blur", function () { pair[1](pair[0]); });
      pair[0].addEventListener("input", function () {
        if (fieldOf(pair[0]).classList.contains("has-error")) {
          pair[1](pair[0]);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";

      var valid = true;
      var firstInvalid = null;

      rules.forEach(function (pair) {
        var ok = pair[1](pair[0]);
        if (!ok && !firstInvalid) {
          firstInvalid = pair[0];
        }
        valid = valid && ok;
      });

      if (!valid) {
        status.textContent = "Проверьте выделенные поля и отправьте форму снова.";
        firstInvalid.focus();
        return;
      }

      // Демонстрационная отправка: данные сохраняются локально.
      var payload = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim(),
        date: new Date().toISOString()
      };
      try {
        var key = "par-feedback";
        var saved = JSON.parse(localStorage.getItem(key) || "[]");
        saved.push(payload);
        localStorage.setItem(key, JSON.stringify(saved.slice(-20)));
      } catch (err) {
        /* приватный режим — молча пропускаем */
      }

      form.reset();
      rules.forEach(function (pair) { clearError(pair[0]); });
      status.textContent =
        "Спасибо, " + payload.name + "! Сообщение отправлено — ответим на " +
        payload.email + " в течение рабочего дня.";
    });
  }

  /* ------------------------------------------------------------------ */
  /* 7. Лайтбокс галереи                                                */
  /* ------------------------------------------------------------------ */
  var lightbox = doc.getElementById("lightbox");
  var lightboxImg = doc.getElementById("lightbox-img");
  var lightboxCaption = doc.getElementById("lightbox-caption");
  var lightboxClose = doc.getElementById("lightbox-close");
  var lastFocused = null;

  function openLightbox(button) {
    lastFocused = button;
    lightboxImg.src = button.getAttribute("data-src");
    lightboxImg.alt = button.querySelector("img").alt;
    lightboxCaption.textContent = button.getAttribute("data-caption") || "";
    lightbox.hidden = false;
    doc.body.classList.add("is-locked");
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    doc.body.classList.remove("is-locked");
    lightboxImg.src = "";
    if (lastFocused) {
      lastFocused.focus();
    }
  }

  doc.querySelectorAll(".gallery__button").forEach(function (button) {
    button.addEventListener("click", function () { openLightbox(button); });
  });

  if (lightbox) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 8. Кнопка «наверх» и год в подвале                                  */
  /* ------------------------------------------------------------------ */
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  var year = doc.getElementById("year");
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }
})();
