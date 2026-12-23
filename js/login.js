const phoneForm = document.querySelector("#phone-form");
const otpForm = document.querySelector("#otp-form");

const phoneInput = document.querySelector("#phone");
const otpInput = document.querySelector("#otp");

const backButton = document.querySelector("#back-to-phone");

// تبدیل اعداد فارسی و عربی به انگلیسی
function convertToEnglishNumbers(value) {
  const persianNumbers = "۰۱۲۳۴۵۶۷۸۹";
  const arabicNumbers = "٠١٢٣٤٥٦٧٨٩";

  return value
    .replace(/[۰-۹]/g, (number) => persianNumbers.indexOf(number))
    .replace(/[٠-٩]/g, (number) => arabicNumbers.indexOf(number));
}

// کنترل شماره موبایل
phoneInput.addEventListener("input", function () {
  let phone = convertToEnglishNumbers(this.value);

  phone = phone.replace(/[^0-9]/g, "");

  this.value = phone.slice(0, 11);
});

// مرحله اول: ثبت شماره موبایل
phoneForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const phone = phoneInput.value.trim();

  if (!/^09[0-9]{9}$/.test(phone)) {
    phoneInput.setCustomValidity(
      "شماره موبایل باید با 09 شروع شود و 11 رقم باشد.",
    );

    phoneInput.reportValidity();
    return;
  }

  phoneInput.setCustomValidity("");

  // مخفی کردن فرم شماره موبایل
  phoneForm.hidden = true;

  // نمایش فرم کد تأیید
  otpForm.hidden = false;

  // قرار دادن تمرکز روی ورودی کد
  otpInput.focus();
});

// تبدیل و محدود کردن کد تأیید
otpInput.addEventListener("input", function () {
  let code = convertToEnglishNumbers(this.value);

  code = code.replace(/[^0-9]/g, "");

  this.value = code.slice(0, 4);
});

// مرحله دوم: بررسی کد آزمایشی
otpForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const code = otpInput.value.trim();

  if (!/^[0-9]{4}$/.test(code)) {
    alert("لطفاً کد تأیید چهاررقمی را وارد کن.");
    return;
  }

  // کد آزمایشی برای تست
  if (code === "1234") {
    alert("ورود آزمایشی موفق بود!");

    // بعداً ورود واقعی کاربر را پیاده‌سازی می‌کنیم.
  } else {
    alert("کد تأیید اشتباه است.");
  }
});

// برگشت برای تغییر شماره موبایل
backButton.addEventListener("click", function () {
  otpForm.hidden = true;
  phoneForm.hidden = false;

  otpInput.value = "";
  phoneInput.focus();
});
