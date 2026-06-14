// Claude RTL Fix - Content Script
// تشخیص خودکار متن فارسی/عربی و راست‌چین کردن آن

(function () {
  'use strict';

  // محدوده یونیکد حروف فارسی، عربی، عبری
  // \u0600-\u06FF عربی
  // \u0750-\u077F عربی تکمیلی
  // \u08A0-\u08FF عربی توسعه‌یافته
  // \uFB50-\uFDFF فرم‌های نمایش عربی-A
  // \uFE70-\uFEFF فرم‌های نمایش عربی-B
  // \u0590-\u05FF عبری
  const RTL_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0590-\u05FF]/;

  // آستانه: اگر بیش از این درصد از کاراکترهای حرفی، RTL باشند، عنصر RTL محسوب می‌شود
  const RTL_THRESHOLD = 0.3;

  // تنظیمات پیش‌فرض
  let settings = {
    enabled: true,
    applyToCode: false, // بلوک‌های کد را دست نزن
  };

  // بارگذاری تنظیمات کاربر
  try {
    chrome.storage.sync.get(['enabled', 'applyToCode'], (data) => {
      if (typeof data.enabled === 'boolean') settings.enabled = data.enabled;
      if (typeof data.applyToCode === 'boolean') settings.applyToCode = data.applyToCode;
      if (settings.enabled) scan(document.body);
    });
  } catch (e) {
    // اگر storage در دسترس نبود، با تنظیمات پیش‌فرض ادامه بده
    if (settings.enabled) scan(document.body);
  }

  // گوش دادن به تغییرات تنظیمات
  try {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.enabled) {
        settings.enabled = changes.enabled.newValue;
        if (settings.enabled) {
          scan(document.body);
        } else {
          removeAll();
        }
      }
      if (changes.applyToCode) {
        settings.applyToCode = changes.applyToCode.newValue;
        if (settings.enabled) scan(document.body);
      }
    });
  } catch (e) {}

  /**
   * نسبت کاراکترهای RTL در یک متن را محاسبه می‌کند
   */
  function rtlRatio(text) {
    if (!text) return 0;
    // فقط حروف را در نظر می‌گیریم (نه اعداد، نقطه‌گذاری، فاصله)
    const letters = text.match(/\p{L}/gu);
    if (!letters || letters.length === 0) return 0;
    let rtlCount = 0;
    for (const ch of letters) {
      if (RTL_REGEX.test(ch)) rtlCount++;
    }
    return rtlCount / letters.length;
  }

  /**
   * بررسی می‌کند آیا این عنصر باید بررسی شود یا خیر
   */
  function shouldProcess(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (el.hasAttribute('data-rtl-processed')) return false;

    const tag = el.tagName;
    // عناصری که نباید دست‌کاری شوند
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SVG') {
      return false;
    }

    // بلوک‌های کد را به طور پیش‌فرض رد می‌کنیم
    if (!settings.applyToCode) {
      if (tag === 'CODE' || tag === 'PRE') return false;
      if (el.closest('pre, code')) return false;
    }

    return true;
  }

  /**
   * یک عنصر را بررسی و در صورت لزوم RTL می‌کند
   */
  function processElement(el) {
    if (!shouldProcess(el)) return;

    // متن مستقیم فرزندان (نه کل subtree، چون فرزندان جداگانه پردازش می‌شوند)
    let directText = '';
    for (const node of el.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        directText += node.textContent;
      }
    }

    if (directText.trim().length === 0) {
      el.setAttribute('data-rtl-processed', 'checked');
      return;
    }

    const ratio = rtlRatio(directText);
    if (ratio >= RTL_THRESHOLD) {
      el.setAttribute('data-rtl-processed', 'rtl');
      el.classList.add('claude-rtl-fix');
    } else {
      el.setAttribute('data-rtl-processed', 'ltr');
    }
  }

  /**
   * اسکن یک ریشه و همه فرزندانش
   */
  function scan(root) {
    if (!root) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      processElement(root);
      // عناصر بلوکی متنی که معمولاً در پاسخ‌های Claude هستند
      const selector = 'p, li, h1, h2, h3, h4, h5, h6, blockquote, td, th, div';
      const elements = root.querySelectorAll(selector);
      for (const el of elements) {
        processElement(el);
      }
    }
  }

  /**
   * حذف همه تغییرات (هنگام غیرفعال شدن)
   */
  function removeAll() {
    document.querySelectorAll('.claude-rtl-fix').forEach((el) => {
      el.classList.remove('claude-rtl-fix');
    });
    document.querySelectorAll('[data-rtl-processed]').forEach((el) => {
      el.removeAttribute('data-rtl-processed');
    });
  }

  // مشاهده‌گر DOM برای پاسخ‌های جدید Claude
  let pendingNodes = new Set();
  let scheduled = false;

  function flushPending() {
    scheduled = false;
    const nodes = Array.from(pendingNodes);
    pendingNodes.clear();
    for (const node of nodes) {
      scan(node);
    }
  }

  const observer = new MutationObserver((mutations) => {
    if (!settings.enabled) return;

    for (const mutation of mutations) {
      // عناصر جدید اضافه شده
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          pendingNodes.add(node);
        }
      }
      // متن تغییر کرده (استریم پاسخ Claude)
      if (mutation.type === 'characterData') {
        const parent = mutation.target.parentElement;
        if (parent) {
          // علامت‌گذاری مجدد لازم است چون محتوا تغییر کرده
          parent.removeAttribute('data-rtl-processed');
          parent.classList.remove('claude-rtl-fix');
          pendingNodes.add(parent);
        }
      }
    }

    if (!scheduled && pendingNodes.size > 0) {
      scheduled = true;
      // throttle با requestAnimationFrame
      requestAnimationFrame(flushPending);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  console.log('[Claude RTL Fix] فعال شد ✓');
})();
