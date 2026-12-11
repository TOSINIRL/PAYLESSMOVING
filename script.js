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
const serviceSelect = document.querySelector("#service");

let serviceTrigger;
let serviceMenu;

if (serviceSelect instanceof HTMLSelectElement) {
  const serviceField = serviceSelect.closest(".service-select");
  const serviceLabel = document.querySelector("#service-label");

  if (serviceField && serviceLabel) {
    serviceTrigger = document.createElement("button");
    serviceTrigger.className = "service-select-trigger";
    serviceTrigger.type = "button";
    serviceTrigger.id = "service";
    serviceTrigger.setAttribute("role", "combobox");
    serviceTrigger.setAttribute("aria-haspopup", "listbox");
    serviceTrigger.setAttribute("aria-expanded", "false");
    serviceTrigger.setAttribute("aria-controls", "service-options");
    serviceTrigger.setAttribute("aria-labelledby", "service-label service-value");
    serviceTrigger.setAttribute("aria-required", "true");
    serviceTrigger.innerHTML =
      '<span class="service-select-value" id="service-value"></span><span class="service-select-chevron" aria-hidden="true">⌄</span>';

    serviceMenu = document.createElement("div");
    serviceMenu.className = "service-select-menu";
    serviceMenu.id = "service-options";
    serviceMenu.setAttribute("role", "listbox");
    serviceMenu.setAttribute("aria-labelledby", "service-label");
    serviceMenu.hidden = true;

    Array.from(serviceSelect.options).forEach((option, index) => {
      const menuOption = document.createElement("div");
      menuOption.className = "service-select-option";
      menuOption.id = `service-option-${index}`;
      menuOption.setAttribute("role", "option");
      menuOption.dataset.value = option.value;
      menuOption.textContent = option.textContent;
      if (option.disabled) menuOption.setAttribute("aria-disabled", "true");
      serviceMenu.append(menuOption);
    });

    serviceSelect.removeAttribute("id");
    serviceSelect.classList.add("service-select-native-hidden");
    serviceSelect.tabIndex = -1;
    serviceSelect.setAttribute("aria-hidden", "true");
    serviceField.append(serviceTrigger, serviceMenu);

    const serviceValue = serviceTrigger.querySelector(".service-select-value");
    const menuOptions = Array.from(serviceMenu.querySelectorAll('[role="option"]'));
    let activeOptionIndex = -1;

    const syncServiceSelect = () => {
      const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
      serviceValue.textContent = selectedOption?.textContent || "Choose a service";
      serviceValue.classList.toggle("is-placeholder", !serviceSelect.value);
      serviceTrigger.setAttribute("aria-invalid", String(serviceSelect.getAttribute("aria-invalid") === "true"));
      menuOptions.forEach((option) => {
        option.setAttribute("aria-selected", String(option.dataset.value === serviceSelect.value));
      });
    };

    const setActiveOption = (index) => {
      activeOptionIndex = index;
      menuOptions.forEach((option, optionIndex) => {
        option.classList.toggle("is-active", optionIndex === activeOptionIndex);
      });
      const activeOption = menuOptions[activeOptionIndex];
      if (activeOption) {
        serviceTrigger.setAttribute("aria-activedescendant", activeOption.id);
        activeOption.scrollIntoView({ block: "nearest" });
      } else {
        serviceTrigger.removeAttribute("aria-activedescendant");
      }
    };

    const openServiceMenu = (initialIndex) => {
      serviceMenu.hidden = false;
      serviceTrigger.setAttribute("aria-expanded", "true");
      setActiveOption(initialIndex);
    };

    const closeServiceMenu = () => {
      serviceMenu.hidden = true;
      serviceTrigger.setAttribute("aria-expanded", "false");
      serviceTrigger.removeAttribute("aria-activedescendant");
      menuOptions.forEach((option) => option.classList.remove("is-active"));
      activeOptionIndex = -1;
    };

    const chooseServiceOption = (option) => {
      if (!option || option.getAttribute("aria-disabled") === "true") return;
      serviceSelect.value = option.dataset.value;
      serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
      syncServiceSelect();
      closeServiceMenu();
      serviceTrigger.focus();
    };

    serviceTrigger.addEventListener("click", () => {
      if (serviceMenu.hidden) {
        const selectedIndex = menuOptions.findIndex(
          (option) => option.dataset.value === serviceSelect.value,
        );
        openServiceMenu(selectedIndex >= 0 ? selectedIndex : 1);
      } else {
        closeServiceMenu();
      }
    });

    serviceTrigger.addEventListener("keydown", (event) => {
      const enabledOptions = menuOptions
        .map((option, index) => (option.getAttribute("aria-disabled") === "true" ? -1 : index))
        .filter((index) => index >= 0);

      if (event.key === "Escape" && !serviceMenu.hidden) {
        event.preventDefault();
        closeServiceMenu();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (serviceMenu.hidden) {
          openServiceMenu(
            event.key === "ArrowDown"
              ? enabledOptions[0]
              : enabledOptions[enabledOptions.length - 1],
          );
        } else {
          const currentEnabledIndex = enabledOptions.indexOf(activeOptionIndex);
          const nextEnabledIndex =
            event.key === "ArrowDown"
              ? Math.min(currentEnabledIndex + 1, enabledOptions.length - 1)
              : Math.max(currentEnabledIndex - 1, 0);
          setActiveOption(enabledOptions[nextEnabledIndex]);
        }
      } else if (event.key === "Home" || event.key === "End") {
        if (!serviceMenu.hidden) {
          event.preventDefault();
          setActiveOption(
            event.key === "Home"
              ? enabledOptions[0]
              : enabledOptions[enabledOptions.length - 1],
          );
        }
      } else if (
        (event.key === "Enter" || event.key === " ") &&
        serviceMenu.hidden
      ) {
        event.preventDefault();
        const selectedIndex = menuOptions.findIndex(
          (option) => option.dataset.value === serviceSelect.value,
        );
        openServiceMenu(selectedIndex >= 0 ? selectedIndex : 1);
      } else if ((event.key === "Enter" || event.key === " ") && !serviceMenu.hidden) {
        event.preventDefault();
        chooseServiceOption(menuOptions[activeOptionIndex]);
      } else if (event.key === "Tab" && !serviceMenu.hidden) {
        closeServiceMenu();
      }
    });

    serviceMenu.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]');
      chooseServiceOption(option);
    });
    serviceMenu.addEventListener("mousemove", (event) => {
      const option = event.target.closest('[role="option"]');
      const index = menuOptions.indexOf(option);
      if (index >= 0) setActiveOption(index);
    });
    document.addEventListener("click", (event) => {
      if (!serviceField.contains(event.target)) closeServiceMenu();
    });
    serviceSelect.addEventListener("change", syncServiceSelect);
    syncServiceSelect();
  }
}

const getTodayLocalDate = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
};

const updateMoveDateMinimum = () => {
  if (moveDate) moveDate.min = getTodayLocalDate();
};

updateMoveDateMinimum();

const setStatus = (message, isError = false) => {
  formStatus.textContent = message;
  formStatus.classList.toggle("is-error", isError);
};

if (quoteForm && formStatus) {
  quoteForm.addEventListener(
    "invalid",
    (event) => {
      event.target.setAttribute("aria-invalid", "true");
      if (event.target === serviceSelect && serviceTrigger) {
        event.preventDefault();
        serviceTrigger.setAttribute("aria-invalid", "true");
        serviceTrigger.focus();
        serviceMenu.hidden = false;
        serviceTrigger.setAttribute("aria-expanded", "true");
      }
    },
    true,
  );
  quoteForm.addEventListener("input", (event) =>
    event.target.removeAttribute("aria-invalid"),
  );
  quoteForm.addEventListener("change", (event) => {
    event.target.removeAttribute("aria-invalid");
    if (event.target === serviceSelect && serviceTrigger) {
      serviceTrigger.removeAttribute("aria-invalid");
    }
  });
  quoteForm.addEventListener("reset", () => {
    quoteForm
      .querySelectorAll("[aria-invalid]")
      .forEach((field) => field.removeAttribute("aria-invalid"));
    if (serviceSelect && serviceTrigger) {
      requestAnimationFrame(() => {
        serviceSelect.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
  });

  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    updateMoveDateMinimum();
    if (moveDate?.value && moveDate.value < moveDate.min) {
      moveDate.reportValidity();
      return;
    }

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
      setStatus(
        "Thanks! We've received your request and will be in touch soon.",
      );
    } catch {
      setStatus(
        "Sorry, something went wrong. Please call or text us at (416) 986-4489.",
        true,
      );
    } finally {
      submitButton.disabled = false;
    }
  });
}

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -35px 0px" },
  );

  document
    .querySelectorAll(
      ".section-heading, .service-card, .promise-image, .promise-copy, .step, .area-inner, .final-cta-inner",
    )
    .forEach((element) => {
      element.classList.add("reveal-on-scroll");
      revealObserver.observe(element);
    });
}
(() => {
  const ENDPOINT = window.location.hostname.includes("netlify.app")
    ? "/.netlify/functions/stories"
    : "/stories.php";

  const card =
    document.querySelector('.sc-card[data-pos="center"]') ||
    document.querySelector(".sc-card");
  if (!card) return;

  const progressRow = card.querySelector(".sc-progress-row");
  const bodyPlaceholder = card.querySelector(".sc-body");
  const timeEl = card.querySelector(".sc-time");
  const pauseBtn = card.querySelector(".sc-icon-btn");

  let stories = [];
  let currentIndex = 0;
  let isPaused = false;
  let timerId = null;
  let elapsed = 0;
  let lastTick = 0;
  const PHOTO_DURATION = 5000;

  function formatTimeAgo(isoString) {
    if (!isoString) return "";
    const diffHrs = Math.max(
      1,
      Math.floor((Date.now() - new Date(isoString).getTime()) / 3600000),
    );
    return diffHrs < 24 ? `${diffHrs}h` : "1d";
  }

  function clearMedia() {
    card.querySelectorAll(".sc-media").forEach((el) => el.remove());
  }

  function buildProgressBars(count) {
    if (!progressRow) return;
    progressRow.style.gridTemplateColumns = `repeat(${Math.max(1, count)}, 1fr)`;
    progressRow.innerHTML = Array.from({ length: Math.max(1, count) })
      .map(
        (_, i) => `
        <div class="sc-progress-track" data-seg="${i}">
          <div class="sc-progress-fill"></div>
        </div>`,
      )
      .join("");
  }

  function updateProgressBars(pct) {
    if (!progressRow) return;
    const tracks = progressRow.querySelectorAll(".sc-progress-track");
    tracks.forEach((track, i) => {
      const fill = track.querySelector(".sc-progress-fill");
      track.classList.toggle("done", i < currentIndex);
      if (i < currentIndex) fill.style.width = "100%";
      else if (i === currentIndex) fill.style.width = `${Math.min(100, pct)}%`;
      else fill.style.width = "0%";
    });
  }

  function stopTicker() {
    if (timerId) {
      cancelAnimationFrame(timerId);
      timerId = null;
    }
  }

  function startPhotoTicker() {
    stopTicker();
    lastTick = performance.now();
    function tick(now) {
      if (!isPaused) {
        elapsed += now - lastTick;
        const pct = (elapsed / PHOTO_DURATION) * 100;
        updateProgressBars(pct);
        if (elapsed >= PHOTO_DURATION) {
          nextStory();
          return;
        }
      }
      lastTick = now;
      timerId = requestAnimationFrame(tick);
    }
    timerId = requestAnimationFrame(tick);
  }

  function renderSlide(index) {
    stopTicker();
    clearMedia();
    elapsed = 0;

    if (!stories.length) {
      if (bodyPlaceholder) bodyPlaceholder.style.visibility = "visible";
      if (timeEl) timeEl.textContent = "Instagram";
      buildProgressBars(1);
      updateProgressBars(0);
      return;
    }

    const story = stories[index];
    if (bodyPlaceholder) bodyPlaceholder.style.visibility = "hidden";
    if (timeEl) timeEl.textContent = formatTimeAgo(story.timestamp);
    updateProgressBars(0);

    if (story.media_type === "VIDEO") {
      const video = document.createElement("video");
      video.className = "sc-media";
      video.src = story.media_url;
      if (story.thumbnail_url) video.poster = story.thumbnail_url;
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.addEventListener("timeupdate", () => {
        if (video.duration) {
          updateProgressBars((video.currentTime / video.duration) * 100);
        }
      });
      video.addEventListener("ended", nextStory);
      card.prepend(video);
      if (!isPaused) video.play().catch(() => {});
    } else {
      const img = document.createElement("img");
      img.className = "sc-media";
      img.src = story.media_url;
      img.alt = "Payless Moving & Deliveries live story";
      card.prepend(img);
      startPhotoTicker();
    }
  }

  function nextStory() {
    if (!stories.length) return;
    currentIndex = (currentIndex + 1) % stories.length;
    renderSlide(currentIndex);
  }

  function prevStory() {
    if (!stories.length) return;
    currentIndex = (currentIndex - 1 + stories.length) % stories.length;
    renderSlide(currentIndex);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? "▶" : "❚❚";
      const vid = card.querySelector("video.sc-media");
      if (vid) isPaused ? vid.pause() : vid.play().catch(() => {});
    });
  }

  card.addEventListener("click", (e) => {
    if (!stories.length || e.target.closest("a, button")) return;
    const rect = card.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.35) prevStory();
    else nextStory();
  });

  async function loadLiveStories() {
    try {
      const res = await fetch(ENDPOINT);
      if (!res.ok) return;
      const data = await res.json();
      const incoming = Array.isArray(data.stories) ? data.stories : [];

      const prevIds = stories.map((s) => s.id).join(",");
      const nextIds = incoming.map((s) => s.id).join(",");
      if (prevIds === nextIds && stories.length > 0) return;

      stories = incoming;
      currentIndex = 0;
      buildProgressBars(stories.length);
      renderSlide(0);
    } catch (err) {
      console.error("Payless Stories fetch error:", err);
    }
  }

  loadLiveStories();
  setInterval(loadLiveStories, 3 * 60 * 1000);
})();

(() => {
  const ENDPOINT = window.location.hostname.includes("netlify.app")
    ? "/.netlify/functions/stories"
    : "/stories.php";

  const card =
    document.querySelector('.sc-card[data-pos="center"]') ||
    document.querySelector(".sc-card");
  if (!card) return;

  const progressRow = card.querySelector(".sc-progress-row");
  const bodyPlaceholder = card.querySelector(".sc-body");
  const timeEl = card.querySelector(".sc-time");
  const pauseBtn = card.querySelector(".sc-icon-btn");

  let stories = [];
  let currentIndex = 0;
  let isPaused = false;
  let timerId = null;
  let elapsed = 0;
  let lastTick = 0;
  const PHOTO_DURATION = 5000;

  function formatTimeAgo(isoString) {
    if (!isoString) return "";
    const diffHrs = Math.max(
      1,
      Math.floor((Date.now() - new Date(isoString).getTime()) / 3600000)
    );
    return diffHrs < 24 ? `${diffHrs}h` : "1d";
  }

  function clearMedia() {
    card.querySelectorAll(".sc-media").forEach((el) => el.remove());
  }

  function buildProgressBars(count) {
    if (!progressRow) return;
    progressRow.style.gridTemplateColumns = `repeat(${Math.max(1, count)}, 1fr)`;
    progressRow.innerHTML = Array.from({ length: Math.max(1, count) })
      .map(
        (_, i) => `
        <div class="sc-progress-track" data-seg="${i}">
          <div class="sc-progress-fill"></div>
        </div>`
      )
      .join("");
  }

  function updateProgressBars(pct) {
    if (!progressRow) return;
    const tracks = progressRow.querySelectorAll(".sc-progress-track");
    tracks.forEach((track, i) => {
      const fill = track.querySelector(".sc-progress-fill");
      track.classList.toggle("done", i < currentIndex);
      if (i < currentIndex) fill.style.width = "100%";
      else if (i === currentIndex) fill.style.width = `${Math.min(100, pct)}%`;
      else fill.style.width = "0%";
    });
  }

  function stopTicker() {
    if (timerId) {
      cancelAnimationFrame(timerId);
      timerId = null;
    }
  }

  function startPhotoTicker() {
    stopTicker();
    lastTick = performance.now();
    function tick(now) {
      if (!isPaused) {
        elapsed += now - lastTick;
        const pct = (elapsed / PHOTO_DURATION) * 100;
        updateProgressBars(pct);
        if (elapsed >= PHOTO_DURATION) {
          nextStory();
          return;
        }
      }
      lastTick = now;
      timerId = requestAnimationFrame(tick);
    }
    timerId = requestAnimationFrame(tick);
  }

  function renderSlide(index) {
    stopTicker();
    clearMedia();
    elapsed = 0;

    if (!stories.length) {
      if (bodyPlaceholder) bodyPlaceholder.style.visibility = "visible";
      if (timeEl) timeEl.textContent = "Instagram";
      buildProgressBars(1);
      updateProgressBars(0);
      return;
    }

    const story = stories[index];
    if (bodyPlaceholder) bodyPlaceholder.style.visibility = "hidden";
    if (timeEl) timeEl.textContent = formatTimeAgo(story.timestamp);
    updateProgressBars(0);

    if (story.media_type === "VIDEO") {
      const video = document.createElement("video");
      video.className = "sc-media";
      video.src = story.media_url;
      if (story.thumbnail_url) video.poster = story.thumbnail_url;
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.addEventListener("timeupdate", () => {
        if (video.duration) {
          updateProgressBars((video.currentTime / video.duration) * 100);
        }
      });
      video.addEventListener("ended", nextStory);
      card.prepend(video);
      if (!isPaused) video.play().catch(() => {});
    } else {
      const img = document.createElement("img");
      img.className = "sc-media";
      img.src = story.media_url;
      img.alt = "Payless Moving & Deliveries live story";
      card.prepend(img);
      startPhotoTicker();
    }
  }

  function nextStory() {
    if (!stories.length) return;
    currentIndex = (currentIndex + 1) % stories.length;
    renderSlide(currentIndex);
  }

  function prevStory() {
    if (!stories.length) return;
    currentIndex = (currentIndex - 1 + stories.length) % stories.length;
    renderSlide(currentIndex);
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? "▶" : "❚❚";
      const vid = card.querySelector("video.sc-media");
      if (vid) isPaused ? vid.pause() : vid.play().catch(() => {});
    });
  }

  card.addEventListener("click", (e) => {
    if (!stories.length || e.target.closest("a, button")) return;
    const rect = card.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width * 0.35) prevStory();
    else nextStory();
  });

  async function loadLiveStories() {
    try {
      const res = await fetch(ENDPOINT);
      if (!res.ok) return;
      const data = await res.json();
      const incoming = Array.isArray(data.stories) ? data.stories : [];

      const prevIds = stories.map((s) => s.id).join(",");
      const nextIds = incoming.map((s) => s.id).join(",");
      if (prevIds === nextIds && stories.length > 0) return;

      stories = incoming;
      currentIndex = 0;
      buildProgressBars(stories.length);
      renderSlide(0);
    } catch (err) {
      console.error("Payless Stories fetch error:", err);
    }
  }

  loadLiveStories();
  setInterval(loadLiveStories, 3 * 60 * 1000);
})();
