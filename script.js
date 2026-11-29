const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");
const year = document.querySelector("#year");

if (year) {
  year.textContent = String(new Date().getFullYear());
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

const quoteForm = document.querySelector('form[name="quote-request"]');
const formStatus = document.querySelector(".form-status");
const moveDate = document.querySelector("#move-date");

if (moveDate) {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  moveDate.min = today.toISOString().slice(0, 10);
}

const setStatus = (message, isError = false) => {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", isError);
};

if (quoteForm && formStatus) {
  quoteForm.addEventListener("invalid", (event) => event.target.setAttribute("aria-invalid", "true"), true);
  quoteForm.addEventListener("input", (event) => event.target.removeAttribute("aria-invalid"));
  quoteForm.addEventListener("change", (event) => event.target.removeAttribute("aria-invalid"));
  quoteForm.addEventListener("reset", () => {
    quoteForm.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
  });

  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!quoteForm.checkValidity()) {
      quoteForm.reportValidity();
      return;
    }

    const submitButton = quoteForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    setStatus("Sending your request…");

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(quoteForm)).toString(),
      });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      quoteForm.reset();
      setStatus("Thanks! We've received your request and will be in touch soon.");
    } catch {
      setStatus("Sorry, something went wrong. Please call or text us at (416) 986-4489.", true);
    } finally {
      submitButton.disabled = false;
    }
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -35px 0px" });

  document.querySelectorAll(
    ".section-heading, .service-card, .promise-image, .promise-copy, .step, .area-inner, .final-cta-inner"
  ).forEach((element) => {
    element.classList.add("reveal-on-scroll");
    revealObserver.observe(element);
  });
}
