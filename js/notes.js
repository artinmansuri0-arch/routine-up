"use strict";

(() => {
  // =====================================
  // 1. دریافت عناصر HTML
  // =====================================

  const newNoteButton = document.querySelector("#new-note-btn");
  const noteModal = document.querySelector("#note-modal");
  const modalClose = document.querySelector("#modal-close");
  const cancelNoteButton = document.querySelector("#cancel-note");

  const noteForm = document.querySelector("#note-form");
  const noteTitleInput = document.querySelector("#note-title");
  const noteContentInput = document.querySelector("#note-content");

  const noteFeedback = document.querySelector("#note-feedback");
  const notesList = document.querySelector("#notes-list");

  const modalTitle = document.querySelector("#note-modal-title");
  const saveButton = document.querySelector("#save-note-btn");

  // بررسی وجود عناصر ضروری
  const requiredElements = [
    newNoteButton,
    noteModal,
    modalClose,
    cancelNoteButton,
    noteForm,
    noteTitleInput,
    noteContentInput,
    noteFeedback,
    notesList,
    modalTitle,
    saveButton,
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("خطا: یکی از عناصر ضروری صفحه یادداشت‌ها در HTML پیدا نشد.");
    return;
  }

  // =====================================
  // 2. تنظیمات اولیه
  // =====================================

  const STORAGE_KEY = "routineUp.notes.v1";

  let notes = loadNotes();
  let editingNoteId = null;

  // =====================================
  // 3. دریافت یادداشت‌های ذخیره‌شده
  // =====================================

  function loadNotes() {
    try {
      const savedNotes = localStorage.getItem(STORAGE_KEY);

      if (!savedNotes) {
        return [];
      }

      const parsedNotes = JSON.parse(savedNotes);

      if (!Array.isArray(parsedNotes)) {
        return [];
      }

      return parsedNotes.filter((note) => {
        return (
          note &&
          typeof note.id === "string" &&
          typeof note.title === "string" &&
          typeof note.content === "string" &&
          typeof note.createdAt === "string"
        );
      });
    } catch (error) {
      console.error("خطا در دریافت یادداشت‌ها:", error);
      return [];
    }
  }

  // =====================================
  // 4. ذخیره یادداشت‌ها
  // =====================================

  function saveNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));

      return true;
    } catch (error) {
      console.error("خطا در ذخیره یادداشت‌ها:", error);

      showFeedback("ذخیره یادداشت انجام نشد. فضای مرورگر را بررسی کن.");

      return false;
    }
  }

  // =====================================
  // 5. تبدیل تاریخ به فارسی
  // =====================================

  function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "تاریخ نامشخص";
    }

    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  // =====================================
  // 6. نمایش پیام خطا
  // =====================================

  function showFeedback(message = "") {
    noteFeedback.textContent = message;
  }

  // =====================================
  // 7. باز کردن پنجره یادداشت
  // =====================================

  function openModal(note = null) {
    noteForm.reset();
    showFeedback();

    if (note) {
      editingNoteId = note.id;

      modalTitle.textContent = "ویرایش یادداشت";
      saveButton.textContent = "ذخیره تغییرات";

      noteTitleInput.value = note.title;
      noteContentInput.value = note.content;
    } else {
      editingNoteId = null;

      modalTitle.textContent = "یادداشت جدید";
      saveButton.textContent = "ذخیره یادداشت";
    }

    noteModal.classList.add("open");
    noteModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    noteTitleInput.focus();
  }

  // =====================================
  // 8. بستن پنجره یادداشت
  // =====================================

  function closeModal() {
    noteModal.classList.remove("open");
    noteModal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    noteForm.reset();
    showFeedback();

    editingNoteId = null;
  }

  // =====================================
  // 9. ساخت عناصر HTML
  // =====================================

  function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text) {
      element.textContent = text;
    }

    return element;
  }

  // =====================================
  // 10. ساخت دکمه‌های عملیات
  // =====================================

  function createActionButton(action, label, icon) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "note-action";
    button.dataset.action = action;

    if (action === "delete") {
      button.classList.add("delete");
    }

    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = icon;

    return button;
  }

  // =====================================
  // 11. نمایش پیام نبود یادداشت
  // =====================================

  function renderEmptyState() {
    const emptyState = createElement("div", "empty-state");

    const icon = document.createElement("svg");

    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");

    icon.innerHTML = `
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <path d="M14 2v6h6M8 13h8M8 17h5"></path>
      <path d="m16 16 4-4 2 2-4 4-2 .5z"></path>
    `;

    const title = createElement("h2", "", "هنوز یادداشتی نداری");

    const description = createElement(
      "p",
      "",
      "اولین یادداشتت را بنویس و اینجا ذخیره کن.",
    );

    emptyState.append(icon, title, description);

    notesList.appendChild(emptyState);
  }

  // =====================================
  // 12. ساخت کارت یادداشت
  // =====================================

  function createNoteCard(note) {
    const card = createElement("article", "note-card");

    card.dataset.id = note.id;

    const header = createElement("div", "note-card-header");

    const title = createElement("h2", "note-card-title", note.title);

    const content = createElement("p", "note-card-content", note.content);

    const footer = createElement("div", "note-card-footer");

    const date = createElement(
      "span",
      "note-date",
      "آخرین ویرایش: " + formatDate(note.updatedAt || note.createdAt),
    );

    const actions = createElement("div", "note-actions");

    const editIcon = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20h9"></path>
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"></path>
      </svg>
    `;

    const deleteIcon = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"></path>
        <path d="M10 11v5M14 11v5"></path>
      </svg>
    `;

    const editButton = createActionButton("edit", "ویرایش یادداشت", editIcon);

    const deleteButton = createActionButton(
      "delete",
      "حذف یادداشت",
      deleteIcon,
    );

    header.appendChild(title);
    actions.append(editButton, deleteButton);
    footer.append(date, actions);

    card.append(header, content, footer);

    return card;
  }

  // =====================================
  // 13. نمایش یادداشت‌ها
  // =====================================

  function renderNotes() {
    notesList.replaceChildren();

    // مرتب‌سازی از جدیدترین به قدیمی‌ترین
    const sortedNotes = [...notes].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt).getTime();

      const dateB = new Date(b.updatedAt || b.createdAt).getTime();

      return dateB - dateA;
    });

    // اگر هیچ یادداشتی وجود ندارد
    if (sortedNotes.length === 0) {
      renderEmptyState();
      return;
    }

    // نمایش کارت‌های یادداشت
    sortedNotes.forEach((note) => {
      notesList.appendChild(createNoteCard(note));
    });
  }

  // =====================================
  // 14. ذخیره و ویرایش یادداشت
  // =====================================

  noteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();

    if (!title || !content) {
      showFeedback("لطفاً عنوان و متن یادداشت را وارد کن.");

      return;
    }

    const now = new Date().toISOString();

    // ویرایش یادداشت قبلی
    if (editingNoteId) {
      const note = notes.find((item) => item.id === editingNoteId);

      if (!note) {
        showFeedback("یادداشت موردنظر پیدا نشد.");
        return;
      }

      note.title = title;
      note.content = content;
      note.updatedAt = now;
    } else {
      // ایجاد یادداشت جدید
      const newNote = {
        id:
          typeof crypto !== "undefined" &&
          typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,

        title,
        content,
        createdAt: now,
        updatedAt: now,
      };

      notes.push(newNote);
    }

    // ذخیره در مرورگر
    if (!saveNotes()) {
      notes = loadNotes();
      return;
    }

    closeModal();
    renderNotes();
  });

  // =====================================
  // 15. ویرایش و حذف یادداشت‌ها
  // =====================================

  notesList.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const card = actionButton.closest(".note-card");

    if (!card) return;

    const noteId = card.dataset.id;

    const note = notes.find((item) => item.id === noteId);

    if (!note) return;

    const action = actionButton.dataset.action;

    // ویرایش
    if (action === "edit") {
      openModal(note);
      return;
    }

    // حذف
    if (action === "delete") {
      const confirmed = confirm(`یادداشت «${note.title}» حذف شود؟`);

      if (!confirmed) return;

      const previousNotes = notes;

      notes = notes.filter((item) => item.id !== noteId);

      if (!saveNotes()) {
        notes = previousNotes;
        return;
      }

      renderNotes();
    }
  });

  // =====================================
  // 16. مدیریت پنجره یادداشت
  // =====================================

  // باز کردن پنجره
  newNoteButton.addEventListener("click", () => {
    openModal();
  });

  // بستن با ضربدر
  modalClose.addEventListener("click", closeModal);

  // بستن با انصراف
  cancelNoteButton.addEventListener("click", closeModal);

  // بستن با کلیک روی فضای تاریک
  noteModal.addEventListener("click", (event) => {
    if (event.target === noteModal) {
      closeModal();
    }
  });

  // بستن با Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && noteModal.classList.contains("open")) {
      closeModal();
    }
  });

  // =====================================
  // 17. اجرای اولیه
  // =====================================

  renderNotes();
})();
