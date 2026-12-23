"use strict";

(() => {
  // =====================================
  // 1. عناصر اصلی صفحه
  // =====================================

  const profileName = document.querySelector(".profile-info h1");
  const profilePhone = document.querySelector(".profile-info p");
  const avatarText = document.querySelector(".profile-avatar span");
  const avatarButton = document.querySelector(".edit-avatar");

  const logoutButton = document.querySelector("#logout-btn");

  const settingItems = document.querySelectorAll(".setting-item");

  // =====================================
  // 2. اطلاعات پیش‌فرض پروفایل
  // =====================================

  const defaultProfile = {
    name: "آرتین منصوری",
    phone: "09121234567",
    email: "",
    avatar: "",
  };

  let profile = loadProfile();

  // =====================================
  // 3. دریافت اطلاعات ذخیره‌شده
  // =====================================

  function loadProfile() {
    try {
      const savedProfile = localStorage.getItem("routineUpProfile");

      if (!savedProfile) {
        return { ...defaultProfile };
      }

      const parsedProfile = JSON.parse(savedProfile);

      return {
        ...defaultProfile,
        ...parsedProfile,
      };
    } catch (error) {
      console.error("خطا در دریافت اطلاعات پروفایل:", error);
      return { ...defaultProfile };
    }
  }

  // =====================================
  // 4. ذخیره اطلاعات پروفایل
  // =====================================

  function saveProfile() {
    try {
      localStorage.setItem("routineUpProfile", JSON.stringify(profile));

      return true;
    } catch (error) {
      console.error("خطا در ذخیره اطلاعات:", error);
      alert("ذخیره اطلاعات انجام نشد.");
      return false;
    }
  }

  // =====================================
  // 5. نمایش اطلاعات پروفایل
  // =====================================

  function renderProfile() {
    profileName.textContent = profile.name;
    profilePhone.textContent = formatPhone(profile.phone);

    avatarText.textContent = profile.name.trim().charAt(0) || "آ";

    // نمایش تصویر پروفایل
    if (profile.avatar) {
      avatarText.style.display = "none";

      let avatarImage = document.querySelector(".avatar-image");

      if (!avatarImage) {
        avatarImage = document.createElement("img");
        avatarImage.className = "avatar-image";
        avatarImage.alt = "تصویر پروفایل";

        document.querySelector(".profile-avatar").prepend(avatarImage);
      }

      avatarImage.src = profile.avatar;
    } else {
      avatarText.style.display = "block";

      document.querySelector(".avatar-image")?.remove();
    }

    // نمایش ایمیل
    const emailItem = [...settingItems].find((item) =>
      item.querySelector("h3")?.textContent.includes("ایمیل"),
    );

    if (emailItem) {
      emailItem.querySelector("p").textContent =
        profile.email || "ثبت نشده است";
    }

    // نمایش نام و شماره در تنظیمات
    const nameItem = [...settingItems].find((item) =>
      item.querySelector("h3")?.textContent.includes("نام و نام"),
    );

    const phoneItem = [...settingItems].find((item) =>
      item.querySelector("h3")?.textContent.includes("شماره موبایل"),
    );

    if (nameItem) {
      nameItem.querySelector("p").textContent = profile.name;
    }

    if (phoneItem) {
      phoneItem.querySelector("p").textContent = formatPhone(profile.phone);
    }
  }

  // =====================================
  // 6. قالب‌بندی شماره موبایل
  // =====================================

  function formatPhone(phone) {
    const digits = String(phone).replace(/\D/g, "");

    if (digits.length === 11) {
      return digits.replace(/^(\d{4})(\d{3})(\d{4})$/, "$1 $2 $3");
    }

    return digits;
  }

  // =====================================
  // 7. ایجاد ورودی ویرایش
  // =====================================

  function editField(title, currentValue, type = "text") {
    const newValue = prompt(`مقدار جدید ${title} را وارد کنید:`, currentValue);

    if (newValue === null) return null;

    const value = newValue.trim();

    if (!value) {
      alert("این فیلد نمی‌تواند خالی باشد.");
      return null;
    }

    if (type === "phone") {
      const phone = value.replace(/\s/g, "");

      if (!/^09\d{9}$/.test(phone)) {
        alert("شماره موبایل باید با 09 شروع شود و 11 رقم باشد.");
        return null;
      }

      return phone;
    }

    if (type === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        alert("لطفاً یک آدرس ایمیل معتبر وارد کنید.");
        return null;
      }
    }

    if (type === "name" && value.length < 3) {
      alert("نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.");
      return null;
    }

    return value;
  }

  // =====================================
  // 8. ویرایش اطلاعات شخصی
  // =====================================

  function handleSettingClick(event) {
    event.preventDefault();

    const item = event.currentTarget;
    const title = item.querySelector("h3")?.textContent || "";

    if (title.includes("نام و نام")) {
      const value = editField("نام و نام خانوادگی", profile.name, "name");

      if (value !== null) {
        profile.name = value;

        if (saveProfile()) renderProfile();
      }
    } else if (title.includes("شماره موبایل")) {
      const value = editField("شماره موبایل", profile.phone, "phone");

      if (value !== null) {
        profile.phone = value;

        if (saveProfile()) renderProfile();
      }
    } else if (title.includes("ایمیل")) {
      const newEmail = prompt("آدرس ایمیل جدید را وارد کنید:", profile.email);

      if (newEmail === null) return;

      if (newEmail.trim() === "") {
        profile.email = "";

        if (saveProfile()) renderProfile();

        return;
      }

      const value = editField("ایمیل", newEmail, "email");

      if (value !== null) {
        profile.email = value;

        if (saveProfile()) renderProfile();
      }
    } else if (title.includes("اعلان‌ها")) {
      handleNotifications();
    } else if (title.includes("ظاهر برنامه")) {
      handleAppearance();
    } else if (title.includes("راهنمای استفاده")) {
      showHelp();
    } else if (title.includes("پشتیبانی")) {
      contactSupport();
    }
  }

  // =====================================
  // 9. تغییر تصویر پروفایل
  // =====================================

  function changeAvatar() {
    const fileInput = document.createElement("input");

    fileInput.type = "file";
    fileInput.accept = "image/png, image/jpeg, image/webp";

    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];

      if (!file) return;

      if (!file.type.startsWith("image/")) {
        alert("فایل انتخاب‌شده تصویر نیست.");
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert("حجم تصویر نباید بیشتر از ۲ مگابایت باشد.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        profile.avatar = reader.result;

        if (saveProfile()) renderProfile();
      };

      reader.readAsDataURL(file);
    });

    fileInput.click();
  }

  // =====================================
  // 10. مدیریت اعلان‌ها
  // =====================================

  function handleNotifications() {
    const enabled = localStorage.getItem("routineUpNotifications") === "true";

    const result = confirm(
      enabled
        ? "اعلان‌ها فعال هستند. آیا می‌خواهید آن‌ها را غیرفعال کنید؟"
        : "آیا می‌خواهید اعلان‌های برنامه را فعال کنید؟",
    );

    if (!result) return;

    localStorage.setItem("routineUpNotifications", String(!enabled));

    alert(!enabled ? "تنظیم اعلان‌ها فعال شد." : "تنظیم اعلان‌ها غیرفعال شد.");
  }

  // =====================================
  // 11. تنظیمات ظاهر برنامه
  // =====================================

  function handleAppearance() {
    const currentTheme = localStorage.getItem("routineUpTheme") || "dark";

    const newTheme = confirm(
      "برای تغییر به حالت روشن OK را بزنید؛ برای حالت تاریک Cancel را انتخاب کنید.",
    )
      ? "light"
      : "dark";

    localStorage.setItem("routineUpTheme", newTheme);

    document.documentElement.dataset.theme = newTheme;

    alert(
      newTheme === "light" ? "حالت روشن انتخاب شد." : "حالت تاریک انتخاب شد.",
    );
  }

  // =====================================
  // 12. راهنمای استفاده
  // =====================================

  function showHelp() {
    alert(
      "راهنمای روتین آپ\n\n" +
        "۱. در صفحه اصلی روتین‌های خود را بسازید.\n" +
        "۲. فعالیت‌های روزانه خود را ثبت کنید.\n" +
        "۳. از بخش زنده فعالیت‌ها را دنبال کنید.\n" +
        "۴. از مربی هوشمند برای برنامه‌ریزی کمک بگیرید.\n" +
        "۵. در بخش پروفایل اطلاعات حساب خود را مدیریت کنید.",
    );
  }

  // =====================================
  // 13. ارتباط با پشتیبانی
  // =====================================

  function contactSupport() {
    const subject = encodeURIComponent("درخواست پشتیبانی روتین آپ");

    window.location.href = `mailto:support@routineup.ir?subject=${subject}`;
  }

  // =====================================
  // 14. خروج از حساب کاربری
  // =====================================

  function logout() {
    const confirmed = confirm(
      "آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟",
    );

    if (!confirmed) return;

    // در نسخه واقعی، این قسمت باید توکن ورود را حذف کند.
    // اطلاعات پروفایل را برای ورود بعدی پاک نمی‌کنیم.

    window.location.href = "login.html";
  }

  // =====================================
  // 15. اتصال رویدادها
  // =====================================

  settingItems.forEach((item) => {
    item.addEventListener("click", handleSettingClick);
  });

  avatarButton.addEventListener("click", changeAvatar);

  logoutButton.addEventListener("click", logout);

  // =====================================
  // 16. اجرای اولیه
  // =====================================

  renderProfile();
})();
