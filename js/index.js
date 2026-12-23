function updateDateTime() {
  const now = new Date();

  // تاریخ شمسی
  const date = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  // ساعت زنده
  const time = new Intl.DateTimeFormat("fa-IR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  document.querySelector("#current-date").textContent = date;
  document.querySelector("#current-time").textContent = time;
}

// اجرای اولیه
updateDateTime();

// به‌روزرسانی هر ثانیه
setInterval(updateDateTime, 1000);
