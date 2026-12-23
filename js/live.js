"use strict";

(() => {
  // =====================================
  // 1. دریافت عناصر HTML
  // =====================================

  const postForm = document.querySelector("#post-form");
  const postTitle = document.querySelector("#post-title");
  const postContent = document.querySelector("#post-content");
  const postCategory = document.querySelector("#post-category");
  const postInvite = document.querySelector("#post-invite");
  const postFeedback = document.querySelector("#post-feedback");
  const postsList = document.querySelector("#posts-list");
  const postCount = document.querySelector("#post-count");

  const requiredElements = [
    postForm,
    postTitle,
    postContent,
    postCategory,
    postInvite,
    postFeedback,
    postsList,
    postCount,
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("عناصر ضروری صفحه زنده در HTML پیدا نشدند.");
    return;
  }

  // =====================================
  // 2. تنظیمات و ذخیره‌سازی
  // =====================================

  const STORAGE_KEY = "routineUp.livePosts.v1";

  let posts = loadPosts();

  function loadPosts() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed.filter((post) => {
        return (
          post &&
          typeof post.id === "string" &&
          typeof post.title === "string" &&
          typeof post.content === "string" &&
          typeof post.category === "string" &&
          typeof post.createdAt === "string" &&
          typeof post.likes === "number" &&
          typeof post.joiners === "number" &&
          typeof post.invite === "boolean"
        );
      });
    } catch (error) {
      console.error("خطا در دریافت فعالیت‌ها:", error);
      return [];
    }
  }

  function savePosts() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
      return true;
    } catch (error) {
      console.error("خطا در ذخیره فعالیت‌ها:", error);
      showFeedback("ذخیره انجام نشد. فضای مرورگر را بررسی کن.");
      return false;
    }
  }

  function createId() {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  // =====================================
  // 3. ابزارهای کمکی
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

  function formatDate(dateValue) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "زمان نامشخص";
    }

    return new Intl.DateTimeFormat("fa-IR", {
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  function toPersianNumber(number) {
    return new Intl.NumberFormat("fa-IR").format(number);
  }

  function showFeedback(message = "") {
    postFeedback.textContent = message;
  }

  // =====================================
  // 4. انتشار فعالیت جدید
  // =====================================

  postForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = postTitle.value.trim();
    const content = postContent.value.trim();

    if (!title || !content) {
      showFeedback("عنوان و توضیحات فعالیت را وارد کن.");
      return;
    }

    const newPost = {
      id: createId(),
      author: "من",
      title,
      content,
      category: postCategory.value,
      invite: postInvite.checked,
      likes: 0,
      joiners: 0,
      liked: false,
      joined: false,
      createdAt: new Date().toISOString(),
      isMine: true,
    };

    posts.unshift(newPost);

    if (!savePosts()) {
      posts.shift();
      return;
    }

    postForm.reset();
    showFeedback("");
    renderPosts();
  });

  // =====================================
  // 5. ساخت دکمه‌های عملیات
  // =====================================

  function createActionButton(action, label, icon, text = "") {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "post-action";
    button.dataset.action = action;
    button.setAttribute("aria-label", label);

    const iconElement = document.createElement("span");
    iconElement.innerHTML = icon;

    const textElement = document.createElement("span");
    textElement.textContent = text;

    button.append(iconElement, textElement);

    return button;
  }

  // =====================================
  // 6. ساخت کارت فعالیت
  // =====================================

  function createPostCard(post) {
    const card = createElement("article", "post-card");
    card.dataset.id = post.id;

    // سربرگ کارت
    const header = createElement("div", "post-card-header");

    const avatar = createElement(
      "div",
      "post-avatar",
      post.author.trim().charAt(0),
    );

    const user = createElement("div", "post-user");

    const author = createElement("strong", "", post.author);

    const meta = createElement("span", "post-meta", formatDate(post.createdAt));

    const category = createElement("span", "post-category", post.category);

    user.append(author, meta);
    header.append(avatar, user, category);

    // متن فعالیت
    const title = createElement("h3", "post-title", post.title);

    const content = createElement("p", "post-content", post.content);

    card.append(header, title, content);

    // بخش دعوت به همراهی
    if (post.invite) {
      const inviteBox = createElement("div", "invite-box");

      const inviteInfo = createElement("div", "invite-info");

      const inviteIcon = document.createElement("span");

      inviteIcon.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M20 8v6M17 11h6"></path>
        </svg>
      `;

      const inviteText = createElement("span", "", "دعوت به همراهی");

      inviteInfo.append(inviteIcon, inviteText);

      const joinButton = createElement(
        "button",
        "join-btn",
        post.joined ? "همراه شدی ✓" : "همراه می‌شوم +",
      );

      joinButton.type = "button";
      joinButton.dataset.action = "join";

      if (post.joined) {
        joinButton.classList.add("joined");
      }

      if (post.isMine) {
        joinButton.disabled = true;
        joinButton.textContent = "فعالیت خودت";
      }

      inviteBox.append(inviteInfo, joinButton);
      card.appendChild(inviteBox);
    }

    // پایین کارت
    const footer = createElement("div", "post-footer");

    const footerInfo = createElement(
      "span",
      "post-footer-info",
      post.invite ? `${toPersianNumber(post.joiners)} همراه` : "فعالیت ثبت‌شده",
    );

    const actions = createElement("div", "post-actions");

    const likeIcon = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"></path>
      </svg>
    `;

    const likeButton = createActionButton(
      "like",
      "پسندیدن",
      likeIcon,
      toPersianNumber(post.likes),
    );

    if (post.liked) {
      likeButton.classList.add("liked");
    }

    actions.appendChild(likeButton);

    // دکمه حذف فقط برای فعالیت‌های خود کاربر
    if (post.isMine) {
      const deleteIcon = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"></path>
        </svg>
      `;

      const deleteButton = createActionButton(
        "delete",
        "حذف فعالیت",
        deleteIcon,
      );

      actions.appendChild(deleteButton);
    }

    footer.append(footerInfo, actions);
    card.appendChild(footer);

    return card;
  }

  // =====================================
  // 7. نمایش فعالیت‌ها
  // =====================================

  function renderEmptyState() {
    const empty = createElement("div", "empty-state");

    const icon = document.createElement("svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");

    icon.innerHTML = `
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3"></path>
      <circle cx="12" cy="12" r="6"></circle>
      <path d="m10 12 1.5 1.5L14.5 10"></path>
    `;

    const title = createElement("h3", "", "هنوز فعالیتی منتشر نشده");

    const description = createElement(
      "p",
      "",
      "اولین قدمت را به اشتراک بگذار و دیگران را به همراهی دعوت کن.",
    );

    empty.append(icon, title, description);
    postsList.appendChild(empty);
  }

  function renderPosts() {
    postsList.replaceChildren();

    const sortedPosts = [...posts].sort((a, b) => {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    postCount.textContent = `${toPersianNumber(sortedPosts.length)} فعالیت`;

    if (sortedPosts.length === 0) {
      renderEmptyState();
      return;
    }

    sortedPosts.forEach((post) => {
      postsList.appendChild(createPostCard(post));
    });
  }

  // =====================================
  // 8. پسندیدن، همراه شدن و حذف
  // =====================================

  postsList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const card = button.closest(".post-card");

    if (!card) return;

    const post = posts.find((item) => item.id === card.dataset.id);

    if (!post) return;

    const action = button.dataset.action;

    if (action === "like") {
      const previousLiked = post.liked;
      const previousLikes = post.likes;

      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;

      if (!savePosts()) {
        post.liked = previousLiked;
        post.likes = previousLikes;
        return;
      }

      renderPosts();
    }

    if (action === "join") {
      if (!post.invite || post.isMine || post.joined) {
        return;
      }

      post.joined = true;
      post.joiners += 1;

      if (!savePosts()) {
        post.joined = false;
        post.joiners -= 1;
        return;
      }

      renderPosts();
    }

    if (action === "delete") {
      if (!post.isMine) return;

      const confirmed = confirm(`فعالیت «${post.title}» حذف شود؟`);

      if (!confirmed) return;

      const previousPosts = posts;

      posts = posts.filter((item) => item.id !== post.id);

      if (!savePosts()) {
        posts = previousPosts;
        return;
      }

      renderPosts();
    }
  });

  // =====================================
  // 9. اجرای اولیه
  // =====================================

  renderPosts();
})();
