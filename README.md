# Claude RTL Fix

> اکستنشن کروم برای راست‌چین کردن خودکار متن‌های فارسی/عربی در پاسخ‌های Claude
>
> Chrome extension that automatically fixes RTL alignment for Persian/Arabic text in Claude.ai responses.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🇮🇷 فارسی

### ویژگی‌ها

- 🔍 تشخیص خودکار متن فارسی، عربی و عبری
- ⚡ پشتیبانی از پاسخ‌های استریم (real-time)
- 💻 بلوک‌های کد دست‌نخورده باقی می‌مانند (LTR)
- 🎨 فونت‌های فارسی مناسب (در صورت نصب بودن)
- ⚙️ تنظیمات قابل تغییر

### نصب

از آنجا که این اکستنشن در Chrome Web Store منتشر نشده، باید به صورت دستی نصبش کنی:

1. این ریپو را کلون یا به صورت ZIP دانلود و اکسترکت کن
2. در کروم به آدرس `chrome://extensions` برو
3. در گوشه بالا سمت راست، **Developer mode** را فعال کن
4. روی **Load unpacked** کلیک کن
5. پوشه `claude-rtl-fix` را انتخاب کن
6. تمام! به [claude.ai](https://claude.ai) برو و یک سوال فارسی بپرس

### تنظیمات

روی آیکون اکستنشن کلیک کن:

- **فعال‌سازی**: روشن/خاموش کردن اکستنشن
- **اعمال روی بلوک‌های کد**: به طور پیش‌فرض خاموش است

### چطور کار می‌کند؟

اکستنشن هر بلوک متنی را جداگانه بررسی می‌کند. اگر بیش از ۳۰٪ از حروف داخل یک بلوک فارسی/عربی/عبری باشد، آن بلوک به صورت `direction: rtl` نمایش داده می‌شود.

---

## 🇬🇧 English

### Features

- 🔍 Auto-detects Persian, Arabic, and Hebrew text
- ⚡ Works with streaming responses (real-time)
- 💻 Leaves code blocks untouched (LTR)
- 🎨 Uses proper Persian fonts when available
- ⚙️ Configurable settings

### Installation

Since this extension isn't on the Chrome Web Store yet, install it manually:

1. Clone or download this repo as ZIP and extract it
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (top-right corner)
4. Click **Load unpacked**
5. Select the `claude-rtl-fix` folder
6. Visit [claude.ai](https://claude.ai) and try a Persian/Arabic prompt

Works on Edge, Brave, Opera, and other Chromium browsers too.

### How it works

Each text block (paragraph, list item, heading, etc.) is checked independently. If more than 30% of its letters are Persian/Arabic/Hebrew, the block is rendered with `direction: rtl`. This means mixed-language chats display correctly — Persian blocks go right-to-left, English blocks stay left-to-right.

### Settings

Click the extension icon:

- **Enable**: Toggle on/off
- **Apply to code blocks**: Off by default (recommended)

## Contributing

Pull requests welcome! For major changes, please open an issue first.

## License

[MIT](LICENSE)
