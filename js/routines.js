(() => {
  "use strict";

  // =====================================
  // 1. ELEMENTS
  // =====================================

  const openButton = document.querySelector("#open-routine-modal");
  const modal = document.querySelector("#routine-modal");
  const closeButton = document.querySelector("#routine-modal-close");

  const routineForm = document.querySelector("#routine-form");
  const routineName = document.querySelector("#routine-name");
  const cancelButton = document.querySelector("#cancel-routine");
  const feedback = document.querySelector("#routine-feedback");

  const routineList = document.querySelector("#routine-list");
  const routineCount = document.querySelector("#routine-count");

  const weeklyDays = document.querySelector("#weekly-days");

  const typeInputs = document.querySelectorAll('input[name="routine-type"]');

  const dayInputs = document.querySelectorAll('input[name="week-days"]');

  const requiredElements = [
    openButton,
    modal,
    closeButton,
    routineForm,
    routineName,
    cancelButton,
    feedback,
    routineList,
    routineCount,
    weeklyDays,
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("خطا: عناصر موردنیاز روتین در HTML پیدا نشدند.");
    return;
  }

  // =====================================
  // 2. SETTINGS
  // =====================================

  const STORAGE_KEY = "routineUp.routines.v1";

  const WEEK_DAYS = [
    { name: "شنبه", value: 6 },
    { name: "یکشنبه", value: 0 },
    { name: "دوشنبه", value: 1 },
    { name: "سه‌شنبه", value: 2 },
    { name: "چهارشنبه", value: 3 },
    { name: "پنجشنبه", value: 4 },
    { name: "جمعه", value: 5 },
  ];

  let routines = loadRoutines();
  let lastFocusedElement = null;

  // =====================================
  // 3. HELPER FUNCTIONS
  // =====================================

  function createId() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function toPersianDigits(value) {
    return String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
  }

  function getDayName(value) {
    const day = WEEK_DAYS.find((item) => item.value === Number(value));

    return day ? day.name : "";
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  // =====================================
  // 4. LOCAL STORAGE
  // =====================================

  function loadRoutines() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const data = JSON.parse(saved);

      if (!Array.isArray(data)) return [];

      return data
        .filter((routine) => routine && typeof routine.name === "string")
        .map((routine) => ({
          ...routine,
          id: routine.id || createId(),
          type: routine.type === "weekly" ? "weekly" : "daily",
          days: Array.isArray(routine.days)
            ? routine.days
                .map(Number)
                .filter((day) => WEEK_DAYS.some((item) => item.value === day))
            : [],
          createdAt: routine.createdAt || new Date().toISOString(),
        }));
    } catch (error) {
      console.error("خطا در خواندن روتین‌ها:", error);
      return [];
    }
  }

  function saveRoutines() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(routines));

      return true;
    } catch (error) {
      console.error("خطا در ذخیره روتین‌ها:", error);

      alert("ذخیره روتین انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.");

      return false;
    }
  }

  // =====================================
  // 5. FEEDBACK
  // =====================================

  function showFeedback(message, success = false) {
    feedback.textContent = message;

    feedback.style.color = success ? "var(--gold)" : "#d99b9b";
  }

  function clearFeedback() {
    feedback.textContent = "";
    feedback.style.color = "";
  }

  // =====================================
  // 6. WEEKLY DAYS
  // =====================================

  function updateWeekDaysVisibility() {
    const selectedType = routineForm.querySelector(
      'input[name="routine-type"]:checked',
    );

    const isWeekly = selectedType?.value === "weekly";

    weeklyDays.hidden = !isWeekly;

    if (!isWeekly) {
      dayInputs.forEach((input) => {
        input.checked = false;
      });
    }
  }

  typeInputs.forEach((input) => {
    input.addEventListener("change", () => {
      clearFeedback();
      updateWeekDaysVisibility();
    });
  });

  // =====================================
  // 7. MODAL
  // =====================================

  function openRoutineModal() {
    lastFocusedElement = document.activeElement;

    routineForm.reset();

    clearFeedback();
    updateWeekDaysVisibility();

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

    routineName.focus();
  }

  function closeRoutineModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");

    routineForm.reset();

    clearFeedback();
    updateWeekDaysVisibility();

    if (lastFocusedElement?.focus) {
      lastFocusedElement.focus();
    } else {
      openButton.focus();
    }
  }

  openButton.addEventListener("click", openRoutineModal);

  closeButton.addEventListener("click", closeRoutineModal);

  cancelButton.addEventListener("click", closeRoutineModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeRoutineModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
      closeRoutineModal();
    }
  });

  // =====================================
  // 8. CREATE ROUTINE
  // =====================================

  routineForm.addEventListener("submit", (event) => {
    event.preventDefault();

    clearFeedback();

    const name = routineName.value.trim();

    if (!name) {
      showFeedback("لطفاً نام روتین را وارد کن.");
      routineName.focus();
      return;
    }

    const selectedType = routineForm.querySelector(
      'input[name="routine-type"]:checked',
    );

    if (!selectedType) {
      showFeedback("نوع روتین را انتخاب کن.");
      return;
    }

    const type = selectedType.value;

    let selectedDays = [];

    if (type === "weekly") {
      selectedDays = [...dayInputs]
        .filter((input) => input.checked)
        .map((input) => Number(input.value));

      if (selectedDays.length === 0) {
        showFeedback("حداقل یک روز از هفته را انتخاب کن.");
        return;
      }
    }

    const newRoutine = {
      id: createId(),
      name,
      type,
      days: selectedDays,
      createdAt: new Date().toISOString(),
    };

    routines.push(newRoutine);

    if (!saveRoutines()) {
      routines.pop();
      return;
    }

    renderRoutines();

    closeRoutineModal();

    showTemporaryMessage("روتین با موفقیت ذخیره شد.");
  });

  // =====================================
  // 9. TEMPORARY MESSAGE
  // =====================================

  function showTemporaryMessage(message) {
    const oldMessage = document.querySelector(".routine-success-message");

    oldMessage?.remove();

    const messageBox = createElement("div", "routine-success-message", message);

    messageBox.setAttribute("role", "status");

    document.body.appendChild(messageBox);

    setTimeout(() => {
      messageBox.remove();
    }, 2500);
  }

  // =====================================
  // 10. ROUTINE CARD
  // =====================================

  function createRoutineCard(routine) {
    const card = createElement("article", "routine-card");

    // عنوان کارت
    const header = createElement("div", "routine-card-header");

    const titleGroup = createElement("div", "routine-card-title");

    const title = createElement("h3", "", routine.name);

    const badge = createElement(
      "span",
      "routine-type-badge",
      routine.type === "daily" ? "روتین روزانه" : "روتین هفتگی",
    );

    titleGroup.append(title, badge);

    // دکمه حذف
    const deleteButton = createElement("button", "delete-routine", "حذف");

    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `حذف روتین ${routine.name}`);

    deleteButton.addEventListener("click", () => {
      deleteRoutine(routine.id);
    });

    header.append(titleGroup, deleteButton);

    card.appendChild(header);

    // نمایش روزهای هفتگی
    if (routine.type === "weekly") {
      const daysContainer = createElement("div", "routine-card-days");

      WEEK_DAYS.forEach((day) => {
        if (routine.days.includes(day.value)) {
          const dayLabel = createElement("span", "routine-day", day.name);

          daysContainer.appendChild(dayLabel);
        }
      });

      card.appendChild(daysContainer);
    }

    // توضیحات
    const info = createElement(
      "p",
      "routine-card-info",
      routine.type === "daily"
        ? "این روتین هر روز تکرار می‌شود."
        : `${toPersianDigits(routine.days.length)} روز در هفته انتخاب شده است.`,
    );

    card.appendChild(info);

    return card;
  }

  // =====================================
  // 11. DELETE ROUTINE
  // =====================================

  function deleteRoutine(routineId) {
    const routine = routines.find((item) => item.id === routineId);

    if (!routine) return;

    const accepted = window.confirm(
      `آیا از حذف روتین «${routine.name}» مطمئنی؟`,
    );

    if (!accepted) return;

    const previousRoutines = [...routines];

    routines = routines.filter((item) => item.id !== routineId);

    if (!saveRoutines()) {
      routines = previousRoutines;
      return;
    }

    renderRoutines();

    if (routines.length === 0) {
      showTemporaryMessage("آخرین روتین حذف شد.");
    }
  }

  // =====================================
  // 12. EMPTY STATE
  // =====================================

  function renderEmptyState() {
    const emptyState = createElement("div", "routine-empty-state");

    const message = createElement(
      "p",
      "",
      "برای امروز روتینی ندارید. اولین روتینت را ایجاد کن.",
    );

    emptyState.appendChild(message);

    return emptyState;
  }

  // =====================================
  // 13. RENDER ROUTINES
  // =====================================

  function renderRoutines() {
    routineList.replaceChildren();

    routineCount.textContent = `${toPersianDigits(routines.length)} برنامه`;

    if (routines.length === 0) {
      routineList.appendChild(renderEmptyState());

      return;
    }

    routines.forEach((routine) => {
      const card = createRoutineCard(routine);

      routineList.appendChild(card);
    });
  }

  // =====================================
  // 14. INITIALIZE
  // =====================================

  updateWeekDaysVisibility();

  renderRoutines();
})();
