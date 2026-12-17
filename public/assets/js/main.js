(() => {
  const body = document.body;
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".nav-shell");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const fab = document.querySelector(".fab-whatsapp");
  const year = document.querySelector("#current-year");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  body.classList.add("has-js");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const setScrollState = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 40);
    }
    if (fab) {
      fab.classList.toggle("is-visible", scrollY > 400);
    }
  };
  window.addEventListener("scroll", setScrollState, { passive: true });
  setScrollState();

  if (toggle && nav && navLinks) {
    const closeMenu = () => {
      nav.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
    };
    const openMenu = () => {
      nav.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");
    };

    toggle.addEventListener("click", () => {
      if (toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
      } else {
        openMenu();
      }
    });
    navLinks.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        closeMenu();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("menu-open")) {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (nav.classList.contains("menu-open") && event.target instanceof Node && !nav.contains(event.target)) {
        closeMenu();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) {
        closeMenu();
      }
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion) {
    revealItems.forEach((item) => item.classList.add("in"));
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("in"));
  }

  const benefitCards = document.querySelectorAll(".benefit-card");
  if (benefitCards.length && !reducedMotion) {
    let frame = 0;
    benefitCards.forEach((card) => {
      let pointerX = 0;
      let pointerY = 0;
      card.addEventListener("pointermove", (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (frame) {
          return;
        }
        frame = window.requestAnimationFrame(() => {
          const bounds = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${pointerX - bounds.left}px`);
          card.style.setProperty("--my", `${pointerY - bounds.top}px`);
          frame = 0;
        });
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--mx");
        card.style.removeProperty("--my");
      });
    });
  }

  const form = document.querySelector('form[name="register"]');
  if (!form) {
    return;
  }

  const successBox = document.querySelector(".success-box");
  const failureBox = document.querySelector(".form-error");
  const submitButton = form.querySelector('button[type="submit"]');

  const fieldError = (field) => {
    const error = document.getElementById(`${field.id}-error`);
    if (!error) {
      return null;
    }
    if (field.validity.valueMissing) {
      error.textContent = "Please complete this field.";
    } else if (field.validity.typeMismatch && field.type === "email") {
      error.textContent = "Enter a valid email address.";
    } else if (field.validity.patternMismatch || (field.type === "tel" && field.value.replace(/\D/g, "").length < 7)) {
      error.textContent = "Enter a valid phone number.";
    } else {
      error.textContent = "";
    }
    const invalid = error.textContent !== "";
    field.setAttribute("aria-invalid", String(invalid));
    return invalid;
  };

  const fields = Array.from(form.querySelectorAll("input[required], select[required]"));
  fields.forEach((field) => {
    field.addEventListener("invalid", () => fieldError(field));
    field.addEventListener("input", () => {
      fieldError(field);
      if (failureBox) {
        failureBox.hidden = true;
      }
    });
    field.addEventListener("change", () => fieldError(field));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const invalidFields = fields.filter((field) => fieldError(field));
    if (invalidFields.length) {
      invalidFields[0].focus();
      invalidFields[0].reportValidity();
      return;
    }
    if (failureBox) {
      failureBox.hidden = true;
    }
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!response.ok) {
        throw new Error(`Registration request failed with status ${response.status}.`);
      }
      if (successBox) {
        successBox.hidden = false;
        successBox.focus();
      }
      form.hidden = true;
    } catch (error) {
      console.error("Could not submit the registration form.", error);
      if (failureBox) {
        failureBox.hidden = false;
      }
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
      }
    }
  });
})();
