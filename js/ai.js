"use strict";

(() => {
  // ==========================================
  // 1. دریافت عناصر HTML
  // ==========================================

  const modeButtons = document.querySelectorAll(".mode-card");

  const chatModeTitle = document.querySelector("#chat-mode-title");
  const chatMessages = document.querySelector("#chat-messages");

  const chatForm = document.querySelector("#chat-form");
  const messageInput = document.querySelector("#message-input");
  const sendButton = document.querySelector("#send-btn");

  const newChatButton = document.querySelector("#new-chat-btn");

  const disclaimer = document.querySelector(".chat-disclaimer");

  // ==========================================
  // 2. تنظیمات اولیه
  // ==========================================

  const STORAGE_KEY = "routineUpSubscription";

  const modes = {
    coach: {
      title: "مربی شخصی",
      welcome:
        "خوش اومدی! من مربی شخصی روتین آپ هستم. می‌تونم در هدف‌گذاری، برنامه‌ریزی روزانه، ساخت عادت‌های خوب و مدیریت زمان کمکت کنم. دوست داری روی چه هدفی کار کنیم؟",
    },

    general: {
      title: "دستیار عمومی",
      welcome:
        "سلام! من دستیار هوشمند روتین آپ هستم. می‌تونی درباره موضوعات مختلف سؤال بپرسی، ایده بگیری، متن بنویسی یا برای حل مسائل روزمره از من کمک بخوای.",
    },
  };

  let currentMode = "coach";

  // ==========================================
  // 3. بررسی اشتراک PRO
  // ==========================================

  function checkProAccess() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "pro";
    } catch (error) {
      console.error("خطا در بررسی اشتراک:", error);
      return false;
    }
  }

  let isPro = checkProAccess();

  // ==========================================
  // 4. ایجاد پیام در محیط گفتگو
  // ==========================================

  function createMessage(type, message) {
    const messageElement = document.createElement("div");

    messageElement.className = type === "user" ? "user-message" : "ai-message";

    const avatar = document.createElement("div");

    avatar.className =
      type === "user" ? "message-avatar user-avatar" : "message-avatar";

    avatar.textContent = type === "user" ? "شما" : "AI";

    const content = document.createElement("div");
    content.className = "message-content";

    const name = document.createElement("strong");

    name.textContent = type === "user" ? "شما" : "دستیار روتین آپ";

    const paragraph = document.createElement("p");
    paragraph.textContent = message;

    content.append(name, paragraph);
    messageElement.append(avatar, content);

    return messageElement;
  }

  // ==========================================
  // 5. نمایش پیام خوشامدگویی
  // ==========================================

  function showWelcomeMessage() {
    chatMessages.replaceChildren();

    const welcomeMessage = createMessage("ai", modes[currentMode].welcome);

    chatMessages.append(welcomeMessage);
  }

  // ==========================================
  // 6. تغییر حالت هوش مصنوعی
  // ==========================================

  function changeMode(mode) {
    if (!modes[mode]) return;

    currentMode = mode;

    modeButtons.forEach((button) => {
      const isActive = button.dataset.mode === mode;

      button.classList.toggle("active", isActive);

      button.setAttribute("aria-pressed", String(isActive));
    });

    chatModeTitle.textContent = modes[mode].title;

    messageInput.placeholder =
      mode === "coach"
        ? "هدفت رو برای مربی شخصی بنویس..."
        : "سؤالت رو اینجا بنویس...";

    showWelcomeMessage();

    // تغییر حالت، گفتگوی قبلی را پاک می‌کند.
    // در مرحله اتصال بک‌اند، تاریخچه هر حالت جداگانه مدیریت می‌شود.
  }

  // ==========================================
  // 7. مدیریت دسترسی کاربران رایگان
  // ==========================================

  function createProLock() {
    if (document.querySelector("#ai-pro-lock")) return;

    const lockBox = document.createElement("div");

    lockBox.id = "ai-pro-lock";
    lockBox.className = "ai-pro-lock";

    const lockTitle = document.createElement("strong");
    lockTitle.textContent = "این قابلیت مخصوص کاربران PRO است.";

    const lockDescription = document.createElement("p");

    lockDescription.textContent =
      "برای گفتگو با مربی هوشمند و دستیار عمومی، اشتراک خود را ارتقا دهید.";

    const upgradeButton = document.createElement("a");

    upgradeButton.href = "pro.html";
    upgradeButton.className = "upgrade-ai-btn";
    upgradeButton.textContent = "مشاهده اشتراک‌های PRO";

    lockBox.append(lockTitle, lockDescription, upgradeButton);

    chatForm.before(lockBox);
  }

  function removeProLock() {
    document.querySelector("#ai-pro-lock")?.remove();
  }

  function updateAccess() {
    isPro = checkProAccess();

    if (isPro) {
      removeProLock();

      messageInput.disabled = false;
      sendButton.disabled = false;

      messageInput.placeholder =
        currentMode === "coach"
          ? "هدفت رو برای مربی شخصی بنویس..."
          : "سؤالت رو اینجا بنویس...";

      chatForm.classList.remove("locked");

      disclaimer.textContent =
        "پاسخ‌های هوش مصنوعی ممکن است همیشه دقیق نباشند.";
    } else {
      createProLock();

      messageInput.disabled = true;
      sendButton.disabled = true;

      messageInput.placeholder =
        "برای استفاده از هوش مصنوعی اشتراک PRO لازم است.";

      chatForm.classList.add("locked");

      disclaimer.textContent =
        "دسترسی به گفتگو فقط برای کاربران دارای اشتراک PRO فعال است.";
    }
  }

  // ==========================================
  // 8. شروع گفتگوی جدید
  // ==========================================

  function newChat() {
    if (!isPro) {
      window.location.href = "pro.html";
      return;
    }

    showWelcomeMessage();

    messageInput.value = "";
    messageInput.style.height = "auto";

    messageInput.focus();
  }

  // ==========================================
  // 9. مدیریت ارسال پیام
  // ==========================================

  function sendMessage(event) {
    event.preventDefault();

    if (!isPro) {
      updateAccess();
      return;
    }

    const message = messageInput.value.trim();

    if (!message) return;

    /*
      در این مرحله هنوز API و بک‌اند متصل نیستند.

      بنابراین پیام را ارسال نمی‌کنیم و
      پاسخ ساختگی هم تولید نمی‌کنیم.

      در مرحله بعد این قسمت به سرور Flask
      و OpenAI API متصل خواهد شد.
    */

    showConnectionNotice();
  }

  // ==========================================
  // 10. اطلاع‌رسانی وضعیت اتصال
  // ==========================================

  function showConnectionNotice() {
    let notice = document.querySelector("#ai-connection-notice");

    if (!notice) {
      notice = document.createElement("p");

      notice.id = "ai-connection-notice";
      notice.className = "ai-connection-notice";

      chatForm.after(notice);
    }

    notice.textContent =
      "رابط گفتگو آماده است؛ اتصال واقعی هوش مصنوعی در مرحله راه‌اندازی بک‌اند فعال خواهد شد.";
  }

  // ==========================================
  // 11. تنظیم ارتفاع خودکار کادر پیام
  // ==========================================

  function resizeTextarea() {
    messageInput.style.height = "auto";

    messageInput.style.height = Math.min(messageInput.scrollHeight, 160) + "px";
  }

  // ==========================================
  // 12. ارسال با Enter
  // ==========================================

  function handleKeyboard(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();

      if (chatForm.requestSubmit) {
        chatForm.requestSubmit();
      }
    }
  }

  // ==========================================
  // 13. اتصال رویدادها
  // ==========================================

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      changeMode(button.dataset.mode);
    });
  });

  chatForm.addEventListener("submit", sendMessage);

  newChatButton.addEventListener("click", newChat);

  messageInput.addEventListener("input", resizeTextarea);

  messageInput.addEventListener("keydown", handleKeyboard);

  // ==========================================
  // 14. اجرای اولیه
  // ==========================================

  changeMode("coach");

  updateAccess();
})();
