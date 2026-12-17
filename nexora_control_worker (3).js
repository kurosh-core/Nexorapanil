// NEXORA Control Center - Cloudflare Worker (API + admin UI in one file)
// Only one thing to configure on Cloudflare: bind a D1 database with the variable name "DB".
// The first visitor creates the owner account on a setup screen. The session key is generated and kept in D1.
// Optional emergency secrets (ADMIN_USER + ADMIN_PASSWORD) still work as an owner login if you ever lock yourself out.

const CSS = ":root{--bg:#070914;--panel:#0e1126;--panel2:#141836;--line:rgba(255,255,255,.07);--tx:#e9ecff;--sub:#8e95bd;--p1:#8b5cf6;--p2:#22d3ee;--gold:#f5c542;--ok:#34d399;--err:#f87171;--warn:#fbbf24}\n*{box-sizing:border-box}\nhtml,body{margin:0;min-height:100%;background:var(--bg);color:var(--tx);font-family:system-ui,-apple-system,\"Segoe UI\",Tahoma,\"Noto Sans Arabic\",sans-serif;font-size:14px}\nbody{background:radial-gradient(800px 420px at 8% -5%,rgba(139,92,246,.22),transparent 60%),radial-gradient(700px 400px at 100% 8%,rgba(34,211,238,.14),transparent 60%),var(--bg);background-attachment:fixed}\na{color:var(--p2)}\nbutton,input,select,textarea{font:inherit;color:inherit}\n.shell{display:grid;grid-template-columns:232px 1fr;min-height:100vh}\n.side{background:rgba(14,17,38,.85);border-inline-end:1px solid var(--line);padding:18px 12px;position:sticky;top:0;height:100vh;overflow:auto}\n.brand{display:flex;align-items:center;gap:10px;padding:6px 10px 18px;font-weight:700;font-size:16px;letter-spacing:.4px}\n.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,var(--p1),var(--p2));display:grid;place-items:center;font-weight:800;color:#fff}\n.nav a{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;color:var(--sub);text-decoration:none;cursor:pointer;margin-bottom:4px}\n.nav a:hover{background:rgba(255,255,255,.04);color:var(--tx)}\n.nav a.on{background:linear-gradient(90deg,rgba(139,92,246,.28),rgba(139,92,246,.06));color:#fff;box-shadow:inset 0 0 0 1px rgba(139,92,246,.35)}\n.ico{width:18px;text-align:center;opacity:.9}\n.main{min-width:0;padding:0 22px 40px}\n.top{display:flex;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line);margin-bottom:18px;position:sticky;top:0;background:rgba(7,9,20,.8);backdrop-filter:blur(8px);z-index:5}\n.top .sp{flex:1}\n.burger{display:none}\n.pill{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 12px;color:var(--sub)}\n.avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--p1),var(--p2));display:grid;place-items:center;font-weight:700;font-size:12px;color:#fff}\nh1{font-size:22px;margin:0 0 4px}\n.subt{color:var(--sub);margin-bottom:16px}\n.grid{display:grid;gap:14px}\n.g4{grid-template-columns:repeat(4,minmax(0,1fr))}\n.g3{grid-template-columns:repeat(3,minmax(0,1fr))}\n.g21{grid-template-columns:2fr 1fr}\n.g2{grid-template-columns:1fr 1fr}\n.card{background:linear-gradient(180deg,rgba(255,255,255,.035),rgba(255,255,255,.015)),var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;min-width:0}\n.card h3{margin:0 0 12px;font-size:14px;font-weight:600;color:#fff}\n.stat{position:relative;overflow:hidden;min-height:112px}\n.stat.p{background:linear-gradient(145deg,rgba(139,92,246,.38),rgba(20,24,54,.9));border-color:rgba(139,92,246,.4)}\n.stat.c{background:linear-gradient(145deg,rgba(34,211,238,.28),rgba(20,24,54,.9));border-color:rgba(34,211,238,.35)}\n.stat .l{color:#cfd3f5;font-size:12px}\n.stat .v{font-size:26px;font-weight:700;margin:6px 0 2px}\n.stat .n{font-size:11px;color:var(--sub)}\n.stat svg{position:absolute;inset-inline:0;bottom:0;width:100%;height:46px;opacity:.9}\n.btn{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:8px 14px;cursor:pointer;color:var(--tx)}\n.btn:hover{border-color:rgba(255,255,255,.2)}\n.btn.pr{background:linear-gradient(135deg,var(--p1),#6d4ae0);border-color:transparent;color:#fff}\n.btn.dg{border-color:rgba(248,113,113,.5);color:var(--err)}\n.btn.sm{padding:4px 10px;font-size:12px}\n.btn:disabled{opacity:.5;cursor:default}\n.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}\n.row.sp{justify-content:space-between}\ninput,select,textarea{background:#0a0d20;border:1px solid var(--line);border-radius:10px;padding:9px 11px;width:100%}\ninput:focus,select:focus,textarea:focus{outline:1px solid var(--p1)}\ntextarea{min-height:70px;resize:vertical}\nlabel{display:block;color:var(--sub);font-size:12px;margin:10px 0 4px}\n.chk{display:flex;gap:8px;align-items:center;margin:12px 0}\n.chk input{width:auto}\ntable{width:100%;border-collapse:collapse}\nth,td{padding:9px 8px;text-align:start;border-bottom:1px solid var(--line);vertical-align:top}\nth{color:var(--sub);font-weight:500;font-size:12px}\n.tw{overflow:auto}\n.badge{display:inline-block;padding:2px 9px;border-radius:20px;font-size:11px;border:1px solid var(--line)}\n.b-ok{background:rgba(52,211,153,.14);color:var(--ok);border-color:rgba(52,211,153,.3)}\n.b-err{background:rgba(248,113,113,.14);color:var(--err);border-color:rgba(248,113,113,.3)}\n.b-warn{background:rgba(251,191,36,.14);color:var(--warn);border-color:rgba(251,191,36,.3)}\n.b-mute{color:var(--sub)}\n.b-gold{background:rgba(245,197,66,.14);color:var(--gold);border-color:rgba(245,197,66,.35)}\n.muted{color:var(--sub)}\n.legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:12px;color:var(--sub)}\n.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:5px}\n.chart{width:100%;height:auto;display:block}\n.chart text{fill:var(--sub);font-size:10px}\n.empty{color:var(--sub);text-align:center;padding:26px 0}\n.modal{position:fixed;inset:0;background:rgba(3,4,12,.72);display:grid;place-items:center;z-index:20;padding:14px}\n.box{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px;width:min(560px,100%);max-height:92vh;overflow:auto}\n.box h3{margin:0 0 6px}\n.toast{position:fixed;bottom:18px;inset-inline-start:50%;transform:translateX(-50%);background:#1b1f40;border:1px solid var(--line);padding:10px 16px;border-radius:12px;z-index:40}\n.login{min-height:100vh;display:grid;place-items:center;padding:16px}\n.login .box{width:min(380px,100%)}\n.note{background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.25);color:#f6dca0;border-radius:12px;padding:10px 12px;font-size:12px;margin-bottom:12px}\n@media(max-width:1000px){.g4{grid-template-columns:1fr 1fr}.g21,.g2,.g3{grid-template-columns:1fr}}\n@media(max-width:820px){.shell{grid-template-columns:1fr}.side{position:fixed;inset-block:0;inset-inline-start:0;width:240px;z-index:15;transform:translateX(110%);transition:transform .2s}[dir=ltr] .side{transform:translateX(-110%)}.side.open{transform:none!important}.burger{display:inline-block}.main{padding:0 12px 40px}}\n@media(max-width:480px){.g4{grid-template-columns:1fr}}\n.nav a{gap:11px}\n.ic{width:18px;height:18px;flex:none}\n.gs{max-width:300px;background:var(--panel2);border-radius:12px}\n.bell{position:relative;background:var(--panel2);border:1px solid var(--line);border-radius:10px;width:36px;height:34px;display:grid;place-items:center;cursor:pointer;color:var(--tx)}\n.bell i{position:absolute;top:6px;inset-inline-end:7px;width:8px;height:8px;border-radius:50%;background:transparent}\n.bell i.on{background:#f43f5e;box-shadow:0 0 0 2px var(--panel2)}\n.uname{display:flex;flex-direction:column;line-height:1.15;font-size:13px}\n.uname small{color:var(--sub);font-size:11px}\n.dl{display:inline-block;font-size:11px;font-weight:600;padding:2px 7px;border-radius:20px;margin-inline-start:6px;vertical-align:middle}\n.dl.up{color:var(--ok);background:rgba(52,211,153,.14)}\n.dl.dn{color:var(--err);background:rgba(248,113,113,.14)}\n.rangesel{width:auto;background:var(--panel2);border-radius:10px}\n.vdot{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-size:11px;font-weight:700;color:#fff;margin-inline-end:6px}\n.stat{box-shadow:0 8px 30px rgba(0,0,0,.25)}\n.card{box-shadow:0 6px 24px rgba(0,0,0,.18)}\n.brand .logo{box-shadow:0 0 18px rgba(139,92,246,.55)}\n.chart{direction:ltr}\n.stat{padding-bottom:58px}\ntd{white-space:nowrap}\ntd[style*=\"word-break\"]{white-space:normal}\n@media(max-width:600px){.uname{display:none}.gs{max-width:150px}.stat{padding-bottom:54px}}\n";
const JS = "(function () {\n\"use strict\";\nvar state = { lang: localStorage.getItem(\"lang\") || \"fa\", me: null, csrf: \"\", page: \"dashboard\", days: 30, menu: false };\n\nvar T = {\nfa: {\n app: \"NEXORA Control Center\", slogan: \"NEXORA — Connect the Future.\", login: \"ورود مدیر\", user: \"نام کاربری\", pass: \"رمز عبور\", signin: \"ورود\", logout: \"خروج\",\n dashboard: \"داشبورد\", releases: \"نسخه‌ها\", servers: \"سرورها\", devices: \"دستگاه‌ها\", reports: \"گزارش‌ها\", notifications: \"اعلان‌ها\", support: \"پشتیبانی\", settings: \"تنظیمات\",\n overview: \"نمای کلی\", range: \"بازه\", d7: \"۷ روز\", d30: \"۳۰ روز\", d90: \"۹۰ روز\", search: \"جستجو...\",\n total_installs: \"کل نصب‌ها (شناسه‌های یکتا)\", new_today: \"امروز\", new7: \"۷ روز\", new30: \"۳۰ روز\", active7: \"دستگاه فعال (۷ روز)\", active1: \"۲۴ ساعت\", active30: \"۳۰ روز\",\n conn_rate: \"نرخ موفقیت اتصال\", latest_ver: \"آخرین نسخه فعال\", unavailable: \"داده‌ای موجود نیست\", no_data: \"هنوز داده‌ای ثبت نشده\",\n growth: \"رشد نصب\", ver_dist: \"توزیع نسخه‌ها (۳۰ روز اخیر)\", opens: \"دستگاه‌هایی که برنامه را باز کردند (تلمتری)\", recent_errors: \"خطاهای اخیر\", activity: \"فعالیت‌های اخیر مدیران\",\n srv_health: \"وضعیت سرورها\", err_top: \"پرتکرارترین خطاها\", conn_perf: \"اتصال موفق / ناموفق\",\n note_install: \"«نصب» یعنی تعداد شناسه‌های ناشناسی که با سرور تماس گرفته‌اند؛ تعداد دقیق کاربران نیست. نسخه‌های قدیمی که کد ارتباط با سرور ندارند شمرده نمی‌شوند.\",\n publish: \"انتشار نسخه جدید\", edit: \"ویرایش\", save: \"ذخیره\", cancel: \"انصراف\", del: \"حذف\", add: \"افزودن\", close: \"بستن\", yes_del: \"حذف شود؟\",\n vcode: \"کد نسخه\", vname: \"نام نسخه\", apk: \"لینک دانلود APK (https)\", minand: \"حداقل اندروید (API)\", notes: \"یادداشت انتشار\", msg_fa: \"پیام اجباری (فارسی)\", msg_en: \"پیام اجباری (انگلیسی)\",\n is_latest: \"این نسخه، آخرین نسخه باشد\", status: \"وضعیت\", active: \"فعال\", disabled: \"غیرفعال\", date: \"تاریخ\", devs30: \"دستگاه (۳۰ روز)\", actions: \"عملیات\",\n disable: \"غیرفعال‌سازی نسخه\", enable: \"فعال‌سازی\", set_latest: \"آخرین نسخه کن\", latest: \"آخرین\",\n access: \"کنترل دسترسی\", min_vc: \"حداقل کد نسخه مجاز\", min_hint: \"همه نسخه‌های کمتر از این عدد، پیام به‌روزرسانی اجباری می‌بینند. صفر یعنی غیرفعال.\",\n maint: \"حالت نگهداری\", maint_hint: \"با روشن شدن، همه نسخه‌هایی که کد بررسی دارند پیام نگهداری می‌بینند.\", maint_msg_fa: \"پیام نگهداری (فارسی)\", maint_msg_en: \"پیام نگهداری (انگلیسی)\",\n force_note: \"غیرفعال‌سازی یا حداقل نسخه فقط روی نسخه‌هایی اثر می‌کند که کد بررسی به‌روزرسانی را دارند (از همین نسخه به بعد). نسخه‌های قدیمی‌تر که این کد را ندارند به سرور وصل نمی‌شوند.\",\n name: \"نام\", country: \"کشور\", flag: \"پرچم (ایموجی)\", location: \"مکان\", address: \"آدرس (دامنه یا IP)\", port: \"پورت\", priority: \"اولویت\", enabled: \"فعال\", health: \"سلامت\", latency: \"تأخیر\", last_check: \"آخرین بررسی\",\n check: \"بررسی\", check_all: \"بررسی همه\", up: \"آنلاین\", down: \"آفلاین\", slow: \"کند\", unknown: \"نامشخص\",\n srv_note: \"بررسی سلامت از شبکه Cloudflare انجام می‌شود و لزوماً با دید کاربر داخل ایران یکی نیست. اطلاعات خصوصی اتصال اینجا ذخیره نمی‌شود.\",\n installid: \"شناسه ناشناس\", first_seen: \"اولین مشاهده\", last_seen: \"آخرین فعالیت\", version: \"نسخه\", android: \"اندروید (API)\", upd: \"وضعیت به‌روزرسانی\", current: \"به‌روز\", outdated: \"قدیمی\", blocked: \"مسدود\",\n all: \"همه\", prev: \"قبلی\", next: \"بعدی\", total: \"مجموع\",\n rep_type: \"نوع گزارش\", from: \"از\", to: \"تا\", run: \"نمایش\", csv: \"دانلود CSV\",\n r_installs: \"نصب‌ها\", r_devices: \"فعالیت دستگاه‌ها\", r_versions: \"پذیرش نسخه\", r_connections: \"سلامت اتصال\", r_errors: \"خطاها\", r_servers: \"عملکرد سرورها\",\n new_ann: \"اعلان جدید\", kind: \"نوع\", k_general: \"عمومی\", k_maintenance: \"نگهداری\", k_version: \"نسخه جدید\", title_fa: \"عنوان (فارسی)\", title_en: \"عنوان (انگلیسی)\", body_fa: \"متن (فارسی)\", body_en: \"متن (انگلیسی)\",\n starts: \"شروع\", ends: \"پایان\", published: \"منتشر شده\", ann_note: \"اعلان‌ها فقط وقتی به کاربر نمایش داده می‌شوند که برنامه اندروید آن‌ها را دریافت و نمایش دهد.\",\n s_new: \"جدید\", s_in_progress: \"در حال بررسی\", s_resolved: \"حل‌شده\", message: \"پیام\", note: \"یادداشت داخلی\", time: \"زمان\", type: \"نوع\",\n gen: \"تنظیمات عمومی\", app_name: \"نام برنامه\", brand_text: \"متن برند\", website_url: \"وبسایت (https)\", telegram_url: \"کانال تلگرام (https)\", support_contact: \"تماس پشتیبانی\", logo_url: \"لوگو (https)\",\n d_msg_fa: \"پیام پیش‌فرض به‌روزرسانی (فارسی)\", d_msg_en: \"پیام پیش‌فرض به‌روزرسانی (انگلیسی)\",\n users: \"مدیران\", username: \"نام کاربری\", role: \"نقش\", r_owner: \"مالک\", r_admin: \"مدیر\", r_viewer: \"ناظر\", new_user: \"مدیر جدید\", pw10: \"رمز (حداقل ۱۰ نویسنده)\", audit: \"گزارش ممیزی\", action: \"عملیات\", detail: \"جزئیات\",\n saved: \"ذخیره شد\", err: \"خطا\", err_invalid_credentials: \"نام کاربری یا رمز اشتباه است\", err_too_many_attempts: \"تلاش بیش از حد. بعداً دوباره امتحان کنید\", err_forbidden: \"دسترسی ندارید\", err_version_exists: \"این کد نسخه قبلاً ثبت شده\", err_https_only: \"فقط لینک https مجاز است\", err_bad_url: \"لینک نامعتبر است\", err_required: \"فیلد الزامی خالی است\", err_number_range: \"عدد خارج از بازه است\", err_password_short: \"رمز کوتاه است\", err_latest_cannot_be_disabled: \"آخرین نسخه را نمی‌توان غیرفعال کرد\", err_bad_address: \"آدرس نامعتبر است\", err_user_exists: \"این کاربر وجود دارد\", err_reserved: \"این نام رزرو است\",\n unavail_hint: \"—\",\n configs: \"کانفیگ‌ها\", cfg_link: \"لینک کانفیگ (vless:// vmess:// trojan:// ss://)\", cfg_keep: \"برای حفظ لینک فعلی خالی بگذار\", expires: \"انقضا\", never: \"بدون انقضا\", sub_url: \"لینک اشتراک (محرمانه)\", copy: \"کپی\", copied: \"کپی شد\", rotate: \"ساخت لینک جدید\", rotate_hint: \"با ساخت لینک جدید، لینک قبلی فوراً باطل می‌شود.\", cfg_note: \"لینک کانفیگ بعد از ذخیره هرگز به مرورگر برگردانده نمی‌شود. لینک اشتراک را در اپ از «افزودن کانفیگ ← لینک اشتراک» وارد کن. هر کس این لینک را داشته باشد کانفیگ‌ها را می‌گیرد؛ محرمانه نگهش دار.\", cfg_viewer: \"این بخش فقط برای مالک و مدیر است.\", err_bad_config_link: \"لینک کانفیگ معتبر نیست\",\n setup_title: \"ساخت حساب مدیر\", setup_hint: \"اولین ورود: نام کاربری و رمز دلخواهت را انتخاب کن. بعداً از «تنظیمات ← حساب من» قابل تغییر است.\", confirm_pw: \"تکرار رمز\", create_account: \"ساخت حساب و ورود\", setup_warn: \"همین حالا حساب را بساز؛ تا وقتی ساخته نشود هر کسی که آدرس را بداند می‌تواند آن را بسازد.\", pw_mismatch: \"رمزها یکسان نیستند\",\n my_account: \"حساب من\", current_pw: \"رمز فعلی\", new_username: \"نام کاربری جدید (اختیاری)\", new_pw: \"رمز جدید (اختیاری، حداقل ۱۰ نویسه)\", change_account: \"ذخیره تغییرات حساب\", signout_all: \"خروج از همه دستگاه‌ها\", signout_all_hint: \"همه نشست‌های باز (روی همه گوشی‌ها و مرورگرها) باطل می‌شود. اگر فکر می‌کنی کسی وارد شده، این را بزن.\", boot_acc_note: \"این حساب از Secret های Cloudflare آمده و از اینجا قابل تغییر نیست.\",\n vs_prev: \"نسبت به دوره قبل\", date_range: \"بازه تاریخ\", engagement: \"فعالیت روزانه\", opens_short: \"بازکردن برنامه\", ok_short: \"اتصال موفق\", versions_tbl: \"نسخه‌ها\", share: \"سهم\", bell_none: \"اعلان تازه‌ای نیست\", search_page: \"جستجو در این صفحه...\",\n err_setup_closed: \"حساب مدیر قبلاً ساخته شده\", err_wrong_password: \"رمز فعلی اشتباه است\", err_boot_account: \"این حساب از Secret ساخته شده\", err_owner_protected: \"حساب مالک قابل تغییر نیست\", err_bad_username: \"نام کاربری باید ۳ تا ۴۰ حرف انگلیسی/عدد/._- باشد\"\n},\nen: {\n app: \"NEXORA Control Center\", slogan: \"NEXORA — Connect the Future.\", login: \"Administrator sign in\", user: \"Username\", pass: \"Password\", signin: \"Sign in\", logout: \"Sign out\",\n dashboard: \"Dashboard\", releases: \"Releases\", servers: \"Servers\", devices: \"Devices\", reports: \"Reports\", notifications: \"Notifications\", support: \"Support\", settings: \"Settings\",\n overview: \"Overview\", range: \"Range\", d7: \"7 days\", d30: \"30 days\", d90: \"90 days\", search: \"Search...\",\n total_installs: \"Total installs (unique IDs)\", new_today: \"Today\", new7: \"7 days\", new30: \"30 days\", active7: \"Active devices (7d)\", active1: \"24h\", active30: \"30d\",\n conn_rate: \"Connection success rate\", latest_ver: \"Latest active version\", unavailable: \"Unavailable\", no_data: \"No data recorded yet\",\n growth: \"Install growth\", ver_dist: \"Version distribution (last 30 days)\", opens: \"Devices that opened the app (telemetry)\", recent_errors: \"Recent errors\", activity: \"Recent admin activity\",\n srv_health: \"Server health\", err_top: \"Top errors\", conn_perf: \"Successful / failed connections\",\n note_install: \"An install is a unique anonymous ID that contacted the server. It is not an exact count of people. Old app versions without the server-check code are not counted.\",\n publish: \"Publish new release\", edit: \"Edit\", save: \"Save\", cancel: \"Cancel\", del: \"Delete\", add: \"Add\", close: \"Close\", yes_del: \"Delete this?\",\n vcode: \"Version code\", vname: \"Version name\", apk: \"APK download URL (https)\", minand: \"Minimum Android (API)\", notes: \"Release notes\", msg_fa: \"Forced-update message (Persian)\", msg_en: \"Forced-update message (English)\",\n is_latest: \"Make this the latest version\", status: \"Status\", active: \"Active\", disabled: \"Disabled\", date: \"Date\", devs30: \"Devices (30d)\", actions: \"Actions\",\n disable: \"Disable version\", enable: \"Enable\", set_latest: \"Make latest\", latest: \"Latest\",\n access: \"Access control\", min_vc: \"Minimum allowed version code\", min_hint: \"Every version below this number sees the forced-update message. 0 means off.\",\n maint: \"Maintenance mode\", maint_hint: \"When on, every version that has the check code sees the maintenance message.\", maint_msg_fa: \"Maintenance message (Persian)\", maint_msg_en: \"Maintenance message (English)\",\n force_note: \"Disabling a version or setting a minimum only affects app versions that contain the update-check code (this release onward). Older versions without it never contact the server.\",\n name: \"Name\", country: \"Country\", flag: \"Flag (emoji)\", location: \"Location\", address: \"Address (domain or IP)\", port: \"Port\", priority: \"Priority\", enabled: \"Enabled\", health: \"Health\", latency: \"Latency\", last_check: \"Last check\",\n check: \"Check\", check_all: \"Check all\", up: \"Online\", down: \"Offline\", slow: \"Slow\", unknown: \"Unknown\",\n srv_note: \"Health checks run from Cloudflare's network and may differ from what users in Iran see. Private connection credentials are never stored here.\",\n installid: \"Anonymous ID\", first_seen: \"First seen\", last_seen: \"Last activity\", version: \"Version\", android: \"Android (API)\", upd: \"Update status\", current: \"Up to date\", outdated: \"Outdated\", blocked: \"Blocked\",\n all: \"All\", prev: \"Previous\", next: \"Next\", total: \"Total\",\n rep_type: \"Report type\", from: \"From\", to: \"To\", run: \"Show\", csv: \"Download CSV\",\n r_installs: \"Installs\", r_devices: \"Device activity\", r_versions: \"Version adoption\", r_connections: \"Connection health\", r_errors: \"Errors\", r_servers: \"Server performance\",\n new_ann: \"New announcement\", kind: \"Kind\", k_general: \"General\", k_maintenance: \"Maintenance\", k_version: \"New version\", title_fa: \"Title (Persian)\", title_en: \"Title (English)\", body_fa: \"Text (Persian)\", body_en: \"Text (English)\",\n starts: \"Starts\", ends: \"Ends\", published: \"Published\", ann_note: \"Announcements are shown to users only if the Android app fetches and displays them.\",\n s_new: \"New\", s_in_progress: \"In progress\", s_resolved: \"Resolved\", message: \"Message\", note: \"Internal note\", time: \"Time\", type: \"Type\",\n gen: \"General settings\", app_name: \"App name\", brand_text: \"Brand text\", website_url: \"Website (https)\", telegram_url: \"Telegram channel (https)\", support_contact: \"Support contact\", logo_url: \"Logo (https)\",\n d_msg_fa: \"Default update message (Persian)\", d_msg_en: \"Default update message (English)\",\n users: \"Administrators\", username: \"Username\", role: \"Role\", r_owner: \"Owner\", r_admin: \"Admin\", r_viewer: \"Viewer\", new_user: \"New administrator\", pw10: \"Password (min 10 chars)\", audit: \"Audit log\", action: \"Action\", detail: \"Detail\",\n saved: \"Saved\", err: \"Error\", err_invalid_credentials: \"Wrong username or password\", err_too_many_attempts: \"Too many attempts. Try again later\", err_forbidden: \"Not allowed\", err_version_exists: \"This version code already exists\", err_https_only: \"Only https links are allowed\", err_bad_url: \"Invalid link\", err_required: \"A required field is empty\", err_number_range: \"Number out of range\", err_password_short: \"Password too short\", err_latest_cannot_be_disabled: \"The latest version cannot be disabled\", err_bad_address: \"Invalid address\", err_user_exists: \"User already exists\", err_reserved: \"This name is reserved\",\n unavail_hint: \"—\",\n configs: \"Configs\", cfg_link: \"Config link (vless:// vmess:// trojan:// ss://)\", cfg_keep: \"Leave empty to keep the current link\", expires: \"Expires\", never: \"No expiry\", sub_url: \"Subscription link (secret)\", copy: \"Copy\", copied: \"Copied\", rotate: \"Create new link\", rotate_hint: \"Creating a new link cancels the previous one immediately.\", cfg_note: \"A config link is never sent back to the browser after it is saved. In the app use Add configuration > Subscription link. Anyone who has this link can fetch the configs, so keep it secret.\", cfg_viewer: \"This section is for the owner and admins only.\", err_bad_config_link: \"Invalid config link\",\n setup_title: \"Create administrator account\", setup_hint: \"First run: choose your own username and password. You can change them later in Settings > My account.\", confirm_pw: \"Repeat password\", create_account: \"Create account and sign in\", setup_warn: \"Create the account right now. Until it exists, anyone who knows this address could create it.\", pw_mismatch: \"Passwords do not match\",\n my_account: \"My account\", current_pw: \"Current password\", new_username: \"New username (optional)\", new_pw: \"New password (optional, min 10 chars)\", change_account: \"Save account changes\", signout_all: \"Sign out of all devices\", signout_all_hint: \"Every open session (all phones and browsers) is cancelled. Use this if you think someone else got in.\", boot_acc_note: \"This account comes from Cloudflare secrets and cannot be changed here.\",\n vs_prev: \"vs previous period\", date_range: \"Date range\", engagement: \"Daily activity\", opens_short: \"App opens\", ok_short: \"Successful connections\", versions_tbl: \"Versions\", share: \"Share\", bell_none: \"No new alerts\", search_page: \"Search this page...\",\n err_setup_closed: \"The administrator account already exists\", err_wrong_password: \"Current password is wrong\", err_boot_account: \"This account comes from a secret\", err_owner_protected: \"The owner account cannot be changed this way\", err_bad_username: \"Username must be 3-40 letters, digits or ._-\"\n}\n};\nfunction t(k) { return (T[state.lang] && T[state.lang][k]) || T.en[k] || k; }\nfunction esc(s) { return String(s === null || s === undefined ? \"\" : s).replace(/[&<>\"']/g, function (c) { return { \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c]; }); }\nfunction nf(n) { return n === null || n === undefined ? \"—\" : Number(n).toLocaleString(\"en-US\"); }\nfunction fd(ms) { return ms ? new Date(ms).toLocaleString(state.lang === \"fa\" ? \"fa-IR-u-ca-gregory-nu-latn\" : \"en-GB\", { dateStyle: \"medium\", timeStyle: \"short\" }) : \"—\"; }\nfunction $(s) { return document.querySelector(s); }\nvar COLORS = [\"#8b5cf6\", \"#22d3ee\", \"#6366f1\", \"#a78bfa\", \"#38bdf8\", \"#c084fc\", \"#2dd4bf\", \"#818cf8\"];\n\nfunction toast(msg) {\n  var d = document.createElement(\"div\");\n  d.className = \"toast\"; d.textContent = msg;\n  document.body.appendChild(d);\n  setTimeout(function () { d.remove(); }, 2600);\n}\nfunction errMsg(e) { var k = \"err_\" + (e && e.message); return T[state.lang][k] ? t(k) : t(\"err\") + \": \" + (e && e.message); }\n\nfunction api(path, method, data) {\n  method = method || \"GET\";\n  var opt = { method: method, headers: {}, credentials: \"same-origin\" };\n  if (method !== \"GET\") { opt.headers[\"content-type\"] = \"application/json\"; opt.headers[\"x-csrf-token\"] = state.csrf; opt.body = JSON.stringify(data || {}); }\n  return fetch(\"/api/admin\" + path, opt).then(function (r) {\n    return r.json().catch(function () { return {}; }).then(function (j) {\n      if (r.status === 401 && path !== \"/login\" && path !== \"/me\" && path !== \"/setup\") { state.me = null; render(); throw new Error(\"unauthorized\"); }\n      if (!r.ok) throw new Error(j.error || (\"http_\" + r.status));\n      return j;\n    });\n  });\n}\nvar canWrite = function () { return state.me && state.me.role !== \"viewer\"; };\n\n// ---------- charts ----------\nvar uid = 0;\nfunction smooth(pts, lo, hi) {\n  if (pts.length < 2) return \"\";\n  var cl = function (y) { return Math.max(lo, Math.min(hi, y)); };\n  var d = \"M\" + pts[0][0].toFixed(1) + \" \" + pts[0][1].toFixed(1);\n  for (var i = 0; i < pts.length - 1; i++) {\n    var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;\n    d += \" C\" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + \" \" + cl(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + \" \" + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + \" \" + cl(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + \" \" + p2[0].toFixed(1) + \" \" + p2[1].toFixed(1);\n  }\n  return d;\n}\nfunction spark(vals, color) {\n  var id = \"s\" + (++uid), w = 200, h = 46, mx = Math.max.apply(null, vals.concat([1]));\n  var pts = vals.map(function (v, i) { return [i * (w / Math.max(1, vals.length - 1)), h - 5 - (v / mx) * (h - 12)]; });\n  var d = smooth(pts, 2, h);\n  return '<svg viewBox=\"0 0 ' + w + \" \" + h + '\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"' + id + '\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"' + color + '\" stop-opacity=\".45\"/><stop offset=\"1\" stop-color=\"' + color + '\" stop-opacity=\"0\"/></linearGradient></defs><path d=\"' + d + \" L\" + w + \" \" + h + \" L0 \" + h + 'Z\" fill=\"url(#' + id + ')\"/><path d=\"' + d + '\" fill=\"none\" stroke=\"' + color + '\" stroke-width=\"2\"/></svg>';\n}\nfunction miniBars(vals, color) {\n  var w = 200, h = 46, n = vals.length, mx = Math.max.apply(null, vals.concat([1])), bw = w / n * 0.55, o = \"\";\n  vals.forEach(function (v, i) { var bh = Math.max(2, (h - 8) * v / mx); o += '<rect x=\"' + (i * (w / n) + (w / n - bw) / 2).toFixed(1) + '\" y=\"' + (h - bh) + '\" width=\"' + bw.toFixed(1) + '\" height=\"' + bh.toFixed(1) + '\" rx=\"2\" fill=\"' + color + '\" opacity=\"' + (0.45 + 0.55 * v / mx).toFixed(2) + '\"/>'; });\n  return '<svg viewBox=\"0 0 ' + w + \" \" + h + '\" preserveAspectRatio=\"none\">' + o + \"</svg>\";\n}\nfunction area(series, color) {\n  var id = \"a\" + (++uid), W = 640, H = 250, L = 38, B = 26, T0 = 18, n = series.length;\n  var mx = Math.max.apply(null, series.map(function (s) { return s.n; }).concat([1]));\n  var xs = function (i) { return L + i * ((W - L - 10) / Math.max(1, n - 1)); };\n  var ys = function (v) { return T0 + (H - T0 - B) * (1 - v / mx); };\n  var pts = series.map(function (s, i) { return [xs(i), ys(s.n)]; });\n  var line = smooth(pts, T0, H - B);\n  var g = \"\";\n  for (var i = 0; i <= 4; i++) { var y = T0 + (H - T0 - B) * i / 4; g += '<line x1=\"' + L + '\" x2=\"' + W + '\" y1=\"' + y + '\" y2=\"' + y + '\" stroke=\"rgba(255,255,255,.06)\"/><text x=\"2\" y=\"' + (y + 3) + '\">' + nf(Math.round(mx * (1 - i / 4))) + \"</text>\"; }\n  var step = Math.ceil(n / 6), lab = \"\";\n  series.forEach(function (s, i) { if (i % step === 0) lab += '<text x=\"' + xs(i) + '\" y=\"' + (H - 7) + '\" text-anchor=\"middle\">' + esc(s.d.slice(5)) + \"</text>\"; });\n  var pk = 0; series.forEach(function (s, i) { if (s.n > series[pk].n) pk = i; });\n  var peak = \"\";\n  if (series[pk] && series[pk].n > 0) {\n    var px = xs(pk), py = ys(series[pk].n), tx = Math.max(L + 40, Math.min(W - 60, px));\n    peak = '<rect x=\"' + (px - 13) + '\" y=\"' + T0 + '\" width=\"26\" height=\"' + (H - T0 - B) + '\" fill=\"url(#' + id + 'b)\"/><circle cx=\"' + px + '\" cy=\"' + py + '\" r=\"5.5\" fill=\"#22d3ee\" stroke=\"#fff\" stroke-width=\"1.5\"/>' +\n      '<g><rect x=\"' + (tx - 46) + '\" y=\"' + (Math.max(2, py - 40)) + '\" width=\"92\" height=\"28\" rx=\"7\" fill=\"#1a1f45\" stroke=\"rgba(255,255,255,.14)\"/><text x=\"' + tx + '\" y=\"' + (Math.max(2, py - 40) + 17) + '\" text-anchor=\"middle\" style=\"fill:#fff;font-size:11px\">' + esc(series[pk].d.slice(5)) + \" · \" + nf(series[pk].n) + \"</text></g>\";\n  }\n  var dots = series.map(function (s, i) { return '<circle cx=\"' + xs(i) + '\" cy=\"' + ys(s.n) + '\" r=\"6\" fill=\"#fff\" opacity=\"0\"><title>' + esc(s.d) + \": \" + s.n + \"</title></circle>\"; }).join(\"\");\n  return '<svg class=\"chart\" viewBox=\"0 0 ' + W + \" \" + H + '\"><defs><linearGradient id=\"' + id + '\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"' + color + '\" stop-opacity=\".5\"/><stop offset=\"1\" stop-color=\"' + color + '\" stop-opacity=\"0\"/></linearGradient><linearGradient id=\"' + id + 'b\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#22d3ee\" stop-opacity=\".28\"/><stop offset=\"1\" stop-color=\"#22d3ee\" stop-opacity=\"0\"/></linearGradient><filter id=\"' + id + 'g\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"120%\"><feGaussianBlur stdDeviation=\"3.2\" result=\"b\"/><feMerge><feMergeNode in=\"b\"/><feMergeNode in=\"SourceGraphic\"/></feMerge></filter></defs>' + g + lab +\n    '<path d=\"' + line + \" L\" + xs(n - 1) + \" \" + (H - B) + \" L\" + xs(0) + \" \" + (H - B) + 'Z\" fill=\"url(#' + id + ')\"/>' + peak + '<path d=\"' + line + '\" fill=\"none\" stroke=\"' + color + '\" stroke-width=\"3\" stroke-linecap=\"round\" filter=\"url(#' + id + 'g)\"/>' + dots + \"</svg>\";\n}\nfunction bars2(a, b) {\n  var id = \"b\" + (++uid), W = 560, H = 210, B = 22, n = a.length;\n  var mx = Math.max.apply(null, a.map(function (s) { return s.n; }).concat(b.map(function (s) { return s.n; }), [1]));\n  var slot = W / n, bw = slot * 0.26, out = '<defs><linearGradient id=\"' + id + 'p\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#a78bfa\"/><stop offset=\"1\" stop-color=\"#6d4ae0\"/></linearGradient><linearGradient id=\"' + id + 'c\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#22d3ee\"/><stop offset=\"1\" stop-color=\"#3b82f6\"/></linearGradient></defs>';\n  for (var g = 0; g <= 3; g++) { var gy = 8 + (H - B - 8) * g / 3; out += '<line x1=\"0\" x2=\"' + W + '\" y1=\"' + gy + '\" y2=\"' + gy + '\" stroke=\"rgba(255,255,255,.05)\"/>'; }\n  var step = Math.ceil(n / 8);\n  a.forEach(function (s, i) {\n    var h1 = (H - B - 14) * s.n / mx, h2 = (H - B - 14) * b[i].n / mx, x = i * slot + slot / 2;\n    out += '<rect x=\"' + (x - bw - 2).toFixed(1) + '\" y=\"' + (H - B - h1).toFixed(1) + '\" width=\"' + bw.toFixed(1) + '\" height=\"' + Math.max(h1, 1).toFixed(1) + '\" rx=\"5\" fill=\"url(#' + id + 'p)\"><title>' + esc(s.d) + \": \" + s.n + \"</title></rect>\" +\n      '<rect x=\"' + (x + 2).toFixed(1) + '\" y=\"' + (H - B - h2).toFixed(1) + '\" width=\"' + bw.toFixed(1) + '\" height=\"' + Math.max(h2, 1).toFixed(1) + '\" rx=\"5\" fill=\"url(#' + id + 'c)\"><title>' + esc(b[i].d) + \": \" + b[i].n + \"</title></rect>\";\n    if (i % step === 0) out += '<text x=\"' + x + '\" y=\"' + (H - 6) + '\" text-anchor=\"middle\">' + esc(s.d.slice(5)) + \"</text>\";\n  });\n  return '<svg class=\"chart\" viewBox=\"0 0 ' + W + \" \" + H + '\">' + out + \"</svg>\";\n}\nfunction donut(items) {\n  var tot = items.reduce(function (a, x) { return a + x.n; }, 0);\n  if (!tot) return '<div class=\"empty\">' + t(\"no_data\") + \"</div>\";\n  var off = 0, segs = \"\", leg = \"\";\n  items.forEach(function (it, i) {\n    var p = it.n / tot * 100;\n    segs += '<circle r=\"15.9155\" cx=\"21\" cy=\"21\" fill=\"none\" stroke=\"' + COLORS[i % COLORS.length] + '\" stroke-width=\"6.5\" stroke-dasharray=\"' + Math.max(0, p - 0.8).toFixed(2) + \" \" + (100 - Math.max(0, p - 0.8)).toFixed(2) + '\" stroke-dashoffset=\"' + (25 - off).toFixed(2) + '\" stroke-linecap=\"butt\"><title>' + esc(it.label) + \": \" + it.n + \"</title></circle>\";\n    off += p;\n    leg += '<span><i class=\"dot\" style=\"background:' + COLORS[i % COLORS.length] + '\"></i>' + esc(it.label) + \" \" + Math.round(p) + \"%</span>\";\n  });\n  return '<svg class=\"chart\" viewBox=\"0 0 42 42\" style=\"max-width:210px;margin:0 auto\">' + segs + '<text x=\"21\" y=\"23\" text-anchor=\"middle\" style=\"font-size:6.5px;fill:#fff;font-weight:700\">' + nf(tot) + '</text></svg><div class=\"legend\">' + leg + \"</div>\";\n}\nfunction delta(cur, prev) {\n  if (cur === null || cur === undefined || !prev || prev <= 0) return \"\";\n  var p = (cur - prev) / prev * 100;\n  return '<span class=\"dl ' + (p >= 0 ? \"up\" : \"dn\") + '\">' + (p >= 0 ? \"▲ \" : \"▼ \") + Math.abs(p).toFixed(1) + \"%</span>\";\n}\nfunction deltaPt(cur, prev) {\n  if (cur === null || prev === null || prev === undefined) return \"\";\n  var p = (cur - prev) * 100;\n  return '<span class=\"dl ' + (p >= 0 ? \"up\" : \"dn\") + '\">' + (p >= 0 ? \"▲ \" : \"▼ \") + Math.abs(p).toFixed(1) + \" pt</span>\";\n}\nvar ICONS = {\n  dashboard: '<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1.5\"/>',\n  releases: '<path d=\"M12 16V4M7 9l5-5 5 5M4 20h16\"/>',\n  configs: '<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M10.8 12.2L20 3M16 7l3 3M14 9l2 2\"/>',\n  servers: '<rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"2\"/><path d=\"M7 7h.01M7 17h.01\"/>',\n  devices: '<rect x=\"7\" y=\"2\" width=\"10\" height=\"20\" rx=\"2\"/><path d=\"M11 18h2\"/>',\n  reports: '<path d=\"M5 3h10l4 4v14H5z\"/><path d=\"M9 13h6M9 17h6M9 9h3\"/>',\n  notifications: '<path d=\"M6 9a6 6 0 0112 0c0 6 3 7 3 7H3s3-1 3-7M10 20a2 2 0 004 0\"/>',\n  support: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"3.5\"/><path d=\"M5.6 5.6l3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9\"/>',\n  settings: '<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1\"/>'\n};\nfunction icon(k) { return '<svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + ICONS[k] + \"</svg>\"; }\n\n// ---------- layout ----------\nvar NAV = [\"dashboard\", \"releases\", \"servers\", \"configs\", \"devices\", \"reports\", \"notifications\", \"support\", \"settings\"];\n\nfunction shell(inner) {\n  var nav = NAV.map(function (n) { return '<a data-go=\"' + n + '\" class=\"' + (state.page === n ? \"on\" : \"\") + '\">' + icon(n) + \"<span>\" + t(n) + \"</span></a>\"; }).join(\"\");\n  var al = state.alerts || {}, dot = (al.feedbackNew > 0 || al.errors24h > 0);\n  return '<div class=\"shell\"><aside class=\"side' + (state.menu ? \" open\" : \"\") + '\"><div class=\"brand\"><span class=\"logo\">N</span><span>NexoraCore</span></div><nav class=\"nav\">' + nav + \"</nav></aside>\" +\n    '<main class=\"main\"><div class=\"top\"><button class=\"btn burger\" data-act=\"menu\">☰</button><input id=\"gs\" class=\"gs\" placeholder=\"' + t(\"search_page\") + '\" autocomplete=\"off\"><div class=\"sp\"></div>' +\n    '<button class=\"btn sm\" data-act=\"lang\">' + (state.lang === \"fa\" ? \"EN\" : \"فا\") + '</button><button class=\"bell\" data-act=\"bell\" title=\"' + (dot ? \"\" : t(\"bell_none\")) + '\"><svg class=\"ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + ICONS.notifications + '</svg><i id=\"belldot\" class=\"' + (dot ? \"on\" : \"\") + '\"></i></button>' +\n    '<div class=\"avatar\">' + esc(state.me.user.slice(0, 2).toUpperCase()) + '</div><span class=\"uname\">' + esc(state.me.user) + '<small>' + t(\"r_\" + state.me.role) + '</small></span><button class=\"btn sm\" data-act=\"logout\">' + t(\"logout\") + \"</button></div>\" +\n    '<div id=\"view\">' + inner + \"</div></main></div>\";\n}\nfunction authBox() {\n  var lang = '<button type=\"button\" class=\"btn sm\" data-act=\"lang\">' + (state.lang === \"fa\" ? \"EN\" : \"فا\") + \"</button>\";\n  if (state.setup) {\n    return '<div class=\"login\"><form class=\"box\" data-form=\"setup\"><div class=\"brand\"><span class=\"logo\">N</span><span>' + t(\"app\") + '</span></div><h3>' + t(\"setup_title\") + '</h3><div class=\"note\">' + t(\"setup_warn\") + '</div><p class=\"muted\">' + t(\"setup_hint\") + \"</p>\" +\n      '<label>' + t(\"user\") + '</label><input name=\"username\" autocomplete=\"username\" required minlength=\"3\" maxlength=\"40\"><label>' + t(\"pass\") + '</label><input name=\"password\" type=\"password\" autocomplete=\"new-password\" required minlength=\"10\"><label>' + t(\"confirm_pw\") + '</label><input name=\"password2\" type=\"password\" autocomplete=\"new-password\" required minlength=\"10\">' +\n      '<div style=\"margin-top:14px\" class=\"row sp\"><button class=\"btn pr\">' + t(\"create_account\") + \"</button>\" + lang + \"</div></form></div>\";\n  }\n  return '<div class=\"login\"><form class=\"box\" data-form=\"login\"><div class=\"brand\"><span class=\"logo\">N</span><span>' + t(\"app\") + '</span></div><p class=\"muted\">' + t(\"slogan\") + \"</p>\" +\n    '<label>' + t(\"user\") + '</label><input name=\"username\" autocomplete=\"username\" required><label>' + t(\"pass\") + '</label><input name=\"password\" type=\"password\" autocomplete=\"current-password\" required>' +\n    '<div style=\"margin-top:14px\" class=\"row sp\"><button class=\"btn pr\">' + t(\"signin\") + \"</button>\" + lang + \"</div></form></div>\";\n}\nfunction render() {\n  document.documentElement.lang = state.lang;\n  document.documentElement.dir = state.lang === \"fa\" ? \"rtl\" : \"ltr\";\n  var app = $(\"#app\");\n  if (!state.me) { app.innerHTML = authBox(); return; }\n  app.innerHTML = shell('<div class=\"empty\">…</div>');\n  load();\n}\nfunction paintBell() {\n  var d = $(\"#belldot\"); if (!d) return;\n  var al = state.alerts || {};\n  d.className = (al.feedbackNew > 0 || al.errors24h > 0) ? \"on\" : \"\";\n}\nfunction setView(html) { var v = $(\"#view\"); if (v) v.innerHTML = html; }\n\nfunction load() {\n  api(\"/me\").then(function (r) { state.alerts = r.alerts; paintBell(); }).catch(function () {});\n  var p = state.page;\n  var f = { dashboard: pDash, releases: pReleases, servers: pServers, configs: pConfigs, devices: pDevices, reports: pReports, notifications: pAnn, support: pSupport, settings: pSettings }[p];\n  f().catch(function (e) { if (e.message !== \"unauthorized\") setView('<div class=\"empty\">' + esc(errMsg(e)) + \"</div>\"); });\n}\nfunction head(title, sub, right) { return '<div class=\"row sp\"><div><h1>' + title + '</h1><div class=\"subt\">' + (sub || \"\") + \"</div></div><div class=\\\"row\\\">\" + (right || \"\") + \"</div></div>\"; }\nfunction badge(cls, txt) { return '<span class=\"badge ' + cls + '\">' + esc(txt) + \"</span>\"; }\n\n// ---------- pages ----------\nfunction pDash() {\n  return api(\"/stats?days=\" + state.days).then(function (s) {\n    var tt = s.totals, cn = s.connections, pv = s.prev;\n    var last14 = function (a) { return a.slice(-14).map(function (x) { return x.n; }); };\n    var rate = cn.rate === null ? '<span class=\"muted\" style=\"font-size:14px\">' + t(\"unavailable\") + \"</span>\" : (cn.rate * 100).toFixed(1) + \"%\";\n    var sel = '<select class=\"rangesel\" data-sel=\"days\">' + [7, 30, 90].map(function (d) { return '<option value=\"' + d + '\" ' + (state.days === d ? \"selected\" : \"\") + \">\" + t(\"d\" + d) + \"</option>\"; }).join(\"\") + \"</select>\";\n    var verItems = s.versions.map(function (v) { return { label: (v.version_name || \"?\") + \" (\" + v.version_code + \")\", n: v.n }; });\n    var verTot = s.versions.reduce(function (a, v) { return a + v.n; }, 0);\n    var verRows = s.versions.length ? s.versions.map(function (v, i) {\n      var chip = v.rstatus === \"disabled\" ? badge(\"b-err\", t(\"disabled\")) : (v.rlatest ? badge(\"b-gold\", t(\"latest\")) : (v.rstatus === \"active\" ? badge(\"b-ok\", t(\"active\")) : badge(\"b-mute\", t(\"unknown\"))));\n      return '<tr><td><span class=\"vdot\" style=\"background:' + COLORS[i % COLORS.length] + '\">' + esc(String(v.version_name || \"?\").slice(0, 1)) + \"</span> \" + esc(v.version_name || \"?\") + '</td><td>' + v.version_code + \"</td><td>\" + nf(v.n) + \"</td><td>\" + (verTot ? Math.round(v.n / verTot * 100) : 0) + \"%</td><td>\" + chip + \"</td></tr>\";\n    }).join(\"\") : '<tr><td colspan=\"5\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    var errRows = s.errors.length ? s.errors.map(function (e) { return \"<tr><td>\" + fd(e.ts) + \"</td><td>\" + badge(\"b-err\", e.type) + \"</td><td>\" + esc(e.version_code || \"—\") + \"</td><td>\" + esc(e.detail || \"—\") + \"</td></tr>\"; }).join(\"\") : '<tr><td colspan=\"4\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    var act = s.activity.length ? s.activity.map(function (a) { return \"<tr><td>\" + fd(a.ts) + \"</td><td>\" + esc(a.actor) + \"</td><td>\" + esc(a.action) + '</td><td class=\"muted\">' + esc(a.detail || \"\") + \"</td></tr>\"; }).join(\"\") : '<tr><td colspan=\"4\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    var sh = { up: 0, slow: 0, down: 0, unknown: 0 };\n    s.servers.forEach(function (x) { sh[x.health] = x.n; });\n    var shTotal = sh.up + sh.slow + sh.down + sh.unknown;\n    var top = s.errorTop.length ? s.errorTop.map(function (e) { return \"<tr><td>\" + esc(e.detail) + \"</td><td>\" + e.n + \"</td></tr>\"; }).join(\"\") : '<tr><td colspan=\"2\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    var r7 = s.opens.slice(-7), o7 = s.connections.okDaily.slice(-7);\n    var dr = s.keys[0] + \" → \" + s.keys[s.keys.length - 1];\n    setView(head(t(\"overview\"), t(\"date_range\") + \": \" + dr, sel) +\n      '<div class=\"note\">' + t(\"note_install\") + \"</div>\" +\n      '<div class=\"grid g4\">' +\n      '<div class=\"card stat p\"><div class=\"l\">' + t(\"total_installs\") + '</div><div class=\"v\">' + nf(tt.installs) + \" \" + delta(tt.new7, pv.new7) + '</div><div class=\"n\">' + t(\"new_today\") + \" +\" + nf(tt.newToday) + \" · \" + t(\"new7\") + \" +\" + nf(tt.new7) + \" · \" + t(\"new30\") + \" +\" + nf(tt.new30) + \"</div>\" + spark(last14(s.growth), \"#a78bfa\") + \"</div>\" +\n      '<div class=\"card stat c\"><div class=\"l\">' + t(\"active7\") + '</div><div class=\"v\">' + nf(tt.active7) + '</div><div class=\"n\">' + t(\"active1\") + \": \" + nf(tt.active1) + \" · \" + t(\"active30\") + \": \" + nf(tt.active30) + \"</div>\" + spark(last14(s.opens), \"#22d3ee\") + \"</div>\" +\n      '<div class=\"card stat p\"><div class=\"l\">' + t(\"conn_rate\") + '</div><div class=\"v\">' + rate + \" \" + deltaPt(cn.rate, pv.connRate) + '</div><div class=\"n\">✓ ' + nf(cn.ok) + \" · ✗ \" + nf(cn.fail) + \"</div>\" + spark(last14(cn.okDaily), \"#a78bfa\") + \"</div>\" +\n      '<div class=\"card stat c\"><div class=\"l\">' + t(\"latest_ver\") + '</div><div class=\"v\">' + (s.latest ? esc(s.latest.version_name) : \"—\") + '</div><div class=\"n\">' + (s.latest ? \"code \" + s.latest.version_code : t(\"unavailable\")) + \"</div>\" + miniBars(last14(s.opens), \"#22d3ee\") + \"</div></div>\" +\n      '<div class=\"grid g21\" style=\"margin-top:14px\"><div class=\"card\"><h3>' + t(\"growth\") + \"</h3>\" + area(s.growth, \"#a855f7\") + '</div><div class=\"card\"><h3>' + t(\"ver_dist\") + \"</h3>\" + donut(verItems) + \"</div></div>\" +\n      '<div class=\"grid g21\" style=\"margin-top:14px\"><div class=\"card\"><h3>' + t(\"engagement\") + '</h3><div class=\"legend\" style=\"margin:0 0 6px\"><span><i class=\"dot\" style=\"background:#a78bfa\"></i>' + t(\"opens_short\") + '</span><span><i class=\"dot\" style=\"background:#22d3ee\"></i>' + t(\"ok_short\") + \"</span></div>\" + (s.telemetryEvents ? bars2(r7, o7) : '<div class=\"empty\">' + t(\"no_data\") + \"</div>\") + '</div><div class=\"card\"><h3>' + t(\"versions_tbl\") + '</h3><div class=\"tw\"><table><thead><tr><th>' + t(\"vname\") + \"</th><th>\" + t(\"vcode\") + \"</th><th>\" + t(\"devices\") + \"</th><th>\" + t(\"share\") + \"</th><th>\" + t(\"status\") + \"</th></tr></thead><tbody>\" + verRows + \"</tbody></table></div></div></div>\" +\n      '<div class=\"grid g2\" style=\"margin-top:14px\"><div class=\"card\"><h3>' + t(\"recent_errors\") + '</h3><div class=\"tw\"><table><thead><tr><th>' + t(\"time\") + \"</th><th>\" + t(\"type\") + \"</th><th>\" + t(\"version\") + \"</th><th>\" + t(\"detail\") + \"</th></tr></thead><tbody>\" + errRows + '</tbody></table></div></div>' +\n      '<div class=\"card\"><h3>' + t(\"activity\") + '</h3><div class=\"tw\"><table><thead><tr><th>' + t(\"time\") + \"</th><th>\" + t(\"user\") + \"</th><th>\" + t(\"action\") + \"</th><th>\" + t(\"detail\") + \"</th></tr></thead><tbody>\" + act + \"</tbody></table></div></div></div>\" +\n      '<div class=\"grid g2\" style=\"margin-top:14px\"><div class=\"card\"><h3>' + t(\"srv_health\") + '</h3><div class=\"row\">' + badge(\"b-ok\", t(\"up\") + \" \" + sh.up) + \" \" + badge(\"b-warn\", t(\"slow\") + \" \" + sh.slow) + \" \" + badge(\"b-err\", t(\"down\") + \" \" + sh.down) + \" \" + badge(\"b-mute\", t(\"unknown\") + \" \" + sh.unknown) + \"</div>\" + (shTotal ? \"\" : '<div class=\"empty\">' + t(\"no_data\") + \"</div>\") + '</div><div class=\"card\"><h3>' + t(\"err_top\") + \"</h3><table><tbody>\" + top + \"</tbody></table></div></div>\");\n  });\n}\n\nfunction pReleases() {\n  return Promise.all([api(\"/releases\"), api(\"/settings\")]).then(function (r) {\n    var rows = r[0].rows, st = r[1].settings, w = canWrite();\n    var tr = rows.length ? rows.map(function (x) {\n      var btns = w ? '<button class=\"btn sm\" data-act=\"rel-edit\" data-id=\"' + x.id + '\">' + t(\"edit\") + \"</button> \" +\n        (x.status === \"active\" ? '<button class=\"btn sm dg\" data-act=\"rel-status\" data-id=\"' + x.id + '\" data-v=\"disabled\">' + t(\"disable\") + \"</button> \" : '<button class=\"btn sm\" data-act=\"rel-status\" data-id=\"' + x.id + '\" data-v=\"active\">' + t(\"enable\") + \"</button> \") +\n        (!x.is_latest && x.status === \"active\" ? '<button class=\"btn sm\" data-act=\"rel-latest\" data-id=\"' + x.id + '\">' + t(\"set_latest\") + \"</button>\" : \"\") : \"\";\n      return \"<tr><td>\" + esc(x.version_name) + \"</td><td>\" + x.version_code + \"</td><td>\" + fd(x.release_date) + \"</td><td>\" + badge(x.status === \"active\" ? \"b-ok\" : \"b-err\", t(x.status)) + (x.is_latest ? \" \" + badge(\"b-gold\", t(\"latest\")) : \"\") + \"</td><td>\" + nf(x.devices) + \"</td><td>\" + btns + \"</td></tr>\";\n    }).join(\"\") : '<tr><td colspan=\"6\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    window.__rel = rows;\n    setView(head(t(\"releases\"), \"\", w ? '<button class=\"btn pr\" data-act=\"rel-new\">' + t(\"publish\") + \"</button>\" : \"\") +\n      '<div class=\"note\">' + t(\"force_note\") + \"</div>\" +\n      '<div class=\"card\"><h3>' + t(\"releases\") + '</h3><div class=\"tw\"><table><thead><tr><th>' + t(\"vname\") + \"</th><th>\" + t(\"vcode\") + \"</th><th>\" + t(\"date\") + \"</th><th>\" + t(\"status\") + \"</th><th>\" + t(\"devs30\") + \"</th><th>\" + t(\"actions\") + \"</th></tr></thead><tbody>\" + tr + \"</tbody></table></div></div>\" +\n      '<div class=\"card\" style=\"margin-top:14px\"><h3>' + t(\"access\") + '</h3><form data-form=\"access\"><label>' + t(\"min_vc\") + '</label><input name=\"min_version_code\" type=\"number\" min=\"0\" value=\"' + esc(st.min_version_code || 0) + '\"><div class=\"muted\">' + t(\"min_hint\") + \"</div>\" +\n      '<label>' + t(\"d_msg_fa\") + '</label><textarea name=\"default_update_msg_fa\">' + esc(st.default_update_msg_fa || \"\") + '</textarea><label>' + t(\"d_msg_en\") + '</label><textarea name=\"default_update_msg_en\">' + esc(st.default_update_msg_en || \"\") + \"</textarea>\" +\n      '<div class=\"chk\"><input type=\"checkbox\" id=\"mo\" name=\"maintenance_on\" ' + (st.maintenance_on === \"1\" ? \"checked\" : \"\") + '><label for=\"mo\" style=\"margin:0\">' + t(\"maint\") + '</label></div><div class=\"muted\">' + t(\"maint_hint\") + \"</div>\" +\n      '<label>' + t(\"maint_msg_fa\") + '</label><textarea name=\"maintenance_msg_fa\">' + esc(st.maintenance_msg_fa || \"\") + '</textarea><label>' + t(\"maint_msg_en\") + '</label><textarea name=\"maintenance_msg_en\">' + esc(st.maintenance_msg_en || \"\") + \"</textarea>\" +\n      (w ? '<div style=\"margin-top:12px\"><button class=\"btn pr\">' + t(\"save\") + \"</button></div>\" : \"\") + \"</form></div>\");\n  });\n}\nfunction relForm(x) {\n  x = x || {};\n  return '<form class=\"box\" data-form=\"release\" data-id=\"' + (x.id || \"\") + '\"><h3>' + (x.id ? t(\"edit\") : t(\"publish\")) + \"</h3>\" +\n    '<label>' + t(\"vcode\") + '</label><input name=\"version_code\" type=\"number\" min=\"1\" required value=\"' + esc(x.version_code || \"\") + '\" ' + (x.id ? \"readonly\" : \"\") + '><label>' + t(\"vname\") + '</label><input name=\"version_name\" required value=\"' + esc(x.version_name || \"\") + '\">' +\n    '<label>' + t(\"apk\") + '</label><input name=\"apk_url\" placeholder=\"https://\" value=\"' + esc(x.apk_url || \"\") + '\"><label>' + t(\"minand\") + '</label><input name=\"min_android\" type=\"number\" value=\"' + esc(x.min_android || 24) + '\">' +\n    '<label>' + t(\"notes\") + '</label><textarea name=\"notes\">' + esc(x.notes || \"\") + '</textarea><label>' + t(\"msg_fa\") + '</label><textarea name=\"msg_fa\">' + esc(x.msg_fa || \"\") + '</textarea><label>' + t(\"msg_en\") + '</label><textarea name=\"msg_en\">' + esc(x.msg_en || \"\") + \"</textarea>\" +\n    '<div class=\"chk\"><input type=\"checkbox\" id=\"il\" name=\"is_latest\" ' + (x.is_latest ? \"checked\" : \"\") + '><label for=\"il\" style=\"margin:0\">' + t(\"is_latest\") + '</label></div><div class=\"row\"><button class=\"btn pr\">' + t(\"save\") + '</button><button type=\"button\" class=\"btn\" data-act=\"modal-close\">' + t(\"cancel\") + \"</button></div></form>\";\n}\n\nfunction pServers() {\n  return api(\"/servers\").then(function (r) {\n    var w = canWrite();\n    window.__srv = r.rows;\n    var tr = r.rows.length ? r.rows.map(function (s) {\n      var hc = { up: \"b-ok\", slow: \"b-warn\", down: \"b-err\", unknown: \"b-mute\" }[s.health] || \"b-mute\";\n      return \"<tr><td>\" + esc(s.flag || \"\") + \" \" + esc(s.name) + \"</td><td>\" + esc(s.country || \"\") + \" \" + esc(s.location || \"\") + \"</td><td>\" + esc(s.address) + \":\" + s.port + \"</td><td>\" + s.priority + \"</td><td>\" + badge(s.enabled ? \"b-ok\" : \"b-mute\", s.enabled ? t(\"enabled\") : t(\"disabled\")) + \"</td><td>\" + badge(hc, t(s.health)) + \"</td><td>\" + (s.latency_ms === null ? \"—\" : s.latency_ms + \" ms\") + \"</td><td>\" + fd(s.last_check) + \"</td><td>\" +\n        (w ? '<button class=\"btn sm\" data-act=\"srv-check\" data-id=\"' + s.id + '\">' + t(\"check\") + '</button> <button class=\"btn sm\" data-act=\"srv-edit\" data-id=\"' + s.id + '\">' + t(\"edit\") + '</button> <button class=\"btn sm dg\" data-act=\"srv-del\" data-id=\"' + s.id + '\">' + t(\"del\") + \"</button>\" : \"\") + \"</td></tr>\";\n    }).join(\"\") : '<tr><td colspan=\"9\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    setView(head(t(\"servers\"), \"\", w ? '<button class=\"btn\" data-act=\"srv-all\">' + t(\"check_all\") + '</button><button class=\"btn pr\" data-act=\"srv-new\">' + t(\"add\") + \"</button>\" : \"\") + '<div class=\"note\">' + t(\"srv_note\") + '</div><div class=\"card\"><div class=\"tw\"><table><thead><tr><th>' + t(\"name\") + \"</th><th>\" + t(\"location\") + \"</th><th>\" + t(\"address\") + \"</th><th>\" + t(\"priority\") + \"</th><th>\" + t(\"status\") + \"</th><th>\" + t(\"health\") + \"</th><th>\" + t(\"latency\") + \"</th><th>\" + t(\"last_check\") + \"</th><th></th></tr></thead><tbody>\" + tr + \"</tbody></table></div></div>\");\n  });\n}\nfunction srvForm(x) {\n  x = x || {};\n  return '<form class=\"box\" data-form=\"server\" data-id=\"' + (x.id || \"\") + '\"><h3>' + (x.id ? t(\"edit\") : t(\"add\")) + \"</h3>\" +\n    '<label>' + t(\"name\") + '</label><input name=\"name\" required value=\"' + esc(x.name || \"\") + '\"><div class=\"grid g2\"><div><label>' + t(\"country\") + '</label><input name=\"country\" value=\"' + esc(x.country || \"\") + '\"></div><div><label>' + t(\"flag\") + '</label><input name=\"flag\" value=\"' + esc(x.flag || \"\") + '\"></div></div>' +\n    '<label>' + t(\"location\") + '</label><input name=\"location\" value=\"' + esc(x.location || \"\") + '\"><label>' + t(\"address\") + '</label><input name=\"address\" required value=\"' + esc(x.address || \"\") + '\"><div class=\"grid g2\"><div><label>' + t(\"port\") + '</label><input name=\"port\" type=\"number\" value=\"' + esc(x.port || 443) + '\"></div><div><label>' + t(\"priority\") + '</label><input name=\"priority\" type=\"number\" value=\"' + esc(x.priority === undefined ? 100 : x.priority) + '\"></div></div>' +\n    '<div class=\"chk\"><input type=\"checkbox\" id=\"en\" name=\"enabled\" ' + (x.id && !x.enabled ? \"\" : \"checked\") + '><label for=\"en\" style=\"margin:0\">' + t(\"enabled\") + '</label></div><div class=\"row\"><button class=\"btn pr\">' + t(\"save\") + '</button><button type=\"button\" class=\"btn\" data-act=\"modal-close\">' + t(\"cancel\") + \"</button></div></form>\";\n}\n\nfunction pConfigs() {\n  if (state.me.role === \"viewer\") { setView(head(t(\"configs\"), \"\", \"\") + '<div class=\"note\">' + t(\"cfg_viewer\") + \"</div>\"); return Promise.resolve(); }\n  return Promise.all([api(\"/configs\"), api(\"/subscription\")]).then(function (r) {\n    window.__cfg = r[0].rows;\n    var tr = r[0].rows.length ? r[0].rows.map(function (c) {\n      return \"<tr><td>\" + esc(c.name) + \"</td><td>\" + esc(c.preview) + \"</td><td>\" + badge(c.enabled ? \"b-ok\" : \"b-mute\", c.enabled ? t(\"enabled\") : t(\"disabled\")) + \"</td><td>\" + (c.expires_at ? fd(c.expires_at) : t(\"never\")) + '</td><td><button class=\"btn sm\" data-act=\"cfg-edit\" data-id=\"' + c.id + '\">' + t(\"edit\") + '</button> <button class=\"btn sm\" data-act=\"cfg-toggle\" data-id=\"' + c.id + '\" data-v=\"' + (c.enabled ? 0 : 1) + '\">' + (c.enabled ? t(\"disable\") : t(\"enable\")) + '</button> <button class=\"btn sm dg\" data-act=\"cfg-del\" data-id=\"' + c.id + '\">' + t(\"del\") + \"</button></td></tr>\";\n    }).join(\"\") : '<tr><td colspan=\"5\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    setView(head(t(\"configs\"), \"\", '<button class=\"btn pr\" data-act=\"cfg-new\">' + t(\"add\") + \"</button>\") + '<div class=\"note\">' + t(\"cfg_note\") + \"</div>\" +\n      '<div class=\"card\"><h3>' + t(\"sub_url\") + '</h3><input id=\"suburl\" readonly value=\"' + esc(r[1].url) + '\" dir=\"ltr\"><div class=\"row\" style=\"margin-top:10px\"><button class=\"btn\" data-act=\"sub-copy\">' + t(\"copy\") + '</button><button class=\"btn dg\" data-act=\"sub-rotate\">' + t(\"rotate\") + '</button></div><div class=\"muted\" style=\"margin-top:8px\">' + t(\"rotate_hint\") + \"</div></div>\" +\n      '<div class=\"card\" style=\"margin-top:14px\"><div class=\"tw\"><table><thead><tr><th>' + t(\"name\") + \"</th><th>\" + t(\"address\") + \"</th><th>\" + t(\"status\") + \"</th><th>\" + t(\"expires\") + \"</th><th></th></tr></thead><tbody>\" + tr + \"</tbody></table></div></div>\");\n  });\n}\nfunction cfgForm(x) {\n  x = x || {};\n  return '<form class=\"box\" data-form=\"config\" data-id=\"' + (x.id || \"\") + '\"><h3>' + (x.id ? t(\"edit\") : t(\"add\")) + \"</h3>\" +\n    '<label>' + t(\"name\") + '</label><input name=\"name\" required maxlength=\"80\" value=\"' + esc(x.name || \"\") + '\"><label>' + t(\"cfg_link\") + '</label><textarea name=\"link\" dir=\"ltr\" ' + (x.id ? \"\" : \"required\") + ' placeholder=\"' + (x.id ? t(\"cfg_keep\") : \"vless://...\") + '\"></textarea>' +\n    '<label>' + t(\"expires\") + '</label><input type=\"date\" name=\"expires_at\" value=\"' + (x.expires_at ? new Date(x.expires_at).toISOString().slice(0, 10) : \"\") + '\">' +\n    '<div class=\"chk\"><input type=\"checkbox\" id=\"ce\" name=\"enabled\" ' + (x.id && !x.enabled ? \"\" : \"checked\") + '><label for=\"ce\" style=\"margin:0\">' + t(\"enabled\") + '</label></div><div class=\"row\"><button class=\"btn pr\">' + t(\"save\") + '</button><button type=\"button\" class=\"btn\" data-act=\"modal-close\">' + t(\"cancel\") + \"</button></div></form>\";\n}\n\nvar devState = { off: 0, version: 0 };\nfunction pDevices() {\n  return Promise.all([api(\"/devices?limit=50&offset=\" + devState.off + (devState.version ? \"&version=\" + devState.version : \"\")), api(\"/releases\")]).then(function (r) {\n    var opts = '<option value=\"0\">' + t(\"all\") + \"</option>\" + r[1].rows.map(function (x) { return '<option value=\"' + x.version_code + '\" ' + (devState.version === x.version_code ? \"selected\" : \"\") + \">\" + esc(x.version_name) + \" (\" + x.version_code + \")</option>\"; }).join(\"\");\n    var cls = { current: \"b-ok\", outdated: \"b-warn\", blocked: \"b-err\" };\n    var tr = r[0].rows.length ? r[0].rows.map(function (d) { return \"<tr><td>\" + esc(d.install_id) + \"</td><td>\" + esc(d.version_name || \"\") + \" (\" + (d.version_code || \"—\") + \")</td><td>\" + (d.sdk || \"—\") + \"</td><td>\" + fd(d.first_seen) + \"</td><td>\" + fd(d.last_seen) + \"</td><td>\" + badge(cls[d.update_status], t(d.update_status)) + \"</td></tr>\"; }).join(\"\") : '<tr><td colspan=\"6\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    setView(head(t(\"devices\"), t(\"total\") + \": \" + nf(r[0].total), '<select data-sel=\"devver\" style=\"width:auto\">' + opts + \"</select>\") +\n      '<div class=\"note\">' + t(\"note_install\") + '</div><div class=\"card\"><div class=\"tw\"><table><thead><tr><th>' + t(\"installid\") + \"</th><th>\" + t(\"version\") + \"</th><th>\" + t(\"android\") + \"</th><th>\" + t(\"first_seen\") + \"</th><th>\" + t(\"last_seen\") + \"</th><th>\" + t(\"upd\") + \"</th></tr></thead><tbody>\" + tr + '</tbody></table></div><div class=\"row sp\" style=\"margin-top:10px\"><button class=\"btn sm\" data-act=\"dev-prev\" ' + (devState.off ? \"\" : \"disabled\") + \">\" + t(\"prev\") + '</button><button class=\"btn sm\" data-act=\"dev-next\" ' + (devState.off + 50 < r[0].total ? \"\" : \"disabled\") + \">\" + t(\"next\") + \"</button></div></div>\");\n  });\n}\n\nvar repState = { type: \"installs\", from: \"\", to: \"\" };\nfunction pReports() {\n  var today = new Date().toISOString().slice(0, 10), ago = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);\n  repState.from = repState.from || ago; repState.to = repState.to || today;\n  var opts = [\"installs\", \"devices\", \"versions\", \"connections\", \"errors\", \"servers\"].map(function (k) { return '<option value=\"' + k + '\" ' + (repState.type === k ? \"selected\" : \"\") + \">\" + t(\"r_\" + k) + \"</option>\"; }).join(\"\");\n  setView(head(t(\"reports\"), \"\", \"\") + '<div class=\"card\"><form data-form=\"report\" class=\"grid g4\"><div><label>' + t(\"rep_type\") + '</label><select name=\"type\">' + opts + '</select></div><div><label>' + t(\"from\") + '</label><input type=\"date\" name=\"from\" value=\"' + repState.from + '\"></div><div><label>' + t(\"to\") + '</label><input type=\"date\" name=\"to\" value=\"' + repState.to + '\"></div><div style=\"align-self:end\" class=\"row\"><button class=\"btn pr\">' + t(\"run\") + '</button><a class=\"btn\" id=\"csvlink\" href=\"#\">' + t(\"csv\") + '</a></div></form></div><div class=\"card\" style=\"margin-top:14px\" id=\"repout\"><div class=\"empty\">…</div></div>');\n  return runReport();\n}\nfunction runReport() {\n  var q = \"from=\" + repState.from + \"&to=\" + repState.to;\n  var a = $(\"#csvlink\"); if (a) a.href = \"/api/admin/reports/\" + repState.type + \"?\" + q + \"&format=csv\";\n  return api(\"/reports/\" + repState.type + \"?\" + q).then(function (r) {\n    var o = $(\"#repout\"); if (!o) return;\n    if (!r.rows.length) { o.innerHTML = '<div class=\"empty\">' + t(\"no_data\") + \"</div>\"; return; }\n    o.innerHTML = '<div class=\"tw\"><table><thead><tr>' + r.cols.map(function (c) { return \"<th>\" + esc(c) + \"</th>\"; }).join(\"\") + \"</tr></thead><tbody>\" + r.rows.slice(0, 200).map(function (row) { return \"<tr>\" + r.cols.map(function (c) { return \"<td>\" + esc(row[c]) + \"</td>\"; }).join(\"\") + \"</tr>\"; }).join(\"\") + \"</tbody></table></div>\";\n  }).catch(function (e) { var o = $(\"#repout\"); if (o) o.innerHTML = '<div class=\"empty\">' + esc(errMsg(e)) + \"</div>\"; });\n}\n\nfunction pAnn() {\n  return api(\"/announcements\").then(function (r) {\n    var w = canWrite(); window.__ann = r.rows;\n    var tr = r.rows.length ? r.rows.map(function (a) { return \"<tr><td>\" + badge(\"b-mute\", t(\"k_\" + a.kind)) + \"</td><td>\" + esc(a.title_fa || a.title_en) + \"</td><td>\" + badge(a.published ? \"b-ok\" : \"b-mute\", a.published ? t(\"published\") : \"—\") + \"</td><td>\" + fd(a.starts_at) + \" → \" + fd(a.ends_at) + \"</td><td>\" + (w ? '<button class=\"btn sm\" data-act=\"ann-edit\" data-id=\"' + a.id + '\">' + t(\"edit\") + '</button> <button class=\"btn sm dg\" data-act=\"ann-del\" data-id=\"' + a.id + '\">' + t(\"del\") + \"</button>\" : \"\") + \"</td></tr>\"; }).join(\"\") : '<tr><td colspan=\"5\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    setView(head(t(\"notifications\"), \"\", w ? '<button class=\"btn pr\" data-act=\"ann-new\">' + t(\"new_ann\") + \"</button>\" : \"\") + '<div class=\"note\">' + t(\"ann_note\") + '</div><div class=\"card\"><div class=\"tw\"><table><thead><tr><th>' + t(\"kind\") + \"</th><th>\" + t(\"title_fa\") + \"</th><th>\" + t(\"status\") + \"</th><th>\" + t(\"starts\") + \"</th><th></th></tr></thead><tbody>\" + tr + \"</tbody></table></div></div>\");\n  });\n}\nfunction dtl(ms) { if (!ms) return \"\"; var d = new Date(ms - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); }\nfunction annForm(x) {\n  x = x || {};\n  var kinds = [\"general\", \"maintenance\", \"version\"].map(function (k) { return '<option value=\"' + k + '\" ' + (x.kind === k ? \"selected\" : \"\") + \">\" + t(\"k_\" + k) + \"</option>\"; }).join(\"\");\n  return '<form class=\"box\" data-form=\"ann\" data-id=\"' + (x.id || \"\") + '\"><h3>' + (x.id ? t(\"edit\") : t(\"new_ann\")) + '</h3><label>' + t(\"kind\") + '</label><select name=\"kind\">' + kinds + '</select>' +\n    '<label>' + t(\"title_fa\") + '</label><input name=\"title_fa\" value=\"' + esc(x.title_fa || \"\") + '\"><label>' + t(\"title_en\") + '</label><input name=\"title_en\" value=\"' + esc(x.title_en || \"\") + '\"><label>' + t(\"body_fa\") + '</label><textarea name=\"body_fa\">' + esc(x.body_fa || \"\") + '</textarea><label>' + t(\"body_en\") + '</label><textarea name=\"body_en\">' + esc(x.body_en || \"\") + \"</textarea>\" +\n    '<div class=\"grid g2\"><div><label>' + t(\"starts\") + '</label><input type=\"datetime-local\" name=\"starts_at\" value=\"' + dtl(x.starts_at) + '\"></div><div><label>' + t(\"ends\") + '</label><input type=\"datetime-local\" name=\"ends_at\" value=\"' + dtl(x.ends_at) + '\"></div></div>' +\n    '<div class=\"chk\"><input type=\"checkbox\" id=\"pb\" name=\"published\" ' + (x.published ? \"checked\" : \"\") + '><label for=\"pb\" style=\"margin:0\">' + t(\"published\") + '</label></div><div class=\"row\"><button class=\"btn pr\">' + t(\"save\") + '</button><button type=\"button\" class=\"btn\" data-act=\"modal-close\">' + t(\"cancel\") + \"</button></div></form>\";\n}\n\nfunction pSupport() {\n  return api(\"/feedback\").then(function (r) {\n    var w = canWrite();\n    var tr = r.rows.length ? r.rows.map(function (f) {\n      var sel = [\"new\", \"in_progress\", \"resolved\"].map(function (s) { return '<option value=\"' + s + '\" ' + (f.status === s ? \"selected\" : \"\") + \">\" + t(\"s_\" + s) + \"</option>\"; }).join(\"\");\n      return \"<tr><td>\" + fd(f.ts) + \"</td><td>\" + badge(\"b-mute\", f.kind || \"\") + \" v\" + esc(f.version_code || \"—\") + \"</td><td style=\\\"max-width:320px;word-break:break-word\\\">\" + esc(f.message) + '</td><td><select data-fb=\"' + f.id + '\" ' + (w ? \"\" : \"disabled\") + \">\" + sel + '</select></td><td><input data-fbn=\"' + f.id + '\" value=\"' + esc(f.note || \"\") + '\" ' + (w ? \"\" : \"disabled\") + \"></td><td>\" + (w ? '<button class=\"btn sm\" data-act=\"fb-save\" data-id=\"' + f.id + '\">' + t(\"save\") + \"</button>\" : \"\") + \"</td></tr>\";\n    }).join(\"\") : '<tr><td colspan=\"6\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\";\n    setView(head(t(\"support\"), \"\", \"\") + '<div class=\"card\"><div class=\"tw\"><table><thead><tr><th>' + t(\"time\") + \"</th><th>\" + t(\"type\") + \"</th><th>\" + t(\"message\") + \"</th><th>\" + t(\"status\") + \"</th><th>\" + t(\"note\") + \"</th><th></th></tr></thead><tbody>\" + tr + \"</tbody></table></div></div>\");\n  });\n}\n\nfunction pSettings() {\n  var isOwner = state.me.role === \"owner\", w = canWrite();\n  return Promise.all([api(\"/settings\"), isOwner ? api(\"/users\") : Promise.resolve({ rows: [] }), w ? api(\"/audit\") : Promise.resolve({ rows: [] })]).then(function (r) {\n    var st = r[0].settings;\n    var f = function (k, lbl) { return \"<label>\" + t(lbl) + '</label><input name=\"' + k + '\" value=\"' + esc(st[k] || \"\") + '\">'; };\n    var ur = r[1].rows.map(function (u) {\n      var acts = u.role === \"owner\" ? \"\" : '<button class=\"btn sm\" data-act=\"usr-toggle\" data-id=\"' + u.id + '\" data-v=\"' + (u.disabled ? 0 : 1) + '\">' + (u.disabled ? t(\"enable\") : t(\"disable\")) + '</button> <button class=\"btn sm dg\" data-act=\"usr-del\" data-id=\"' + u.id + '\">' + t(\"del\") + \"</button>\";\n      return \"<tr><td>\" + esc(u.username) + \"</td><td>\" + t(\"r_\" + u.role) + \"</td><td>\" + badge(u.disabled ? \"b-err\" : \"b-ok\", u.disabled ? t(\"disabled\") : t(\"active\")) + \"</td><td>\" + acts + \"</td></tr>\";\n    }).join(\"\");\n    var ar = r[2].rows.map(function (a) { return \"<tr><td>\" + fd(a.ts) + \"</td><td>\" + esc(a.actor) + \"</td><td>\" + esc(a.action) + '</td><td class=\"muted\">' + esc(a.detail || \"\") + \"</td></tr>\"; }).join(\"\");\n    var acc = state.me.src === \"boot\" ? '<div class=\"note\">' + t(\"boot_acc_note\") + \"</div>\" :\n      '<form data-form=\"account\"><label>' + t(\"current_pw\") + '</label><input name=\"current_password\" type=\"password\" autocomplete=\"current-password\" required><label>' + t(\"new_username\") + '</label><input name=\"new_username\" autocomplete=\"username\" placeholder=\"' + esc(state.me.user) + '\"><label>' + t(\"new_pw\") + '</label><input name=\"new_password\" type=\"password\" autocomplete=\"new-password\" minlength=\"10\"><div style=\"margin-top:12px\"><button class=\"btn pr\">' + t(\"change_account\") + \"</button></div></form>\";\n    setView(head(t(\"settings\"), \"\", \"\") +\n      '<div class=\"card\"><h3>' + t(\"my_account\") + \"</h3>\" + acc + '<div style=\"margin-top:16px;border-top:1px solid var(--line);padding-top:14px\"><div class=\"muted\" style=\"margin-bottom:8px\">' + t(\"signout_all_hint\") + '</div><button class=\"btn dg\" data-act=\"signout-all\">' + t(\"signout_all\") + \"</button></div></div>\" +\n      '<div class=\"card\" style=\"margin-top:14px\"><h3>' + t(\"gen\") + '</h3><form data-form=\"settings\">' + f(\"app_name\", \"app_name\") + f(\"brand_text\", \"brand_text\") + f(\"website_url\", \"website_url\") + f(\"telegram_url\", \"telegram_url\") + f(\"support_contact\", \"support_contact\") + f(\"logo_url\", \"logo_url\") + (w ? '<div style=\"margin-top:12px\"><button class=\"btn pr\">' + t(\"save\") + \"</button></div>\" : \"\") + \"</form></div>\" +\n      (isOwner ? '<div class=\"card\" style=\"margin-top:14px\"><div class=\"row sp\"><h3>' + t(\"users\") + '</h3><button class=\"btn pr\" data-act=\"usr-new\">' + t(\"new_user\") + '</button></div><div class=\"tw\"><table><thead><tr><th>' + t(\"username\") + \"</th><th>\" + t(\"role\") + \"</th><th>\" + t(\"status\") + \"</th><th></th></tr></thead><tbody>\" + (ur || '<tr><td colspan=\"4\" class=\"empty\">' + t(\"no_data\") + \"</td></tr>\") + \"</tbody></table></div></div>\" : \"\") +\n      (w ? '<div class=\"card\" style=\"margin-top:14px\"><h3>' + t(\"audit\") + '</h3><div class=\"tw\"><table><thead><tr><th>' + t(\"time\") + \"</th><th>\" + t(\"user\") + \"</th><th>\" + t(\"action\") + \"</th><th>\" + t(\"detail\") + \"</th></tr></thead><tbody>\" + ar + \"</tbody></table></div></div>\" : \"\"));\n  });\n}\nfunction usrForm() {\n  return '<form class=\"box\" data-form=\"user\"><h3>' + t(\"new_user\") + '</h3><label>' + t(\"username\") + '</label><input name=\"username\" required><label>' + t(\"pw10\") + '</label><input name=\"password\" type=\"password\" required minlength=\"10\"><label>' + t(\"role\") + '</label><select name=\"role\"><option value=\"viewer\">' + t(\"r_viewer\") + '</option><option value=\"admin\">' + t(\"r_admin\") + '</option></select><div class=\"row\" style=\"margin-top:14px\"><button class=\"btn pr\">' + t(\"save\") + '</button><button type=\"button\" class=\"btn\" data-act=\"modal-close\">' + t(\"cancel\") + \"</button></div></form>\";\n}\n\n// ---------- events ----------\nfunction modal(html) { closeModal(); var d = document.createElement(\"div\"); d.className = \"modal\"; d.id = \"modal\"; d.innerHTML = html; document.body.appendChild(d); }\nfunction closeModal() { var m = $(\"#modal\"); if (m) m.remove(); }\nfunction done(msg) { closeModal(); toast(msg || t(\"saved\")); load(); }\nfunction fail(e) { toast(errMsg(e)); }\nfunction byId(list, id) { return (list || []).filter(function (x) { return String(x.id) === String(id); })[0]; }\n\ndocument.addEventListener(\"click\", function (ev) {\n  var el = ev.target.closest(\"[data-go],[data-act],[data-days]\");\n  if (!el) return;\n  if (el.dataset.go) { state.page = el.dataset.go; state.menu = false; if (el.dataset.go === \"devices\") devState.off = 0; render(); return; }\n  if (el.dataset.days) { state.days = Number(el.dataset.days); load(); return; }\n  var a = el.dataset.act, id = el.dataset.id;\n  if (a === \"menu\") { state.menu = !state.menu; var sd = $(\".side\"); if (sd) sd.classList.toggle(\"open\", state.menu); }\n  else if (a === \"lang\") { state.lang = state.lang === \"fa\" ? \"en\" : \"fa\"; localStorage.setItem(\"lang\", state.lang); render(); }\n  else if (a === \"logout\") { api(\"/logout\", \"POST\").finally(function () { state.me = null; render(); }); }\n  else if (a === \"modal-close\") closeModal();\n  else if (a === \"bell\") { var al = state.alerts || {}; state.page = al.feedbackNew > 0 ? \"support\" : \"dashboard\"; render(); }\n  else if (a === \"signout-all\") { api(\"/signout-all\", \"POST\").then(function (r) { state.csrf = r.csrf; toast(t(\"saved\")); }).catch(fail); }\n  else if (a === \"rel-new\") modal(relForm());\n  else if (a === \"rel-edit\") modal(relForm(byId(window.__rel, id)));\n  else if (a === \"rel-status\") { api(\"/releases/\" + id, \"PUT\", { status: el.dataset.v }).then(function () { done(); }).catch(fail); }\n  else if (a === \"rel-latest\") { api(\"/releases/\" + id, \"PUT\", { is_latest: true }).then(function () { done(); }).catch(fail); }\n  else if (a === \"srv-new\") modal(srvForm());\n  else if (a === \"srv-edit\") modal(srvForm(byId(window.__srv, id)));\n  else if (a === \"srv-del\") { if (confirm(t(\"yes_del\"))) api(\"/servers/\" + id, \"DELETE\").then(function () { done(); }).catch(fail); }\n  else if (a === \"srv-check\") { el.disabled = true; api(\"/servers/\" + id + \"/check\", \"POST\").then(function () { done(); }).catch(fail); }\n  else if (a === \"srv-all\") { el.disabled = true; api(\"/servers/check-all\", \"POST\").then(function () { done(); }).catch(fail); }\n  else if (a === \"dev-prev\") { devState.off = Math.max(0, devState.off - 50); load(); }\n  else if (a === \"dev-next\") { devState.off += 50; load(); }\n  else if (a === \"ann-new\") modal(annForm());\n  else if (a === \"ann-edit\") modal(annForm(byId(window.__ann, id)));\n  else if (a === \"ann-del\") { if (confirm(t(\"yes_del\"))) api(\"/announcements/\" + id, \"DELETE\").then(function () { done(); }).catch(fail); }\n  else if (a === \"fb-save\") { var s = document.querySelector('[data-fb=\"' + id + '\"]'), n = document.querySelector('[data-fbn=\"' + id + '\"]'); api(\"/feedback/\" + id, \"PUT\", { status: s.value, note: n.value }).then(function () { toast(t(\"saved\")); }).catch(fail); }\n  else if (a === \"usr-new\") modal(usrForm());\n  else if (a === \"cfg-new\") modal(cfgForm());\n  else if (a === \"cfg-edit\") modal(cfgForm(byId(window.__cfg, id)));\n  else if (a === \"cfg-toggle\") { api(\"/configs/\" + id, \"PUT\", { enabled: el.dataset.v === \"1\" }).then(function () { done(); }).catch(fail); }\n  else if (a === \"cfg-del\") { if (confirm(t(\"yes_del\"))) api(\"/configs/\" + id, \"DELETE\").then(function () { done(); }).catch(fail); }\n  else if (a === \"sub-copy\") { var inp = $(\"#suburl\"); var v = inp && inp.value; if (v && navigator.clipboard) navigator.clipboard.writeText(v).then(function () { toast(t(\"copied\")); }).catch(function () { if (inp) inp.select(); }); else if (inp) inp.select(); }\n  else if (a === \"sub-rotate\") { if (confirm(t(\"rotate_hint\"))) api(\"/subscription/rotate\", \"POST\").then(function () { done(); }).catch(fail); }\n  else if (a === \"usr-toggle\") { api(\"/users/\" + id, \"PUT\", { disabled: el.dataset.v === \"1\" }).then(function () { done(); }).catch(fail); }\n  else if (a === \"usr-del\") { if (confirm(t(\"yes_del\"))) api(\"/users/\" + id, \"DELETE\").then(function () { done(); }).catch(fail); }\n});\n\ndocument.addEventListener(\"change\", function (ev) {\n  var el = ev.target;\n  if (el.dataset && el.dataset.sel === \"devver\") { devState.version = Number(el.value); devState.off = 0; load(); }\n  if (el.dataset && el.dataset.sel === \"days\") { state.days = Number(el.value); load(); }\n});\n\ndocument.addEventListener(\"input\", function (ev) {\n  if (ev.target && ev.target.id === \"gs\") {\n    var q = ev.target.value.trim().toLowerCase();\n    document.querySelectorAll(\"#view tbody tr\").forEach(function (tr) { tr.style.display = !q || tr.textContent.toLowerCase().indexOf(q) >= 0 ? \"\" : \"none\"; });\n  }\n});\n\ndocument.addEventListener(\"submit\", function (ev) {\n  var f = ev.target.closest(\"form[data-form]\");\n  if (!f) return;\n  ev.preventDefault();\n  var k = f.dataset.form, d = {}, fd0 = new FormData(f), id = f.dataset.id;\n  fd0.forEach(function (v, key) { d[key] = v; });\n  if (k === \"login\") {\n    api(\"/login\", \"POST\", d).then(function (r) { state.me = { user: r.user, role: r.role, src: \"\" }; state.csrf = r.csrf; state.setup = false; render(); }).catch(function (e) { toast(errMsg(e)); });\n  } else if (k === \"setup\") {\n    if (d.password !== d.password2) { toast(t(\"pw_mismatch\")); return; }\n    api(\"/setup\", \"POST\", { username: d.username, password: d.password }).then(function (r) { state.me = { user: r.user, role: r.role, src: \"db\" }; state.csrf = r.csrf; state.setup = false; render(); }).catch(function (e) { toast(errMsg(e)); });\n  } else if (k === \"account\") {\n    api(\"/account\", \"PUT\", d).then(function (r) { state.me.user = r.user; state.csrf = r.csrf; toast(t(\"saved\")); render(); }).catch(fail);\n  } else if (k === \"release\") {\n    d.is_latest = !!f.querySelector('[name=\"is_latest\"]').checked;\n    if (id) { delete d.version_code; api(\"/releases/\" + id, \"PUT\", d).then(function () { done(); }).catch(fail); }\n    else api(\"/releases\", \"POST\", d).then(function () { done(); }).catch(fail);\n  } else if (k === \"access\") {\n    d.maintenance_on = !!f.querySelector('[name=\"maintenance_on\"]').checked;\n    api(\"/settings\", \"PUT\", d).then(function () { toast(t(\"saved\")); }).catch(fail);\n  } else if (k === \"server\") {\n    d.enabled = !!f.querySelector('[name=\"enabled\"]').checked;\n    (id ? api(\"/servers/\" + id, \"PUT\", d) : api(\"/servers\", \"POST\", d)).then(function () { done(); }).catch(fail);\n  } else if (k === \"ann\") {\n    d.published = !!f.querySelector('[name=\"published\"]').checked;\n    d.starts_at = d.starts_at ? new Date(d.starts_at).getTime() : null;\n    d.ends_at = d.ends_at ? new Date(d.ends_at).getTime() : null;\n    (id ? api(\"/announcements/\" + id, \"PUT\", d) : api(\"/announcements\", \"POST\", d)).then(function () { done(); }).catch(fail);\n  } else if (k === \"settings\") {\n    api(\"/settings\", \"PUT\", d).then(function () { toast(t(\"saved\")); }).catch(fail);\n  } else if (k === \"config\") {\n    d.enabled = !!f.querySelector('[name=\"enabled\"]').checked;\n    d.expires_at = d.expires_at ? Date.parse(d.expires_at + \"T23:59:59Z\") : null;\n    if (!d.link) delete d.link;\n    (id ? api(\"/configs/\" + id, \"PUT\", d) : api(\"/configs\", \"POST\", d)).then(function () { done(); }).catch(fail);\n  } else if (k === \"user\") {\n    api(\"/users\", \"POST\", d).then(function () { done(); }).catch(fail);\n  } else if (k === \"report\") {\n    repState.type = d.type; repState.from = d.from; repState.to = d.to; runReport();\n  }\n});\n\napi(\"/me\").then(function (r) { state.me = { user: r.user, role: r.role, src: r.src }; state.csrf = r.csrf; state.alerts = r.alerts; render(); }).catch(function () {\n  fetch(\"/api/admin/state\", { credentials: \"same-origin\" }).then(function (r) { return r.json(); }).then(function (j) { state.setup = !!j.setup; }).catch(function () {}).then(function () { state.me = null; render(); });\n});\n})();\n";

const enc = new TextEncoder();
const dec = new TextDecoder();
const SESSION_TTL = 8 * 3600 * 1000;
const ROLE_RANK = { viewer: 1, admin: 2, owner: 3 };
const DAY = 86400000;

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL, role TEXT NOT NULL, pw_hash TEXT NOT NULL, pw_salt TEXT NOT NULL, iter INTEGER NOT NULL DEFAULT 15000, created_at INTEGER NOT NULL, disabled INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS secrets (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS login_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, ts INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS idx_login_ip ON login_attempts(ip, ts)",
  "CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT)",
  "CREATE TABLE IF NOT EXISTS releases (id INTEGER PRIMARY KEY AUTOINCREMENT, version_code INTEGER UNIQUE NOT NULL, version_name TEXT NOT NULL, release_date INTEGER NOT NULL, notes TEXT, apk_url TEXT, min_android INTEGER NOT NULL DEFAULT 24, status TEXT NOT NULL DEFAULT 'active', is_latest INTEGER NOT NULL DEFAULT 0, msg_fa TEXT, msg_en TEXT, created_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS configs (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, link TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, expires_at INTEGER, created_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS servers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, country TEXT, flag TEXT, location TEXT, address TEXT NOT NULL, port INTEGER NOT NULL DEFAULT 443, priority INTEGER NOT NULL DEFAULT 100, enabled INTEGER NOT NULL DEFAULT 1, health TEXT NOT NULL DEFAULT 'unknown', latency_ms INTEGER, last_check INTEGER, created_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS devices (install_id TEXT PRIMARY KEY, first_seen INTEGER NOT NULL, last_seen INTEGER NOT NULL, version_code INTEGER, version_name TEXT, sdk INTEGER, model TEXT)",
  "CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, install_id TEXT, version_code INTEGER, type TEXT NOT NULL, detail TEXT)",
  "CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts, type)",
  "CREATE TABLE IF NOT EXISTS announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title_fa TEXT, title_en TEXT, body_fa TEXT, body_en TEXT, starts_at INTEGER, ends_at INTEGER, published INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, install_id TEXT, version_code INTEGER, kind TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', note TEXT)"
];
let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch(SCHEMA.map((s) => env.DB.prepare(s)));
  // upgrade path: an older users table without "iter" (rows there used 25000 iterations)
  const cols = ((await env.DB.prepare("SELECT name FROM pragma_table_info('users')").all()).results || []).map((c) => c.name);
  if (!cols.includes("iter")) await env.DB.prepare("ALTER TABLE users ADD COLUMN iter INTEGER NOT NULL DEFAULT 25000").run();
  schemaReady = true;
}

const SETTING_KEYS = [
  "app_name", "brand_text", "website_url", "telegram_url", "support_contact", "logo_url",
  "maintenance_on", "maintenance_msg_fa", "maintenance_msg_en", "min_version_code",
  "default_update_msg_fa", "default_update_msg_en"
];
const DEFAULT_MSG_FA = "این نسخه از برنامه دیگر پشتیبانی نمی‌شود. لطفاً برنامه را به‌روزرسانی کنید.";
const DEFAULT_MSG_EN = "This version is no longer supported. Please update the app.";

// ---------- helpers ----------
function secHeaders() {
  return {
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    "x-frame-options": "DENY",
    "cross-origin-opener-policy": "same-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()"
  };
}
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...secHeaders(), ...extra }
  });
}
function plain(text, status = 200) {
  return new Response(text, { status, headers: { "content-type": "text/plain; charset=utf-8", ...secHeaders() } });
}
const b64u = {
  enc(buf) {
    const b = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(str) {
    let s = str.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
};
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function sessionKey(env) {
  let row = await env.DB.prepare("SELECT v FROM secrets WHERE k='session_key'").first();
  if (!row) {
    const k = b64u.enc(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.prepare("INSERT OR IGNORE INTO secrets (k, v) VALUES ('session_key', ?)").bind(k).run();
    row = await env.DB.prepare("SELECT v FROM secrets WHERE k='session_key'").first();
  }
  return row.v;
}
async function signToken(key, payload) {
  const body = b64u.enc(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(key), enc.encode(body));
  return body + "." + b64u.enc(sig);
}
async function readToken(key, tok) {
  try {
    const parts = tok.split(".");
    if (parts.length !== 2) return null;
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(key), b64u.dec(parts[1]), enc.encode(parts[0]));
    if (!ok) return null;
    const p = JSON.parse(dec.decode(b64u.dec(parts[0])));
    if (!p.exp || p.exp < Date.now()) return null;
    return p;
  } catch (e) {
    return null;
  }
}
async function safeEqual(a, b) {
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b)))
  ]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}
const PW_ITER = 15000; // kept moderate so login stays inside the free plan CPU limit; the count is stored per user
async function pbkdf2(pw, saltB64, iter) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: b64u.dec(saltB64), iterations: iter || PW_ITER }, key, 256);
  return b64u.enc(bits);
}
const buckets = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.reset < now) {
    b = { n: 0, reset: now + windowMs };
    buckets.set(key, b);
  }
  b.n++;
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  return b.n > max;
}
function clientIp(req) {
  return req.headers.get("cf-connecting-ip") || "0.0.0.0";
}
function str(v, max, req = false) {
  if (v === undefined || v === null) v = "";
  v = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
  if (req && !v) throw new Err(400, "required");
  if (v.length > max) throw new Err(400, "too_long");
  return v;
}
function num(v, min, max, def) {
  if (v === undefined || v === null || v === "") {
    if (def !== undefined) return def;
    throw new Err(400, "number_required");
  }
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new Err(400, "number_range");
  return n;
}
function httpsUrl(v, req = false) {
  v = str(v, 500, req);
  if (!v) return "";
  let u;
  try { u = new URL(v); } catch (e) { throw new Err(400, "bad_url"); }
  if (u.protocol !== "https:") throw new Err(400, "https_only");
  return u.toString();
}
class Err extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
async function body(req) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > 20000) throw new Err(413, "too_large");
  try { return await req.json(); } catch (e) { throw new Err(400, "bad_json"); }
}
async function audit(env, actor, action, detail) {
  await env.DB.prepare("INSERT INTO audit_log (ts, actor, action, detail) VALUES (?,?,?,?)")
    .bind(Date.now(), actor, action, detail ? String(detail).slice(0, 300) : null).run();
}
async function getSettings(env) {
  const rows = (await env.DB.prepare("SELECT k, v FROM settings").all()).results || [];
  const o = {};
  for (const r of rows) o[r.k] = r.v;
  return o;
}
function dayKeys(n, endMs) {
  const out = [];
  const end = new Date(endMs);
  end.setUTCHours(0, 0, 0, 0);
  for (let i = n - 1; i >= 0; i--) out.push(new Date(end.getTime() - i * DAY).toISOString().slice(0, 10));
  return out;
}
function fill(keys, rows, field) {
  const m = {};
  for (const r of rows) m[r.d] = r[field] || 0;
  return keys.map((k) => ({ d: k, n: m[k] || 0 }));
}
function csvCell(v) {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}
function toCsv(cols, rows) {
  const lines = [cols.map(csvCell).join(",")];
  for (const r of rows) lines.push(cols.map((c) => csvCell(r[c])).join(","));
  return "\uFEFF" + lines.join("\r\n");
}

// ---------- HTML page ----------
function page() {
  const nonce = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
  const html = '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow"><title>NEXORA Control Center</title>' +
    '<style nonce="' + nonce + '">' + CSS + '</style></head><body><div id="app"></div>' +
    '<script nonce="' + nonce + '">' + JS + '</script></body></html>';
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "content-security-policy": "default-src 'none'; script-src 'nonce-" + nonce + "'; style-src 'nonce-" + nonce +
        "'; style-src-attr 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
      ...secHeaders()
    }
  });
}

// ---------- public API (used by the Android app) ----------
async function publicApi(req, env, url) {
  const p = url.pathname;
  const ip = clientIp(req);
  if (limited("pub:" + ip, 120, 60000)) return json({ error: "rate_limited" }, 429);

  if (p === "/api/v1/app/check" && req.method === "GET") {
    const vc = num(url.searchParams.get("vc"), 1, 100000000);
    const vn = str(url.searchParams.get("vn"), 32);
    const sdk = num(url.searchParams.get("sdk"), 1, 100, 0);
    const id = url.searchParams.get("id") || "";
    const now = Date.now();
    if (/^[A-Za-z0-9-]{8,64}$/.test(id)) {
      await env.DB.prepare(
        "INSERT INTO devices (install_id, first_seen, last_seen, version_code, version_name, sdk) VALUES (?,?,?,?,?,?) " +
        "ON CONFLICT(install_id) DO UPDATE SET last_seen=excluded.last_seen, version_code=excluded.version_code, version_name=excluded.version_name, sdk=excluded.sdk " +
        "WHERE devices.last_seen < excluded.last_seen - 600000 OR devices.version_code IS NOT excluded.version_code"
      ).bind(id, now, now, vc, vn, sdk).run();
    }
    const st = await getSettings(env);
    const latest = await env.DB.prepare(
      "SELECT version_code, version_name, apk_url, notes, min_android FROM releases WHERE status='active' ORDER BY is_latest DESC, version_code DESC LIMIT 1"
    ).first();
    const cur = await env.DB.prepare("SELECT status, msg_fa, msg_en FROM releases WHERE version_code=?").bind(vc).first();
    const minVc = Number(st.min_version_code || 0);
    const blocked = (cur && cur.status === "disabled") || (minVc > 0 && vc < minVc);
    const canInstall = latest && latest.apk_url && (!latest.min_android || sdk === 0 || sdk >= latest.min_android);
    let status = "ok";
    let msgFa = "", msgEn = "";
    if (st.maintenance_on === "1") {
      status = "maintenance";
      msgFa = st.maintenance_msg_fa || "سرویس در حال نگهداری است. کمی بعد دوباره تلاش کنید.";
      msgEn = st.maintenance_msg_en || "The service is under maintenance. Please try again later.";
    } else if (blocked) {
      status = canInstall ? "update_required" : "disabled";
      msgFa = (cur && cur.msg_fa) || st.default_update_msg_fa || DEFAULT_MSG_FA;
      msgEn = (cur && cur.msg_en) || st.default_update_msg_en || DEFAULT_MSG_EN;
    } else if (latest && latest.version_code > vc && canInstall) {
      status = "update_available";
    }
    const anns = (await env.DB.prepare(
      "SELECT id, kind, title_fa, title_en, body_fa, body_en FROM announcements WHERE published=1 AND (starts_at IS NULL OR starts_at<=?) AND (ends_at IS NULL OR ends_at>=?) ORDER BY id DESC LIMIT 3"
    ).bind(now, now).all()).results || [];
    return json({
      status,
      message: { fa: msgFa, en: msgEn },
      latest: latest ? { versionCode: latest.version_code, versionName: latest.version_name, apkUrl: latest.apk_url || "", notes: latest.notes || "" } : null,
      announcements: anns.map((a) => ({ id: a.id, kind: a.kind, title: { fa: a.title_fa || "", en: a.title_en || "" }, body: { fa: a.body_fa || "", en: a.body_en || "" } })),
      links: { telegram: st.telegram_url || "", support: st.support_contact || "", website: st.website_url || "" },
      brand: { name: st.app_name || "", text: st.brand_text || "" },
      serverTime: now
    });
  }

  if (p === "/api/v1/telemetry" && req.method === "POST") {
    if (limited("tel:" + ip, 60, 3600000)) return json({ error: "rate_limited" }, 429);
    const b = await body(req);
    const id = str(b.id, 64);
    if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) throw new Err(400, "bad_id");
    const type = str(b.type, 20, true);
    if (!["open", "connect_ok", "connect_fail", "error"].includes(type)) throw new Err(400, "bad_type");
    const vc = num(b.vc, 1, 100000000, 0);
    const detail = str(b.detail, 100).replace(/[^\w .:\-]/g, "");
    await env.DB.prepare("INSERT INTO events (ts, install_id, version_code, type, detail) VALUES (?,?,?,?,?)")
      .bind(Date.now(), id, vc || null, type, detail || null).run();
    return json({ ok: true });
  }

  if (p === "/api/v1/feedback" && req.method === "POST") {
    if (limited("fb:" + ip, 5, 3600000)) return json({ error: "rate_limited" }, 429);
    const b = await body(req);
    const id = str(b.id, 64);
    const kind = ["bug", "feedback", "other"].includes(b.kind) ? b.kind : "feedback";
    const message = str(b.message, 1000, true);
    await env.DB.prepare("INSERT INTO feedback (ts, install_id, version_code, kind, message) VALUES (?,?,?,?,?)")
      .bind(Date.now(), /^[A-Za-z0-9-]{8,64}$/.test(id) ? id : null, num(b.vc, 1, 100000000, 0) || null, kind, message).run();
    return json({ ok: true });
  }
  return json({ error: "not_found" }, 404);
}

// ---------- admin auth ----------
async function getSession(req, env) {
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)nx_session=([^;]+)/);
  if (!m) return null;
  const p = await readToken(await sessionKey(env), m[1]);
  if (!p) return null;
  if (p.src === "db") {
    const u = await env.DB.prepare("SELECT role, disabled FROM users WHERE username=?").bind(p.u).first();
    if (!u || u.disabled) return null;
    p.r = u.role;
  }
  return p;
}
function need(sess, role) {
  if (!sess || ROLE_RANK[sess.r] < ROLE_RANK[role]) throw new Err(403, "forbidden");
}
function sessionCookie(token) {
  return "nx_session=" + token + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + (SESSION_TTL / 1000);
}
async function issueSession(env, sess) {
  const csrf = b64u.enc(crypto.getRandomValues(new Uint8Array(18)));
  const token = await signToken(await sessionKey(env), { ...sess, c: csrf, exp: Date.now() + SESSION_TTL });
  return { csrf, cookie: sessionCookie(token) };
}
async function ownerCount(env) {
  return (await env.DB.prepare("SELECT COUNT(*) AS c FROM users").first()).c || 0;
}
async function setupNeeded(env) {
  if (env.ADMIN_USER && env.ADMIN_PASSWORD) return false;
  return (await ownerCount(env)) === 0;
}
function checkUsername(u) {
  if (!/^[A-Za-z0-9_.-]{3,40}$/.test(u)) throw new Err(400, "bad_username");
}
function checkPassword(pw) {
  if (pw.length < 10) throw new Err(400, "password_short");
}
// First run only: creates the owner account. Closed forever once a user exists.
async function setup(req, env) {
  if (limited("setup:" + clientIp(req), 10, 60000)) throw new Err(429, "too_many_attempts");
  if (!(await setupNeeded(env))) throw new Err(409, "setup_closed");
  const b = await body(req);
  const username = str(b.username, 40, true);
  const password = str(b.password, 200, true);
  checkUsername(username);
  checkPassword(password);
  const salt = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await pbkdf2(password, salt, PW_ITER);
  // single statement: only inserts while the table is still empty (safe against two simultaneous setups)
  const r = await env.DB.prepare(
    "INSERT INTO users (username, role, pw_hash, pw_salt, iter, created_at) SELECT ?, 'owner', ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)"
  ).bind(username, hash, salt, PW_ITER, Date.now()).run();
  if (!r.meta || r.meta.changes !== 1) throw new Err(409, "setup_closed");
  await audit(env, username, "setup_owner_created", clientIp(req));
  const sess = { u: username, r: "owner", src: "db" };
  const { csrf, cookie } = await issueSession(env, sess);
  return json({ ok: true, user: username, role: "owner", csrf }, 200, { "set-cookie": cookie });
}
async function login(req, env) {
  const ip = clientIp(req);
  const since = Date.now() - 15 * 60000;
  const cnt = await env.DB.prepare("SELECT COUNT(*) AS c FROM login_attempts WHERE ip=? AND ts>?").bind(ip, since).first();
  if (cnt && cnt.c >= 8) throw new Err(429, "too_many_attempts");
  const b = await body(req);
  const username = str(b.username, 64, true);
  const password = str(b.password, 200, true);
  let sess = null;
  if (env.ADMIN_USER && env.ADMIN_PASSWORD && (await safeEqual(username, env.ADMIN_USER)) && (await safeEqual(password, env.ADMIN_PASSWORD))) {
    sess = { u: username, r: "owner", src: "boot" };
  } else {
    const u = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(username).first();
    if (u && !u.disabled && (await safeEqual(await pbkdf2(password, u.pw_salt, u.iter), u.pw_hash))) {
      sess = { u: u.username, r: u.role, src: "db" };
    } else if (!u) {
      await pbkdf2(password, b64u.enc(new Uint8Array(16)), PW_ITER); // keep timing similar
    }
  }
  if (!sess) {
    await env.DB.prepare("INSERT INTO login_attempts (ip, ts) VALUES (?,?)").bind(ip, Date.now()).run();
    await env.DB.prepare("DELETE FROM login_attempts WHERE ts<?").bind(Date.now() - DAY).run();
    await audit(env, username.slice(0, 40), "login_failed", ip);
    throw new Err(401, "invalid_credentials");
  }
  await env.DB.prepare("DELETE FROM login_attempts WHERE ip=?").bind(ip).run();
  const { csrf, cookie } = await issueSession(env, sess);
  await audit(env, sess.u, "login", null);
  return json({ ok: true, user: sess.u, role: sess.r, csrf }, 200, { "set-cookie": cookie });
}
async function alerts(env) {
  const fb = (await env.DB.prepare("SELECT COUNT(*) AS c FROM feedback WHERE status='new'").first()).c || 0;
  const er = (await env.DB.prepare("SELECT COUNT(*) AS c FROM events WHERE type IN ('connect_fail','error') AND ts>=?").bind(Date.now() - DAY).first()).c || 0;
  return { feedbackNew: fb, errors24h: er };
}
// Change own username and/or password (needs the current password).
async function accountApi(req, env, sess) {
  if (req.method !== "PUT") throw new Err(405, "method");
  if (sess.src !== "db") throw new Err(400, "boot_account");
  const b = await body(req);
  const cur = str(b.current_password, 200, true);
  const u = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(sess.u).first();
  if (!u || !(await safeEqual(await pbkdf2(cur, u.pw_salt, u.iter), u.pw_hash))) throw new Err(403, "wrong_password");
  let username = u.username, hash = u.pw_hash, salt = u.pw_salt, iter = u.iter;
  if (b.new_username && String(b.new_username).trim() !== u.username) {
    username = str(b.new_username, 40, true);
    checkUsername(username);
    if (env.ADMIN_USER && username === env.ADMIN_USER) throw new Err(409, "reserved");
    const taken = await env.DB.prepare("SELECT 1 AS x FROM users WHERE username=?").bind(username).first();
    if (taken) throw new Err(409, "user_exists");
  }
  if (b.new_password) {
    const np = str(b.new_password, 200, true);
    checkPassword(np);
    salt = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
    iter = PW_ITER;
    hash = await pbkdf2(np, salt, iter);
  }
  await env.DB.prepare("UPDATE users SET username=?, pw_hash=?, pw_salt=?, iter=? WHERE id=?").bind(username, hash, salt, iter, u.id).run();
  await audit(env, sess.u, "account_update", (username !== u.username ? "username " : "") + (b.new_password ? "password" : ""));
  const out = await issueSession(env, { u: username, r: u.role, src: "db" });
  return json({ ok: true, user: username, csrf: out.csrf }, 200, { "set-cookie": out.cookie });
}
// Invalidates every session (all devices), then signs the caller in again.
async function signoutAll(env, sess) {
  const k = b64u.enc(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO secrets (k, v) VALUES ('session_key', ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k).run();
  await audit(env, sess.u, "signout_all", null);
  const out = await issueSession(env, { u: sess.u, r: sess.r, src: sess.src });
  return json({ ok: true, csrf: out.csrf }, 200, { "set-cookie": out.cookie });
}

// ---------- admin API ----------
async function adminApi(req, env, url) {
  const p = url.pathname.replace("/api/admin", "");
  const method = req.method;
  if (p === "/state" && method === "GET") return json({ setup: await setupNeeded(env) });
  if (p === "/setup" && method === "POST") return setup(req, env);
  if (p === "/login" && method === "POST") return login(req, env);
  const sess = await getSession(req, env);
  if (!sess) return json({ error: "unauthorized" }, 401);
  if (p === "/me" && method === "GET") return json({ user: sess.u, role: sess.r, csrf: sess.c, src: sess.src, alerts: await alerts(env) });
  if (p === "/logout" && method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": "nx_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });
  }
  if (method !== "GET") {
    if (req.headers.get("x-csrf-token") !== sess.c) throw new Err(403, "csrf");
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) throw new Err(403, "origin");
  }
  const parts = p.split("/").filter(Boolean);
  const actor = sess.u;
  const id = parts[1] ? Number(parts[1]) : null;

  switch (parts[0]) {
    case "stats": return stats(env, url);
    case "account": return accountApi(req, env, sess);
    case "configs": return configsApi(req, env, sess, parts, id);
    case "subscription": return subApi(req, env, sess, parts, url);
    case "signout-all": need(sess, "viewer"); return signoutAll(env, sess);
    case "releases": return releases(req, env, sess, parts, id);
    case "settings": return settingsApi(req, env, sess);
    case "servers": return serversApi(req, env, sess, parts, id);
    case "devices": return devicesApi(env, url);
    case "reports": return reportsApi(env, sess, url, parts[1]);
    case "announcements": return announcementsApi(req, env, sess, parts, id);
    case "feedback": return feedbackApi(req, env, sess, id);
    case "users": return usersApi(req, env, sess, id);
    case "audit": need(sess, "admin"); return json({ rows: (await env.DB.prepare("SELECT ts, actor, action, detail FROM audit_log ORDER BY id DESC LIMIT 200").all()).results });
  }
  return json({ error: "not_found" }, 404);
}

async function stats(env, url) {
  const days = [7, 30, 90].includes(Number(url.searchParams.get("days"))) ? Number(url.searchParams.get("days")) : 30;
  const now = Date.now();
  const since = now - days * DAY;
  const keys = dayKeys(days, now);
  const q = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
  const one = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).first()) || {};

  const total = (await one("SELECT COUNT(*) AS c FROM devices")).c || 0;
  const todayStart = new Date(now); todayStart.setUTCHours(0, 0, 0, 0);
  const newToday = (await one("SELECT COUNT(*) AS c FROM devices WHERE first_seen>=?", todayStart.getTime())).c || 0;
  const new7 = (await one("SELECT COUNT(*) AS c FROM devices WHERE first_seen>=?", now - 7 * DAY)).c || 0;
  const new30 = (await one("SELECT COUNT(*) AS c FROM devices WHERE first_seen>=?", now - 30 * DAY)).c || 0;
  const act1 = (await one("SELECT COUNT(*) AS c FROM devices WHERE last_seen>=?", now - DAY)).c || 0;
  const act7 = (await one("SELECT COUNT(*) AS c FROM devices WHERE last_seen>=?", now - 7 * DAY)).c || 0;
  const act30 = (await one("SELECT COUNT(*) AS c FROM devices WHERE last_seen>=?", now - 30 * DAY)).c || 0;
  const growth = fill(keys, await q("SELECT date(first_seen/1000,'unixepoch') AS d, COUNT(*) AS n FROM devices WHERE first_seen>=? GROUP BY d", since), "n");
  const opens = fill(keys, await q("SELECT date(ts/1000,'unixepoch') AS d, COUNT(DISTINCT install_id) AS n FROM events WHERE type='open' AND ts>=? GROUP BY d", since), "n");
  const okD = fill(keys, await q("SELECT date(ts/1000,'unixepoch') AS d, COUNT(*) AS n FROM events WHERE type='connect_ok' AND ts>=? GROUP BY d", since), "n");
  const failD = fill(keys, await q("SELECT date(ts/1000,'unixepoch') AS d, COUNT(*) AS n FROM events WHERE type='connect_fail' AND ts>=? GROUP BY d", since), "n");
  const okN = okD.reduce((a, x) => a + x.n, 0), failN = failD.reduce((a, x) => a + x.n, 0);
  const versions = await q("SELECT d.version_code AS version_code, d.version_name AS version_name, COUNT(*) AS n, r.status AS rstatus, r.is_latest AS rlatest FROM devices d LEFT JOIN releases r ON r.version_code=d.version_code WHERE d.last_seen>=? GROUP BY d.version_code, d.version_name ORDER BY d.version_code DESC LIMIT 12", now - 30 * DAY);
  const errors = await q("SELECT ts, install_id, version_code, type, detail FROM events WHERE type IN ('connect_fail','error') ORDER BY id DESC LIMIT 10");
  const errTop = await q("SELECT COALESCE(detail,'-') AS detail, COUNT(*) AS n FROM events WHERE type IN ('connect_fail','error') AND ts>=? GROUP BY detail ORDER BY n DESC LIMIT 6", since);
  const srv = await q("SELECT health, COUNT(*) AS n FROM servers WHERE enabled=1 GROUP BY health");
  const act = await q("SELECT ts, actor, action, detail FROM audit_log ORDER BY id DESC LIMIT 8");
  const latest = await one("SELECT version_code, version_name FROM releases WHERE status='active' ORDER BY is_latest DESC, version_code DESC LIMIT 1");
  const tele = (await one("SELECT COUNT(*) AS c FROM events WHERE ts>=?", since)).c || 0;
  const newPrev7 = (await one("SELECT COUNT(*) AS c FROM devices WHERE first_seen>=? AND first_seen<?", now - 14 * DAY, now - 7 * DAY)).c || 0;
  const opens7 = (await one("SELECT COUNT(DISTINCT install_id) AS c FROM events WHERE type='open' AND ts>=?", now - 7 * DAY)).c || 0;
  const opensPrev7 = (await one("SELECT COUNT(DISTINCT install_id) AS c FROM events WHERE type='open' AND ts>=? AND ts<?", now - 14 * DAY, now - 7 * DAY)).c || 0;
  const pOk = (await one("SELECT COUNT(*) AS c FROM events WHERE type='connect_ok' AND ts>=? AND ts<?", since - days * DAY, since)).c || 0;
  const pFail = (await one("SELECT COUNT(*) AS c FROM events WHERE type='connect_fail' AND ts>=? AND ts<?", since - days * DAY, since)).c || 0;
  return json({
    days, keys,
    totals: { installs: total, newToday, new7, new30, active1: act1, active7: act7, active30: act30 },
    growth, opens,
    connections: { ok: okN, fail: failN, rate: okN + failN > 0 ? okN / (okN + failN) : null, okDaily: okD, failDaily: failD },
    versions, errors, errorTop: errTop, servers: srv, activity: act, latest: latest.version_code ? latest : null,
    telemetryEvents: tele,
    prev: { new7: newPrev7, opens7, opensPrev7, connRate: pOk + pFail > 0 ? pOk / (pOk + pFail) : null }
  });
}

async function releases(req, env, sess, parts, id) {
  if (req.method === "GET") {
    return json({ rows: (await env.DB.prepare("SELECT r.*, (SELECT COUNT(*) FROM devices d WHERE d.version_code=r.version_code AND d.last_seen>=?) AS devices FROM releases r ORDER BY version_code DESC").bind(Date.now() - 30 * DAY).all()).results });
  }
  need(sess, "admin");
  const b = await body(req);
  if (req.method === "POST") {
    const row = {
      vc: num(b.version_code, 1, 100000000), vn: str(b.version_name, 32, true), notes: str(b.notes, 4000),
      apk: httpsUrl(b.apk_url), min: num(b.min_android, 21, 40, 24), fa: str(b.msg_fa, 500), en: str(b.msg_en, 500)
    };
    const exists = await env.DB.prepare("SELECT 1 AS x FROM releases WHERE version_code=?").bind(row.vc).first();
    if (exists) throw new Err(409, "version_exists");
    const latest = b.is_latest ? 1 : 0;
    const stmts = [];
    if (latest) stmts.push(env.DB.prepare("UPDATE releases SET is_latest=0"));
    stmts.push(env.DB.prepare("INSERT INTO releases (version_code, version_name, release_date, notes, apk_url, min_android, status, is_latest, msg_fa, msg_en, created_at) VALUES (?,?,?,?,?,?,'active',?,?,?,?)")
      .bind(row.vc, row.vn, Date.now(), row.notes, row.apk, row.min, latest, row.fa, row.en, Date.now()));
    await env.DB.batch(stmts);
    await audit(env, sess.u, "release_publish", row.vn + " (" + row.vc + ")");
    return json({ ok: true });
  }
  if (req.method === "PUT" && id) {
    const cur = await env.DB.prepare("SELECT * FROM releases WHERE id=?").bind(id).first();
    if (!cur) throw new Err(404, "not_found");
    const next = {
      version_name: b.version_name !== undefined ? str(b.version_name, 32, true) : cur.version_name,
      notes: b.notes !== undefined ? str(b.notes, 4000) : cur.notes,
      apk_url: b.apk_url !== undefined ? httpsUrl(b.apk_url) : cur.apk_url,
      min_android: b.min_android !== undefined ? num(b.min_android, 21, 40) : cur.min_android,
      msg_fa: b.msg_fa !== undefined ? str(b.msg_fa, 500) : cur.msg_fa,
      msg_en: b.msg_en !== undefined ? str(b.msg_en, 500) : cur.msg_en,
      status: b.status !== undefined ? (["active", "disabled"].includes(b.status) ? b.status : (() => { throw new Err(400, "bad_status"); })()) : cur.status,
      is_latest: b.is_latest !== undefined ? (b.is_latest ? 1 : 0) : cur.is_latest
    };
    if (next.is_latest && next.status === "disabled") throw new Err(400, "latest_cannot_be_disabled");
    const stmts = [];
    if (next.is_latest && !cur.is_latest) stmts.push(env.DB.prepare("UPDATE releases SET is_latest=0"));
    stmts.push(env.DB.prepare("UPDATE releases SET version_name=?, notes=?, apk_url=?, min_android=?, msg_fa=?, msg_en=?, status=?, is_latest=? WHERE id=?")
      .bind(next.version_name, next.notes, next.apk_url, next.min_android, next.msg_fa, next.msg_en, next.status, next.is_latest, id));
    await env.DB.batch(stmts);
    await audit(env, sess.u, "release_update", cur.version_name + " (" + cur.version_code + ") " + JSON.stringify(Object.keys(b)));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}

async function settingsApi(req, env, sess) {
  if (req.method === "GET") return json({ settings: await getSettings(env) });
  need(sess, "admin");
  if (req.method !== "PUT") throw new Err(405, "method");
  const b = await body(req);
  const stmts = [];
  const changed = [];
  for (const k of SETTING_KEYS) {
    if (b[k] === undefined) continue;
    let v;
    if (k === "maintenance_on") v = b[k] ? "1" : "0";
    else if (k === "min_version_code") v = String(num(b[k], 0, 100000000, 0));
    else if (k.endsWith("_url")) v = httpsUrl(b[k]);
    else v = str(b[k], k.startsWith("maintenance_msg") || k.startsWith("default_update") ? 500 : 200);
    stmts.push(env.DB.prepare("INSERT INTO settings (k, v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k, v));
    changed.push(k);
  }
  if (stmts.length) await env.DB.batch(stmts);
  await audit(env, sess.u, "settings_update", changed.join(","));
  return json({ ok: true });
}

async function tcpCheck(host, port) {
  if (globalThis.__tcpCheck) return globalThis.__tcpCheck(host, port);
  const t0 = Date.now();
  try {
    const { connect } = await import("cloudflare:sockets");
    const sock = connect({ hostname: host, port });
    await Promise.race([sock.opened, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))]);
    const ms = Date.now() - t0;
    try { await sock.close(); } catch (e) {}
    return { ok: true, ms };
  } catch (e) {
    return { ok: false, ms: null };
  }
}
async function runCheck(env, s) {
  const r = await tcpCheck(s.address, s.port);
  const health = r.ok ? (r.ms > 800 ? "slow" : "up") : "down";
  await env.DB.prepare("UPDATE servers SET health=?, latency_ms=?, last_check=? WHERE id=?").bind(health, r.ms, Date.now(), s.id).run();
  return { health, ms: r.ms };
}
function serverInput(b) {
  const host = str(b.address, 253, true);
  if (!/^[A-Za-z0-9.\-]+$/.test(host)) throw new Err(400, "bad_address");
  return {
    name: str(b.name, 80, true), country: str(b.country, 60), flag: str(b.flag, 8), location: str(b.location, 80),
    address: host, port: num(b.port, 1, 65535, 443), priority: num(b.priority, 0, 100000, 100), enabled: b.enabled === false || b.enabled === 0 ? 0 : 1
  };
}
async function serversApi(req, env, sess, parts, id) {
  if (req.method === "GET") return json({ rows: (await env.DB.prepare("SELECT * FROM servers ORDER BY priority ASC, id ASC").all()).results });
  need(sess, "admin");
  if (parts[1] === "check-all" && req.method === "POST") {
    const rows = (await env.DB.prepare("SELECT * FROM servers WHERE enabled=1 LIMIT 50").all()).results;
    for (const s of rows) await runCheck(env, s);
    await audit(env, sess.u, "servers_check_all", String(rows.length));
    return json({ ok: true, checked: rows.length });
  }
  if (parts[2] === "check" && req.method === "POST" && id) {
    const s = await env.DB.prepare("SELECT * FROM servers WHERE id=?").bind(id).first();
    if (!s) throw new Err(404, "not_found");
    return json({ ok: true, ...(await runCheck(env, s)) });
  }
  if (req.method === "POST") {
    const v = serverInput(await body(req));
    await env.DB.prepare("INSERT INTO servers (name, country, flag, location, address, port, priority, enabled, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
      .bind(v.name, v.country, v.flag, v.location, v.address, v.port, v.priority, v.enabled, Date.now()).run();
    await audit(env, sess.u, "server_add", v.name);
    return json({ ok: true });
  }
  if (req.method === "PUT" && id) {
    const v = serverInput(await body(req));
    await env.DB.prepare("UPDATE servers SET name=?, country=?, flag=?, location=?, address=?, port=?, priority=?, enabled=? WHERE id=?")
      .bind(v.name, v.country, v.flag, v.location, v.address, v.port, v.priority, v.enabled, id).run();
    await audit(env, sess.u, "server_update", v.name);
    return json({ ok: true });
  }
  if (req.method === "DELETE" && id) {
    await env.DB.prepare("DELETE FROM servers WHERE id=?").bind(id).run();
    await audit(env, sess.u, "server_delete", String(id));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}

async function devicesApi(env, url) {
  const lim = Math.min(200, Math.max(1, Number(url.searchParams.get("limit")) || 50));
  const off = Math.max(0, Number(url.searchParams.get("offset")) || 0);
  const vc = Number(url.searchParams.get("version")) || 0;
  const where = vc ? "WHERE version_code=?" : "";
  const b = vc ? [vc] : [];
  const rows = (await env.DB.prepare("SELECT install_id, first_seen, last_seen, version_code, version_name, sdk, model FROM devices " + where + " ORDER BY last_seen DESC LIMIT ? OFFSET ?").bind(...b, lim, off).all()).results;
  const total = (await env.DB.prepare("SELECT COUNT(*) AS c FROM devices " + where).bind(...b).first()).c;
  const rel = (await env.DB.prepare("SELECT version_code, status FROM releases").all()).results;
  const latest = (await env.DB.prepare("SELECT version_code FROM releases WHERE status='active' ORDER BY is_latest DESC, version_code DESC LIMIT 1").first()) || {};
  const st = {};
  for (const r of rel) st[r.version_code] = r.status;
  for (const r of rows) {
    r.install_id = r.install_id.slice(0, 8) + "…";
    r.update_status = st[r.version_code] === "disabled" ? "blocked" : (latest.version_code && r.version_code < latest.version_code ? "outdated" : "current");
  }
  return json({ rows, total });
}

async function reportsApi(env, sess, url, type) {
  need(sess, "admin");
  const now = Date.now();
  let from = Date.parse(url.searchParams.get("from") || "") || now - 30 * DAY;
  let to = Date.parse(url.searchParams.get("to") || "") || now;
  to = to + DAY - 1;
  if (to - from > 366 * DAY) from = to - 366 * DAY;
  const q = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
  let cols, rows;
  if (type === "installs") {
    cols = ["date", "new_installs"];
    rows = (await q("SELECT date(first_seen/1000,'unixepoch') AS date, COUNT(*) AS new_installs FROM devices WHERE first_seen BETWEEN ? AND ? GROUP BY date ORDER BY date", from, to));
  } else if (type === "devices") {
    cols = ["install_id", "first_seen", "last_seen", "version_code", "version_name", "android_sdk"];
    rows = await q("SELECT install_id, datetime(first_seen/1000,'unixepoch') AS first_seen, datetime(last_seen/1000,'unixepoch') AS last_seen, version_code, version_name, sdk AS android_sdk FROM devices WHERE last_seen BETWEEN ? AND ? ORDER BY last_seen DESC LIMIT 5000", from, to);
  } else if (type === "versions") {
    cols = ["version_code", "version_name", "devices"];
    rows = await q("SELECT version_code, version_name, COUNT(*) AS devices FROM devices WHERE last_seen BETWEEN ? AND ? GROUP BY version_code, version_name ORDER BY version_code DESC", from, to);
  } else if (type === "connections") {
    cols = ["date", "connect_ok", "connect_fail"];
    rows = await q("SELECT date(ts/1000,'unixepoch') AS date, SUM(type='connect_ok') AS connect_ok, SUM(type='connect_fail') AS connect_fail FROM events WHERE type IN ('connect_ok','connect_fail') AND ts BETWEEN ? AND ? GROUP BY date ORDER BY date", from, to);
  } else if (type === "errors") {
    cols = ["time", "type", "version_code", "detail"];
    rows = await q("SELECT datetime(ts/1000,'unixepoch') AS time, type, version_code, detail FROM events WHERE type IN ('connect_fail','error') AND ts BETWEEN ? AND ? ORDER BY id DESC LIMIT 5000", from, to);
  } else if (type === "servers") {
    cols = ["name", "country", "location", "address", "port", "enabled", "health", "latency_ms", "last_check"];
    rows = await q("SELECT name, country, location, address, port, enabled, health, latency_ms, CASE WHEN last_check IS NULL THEN NULL ELSE datetime(last_check/1000,'unixepoch') END AS last_check FROM servers ORDER BY priority");
  } else {
    throw new Err(404, "unknown_report");
  }
  if (url.searchParams.get("format") === "csv") {
    await audit(env, sess.u, "report_csv", type);
    return new Response(toCsv(cols, rows), {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=nexora-" + type + ".csv", "cache-control": "no-store", ...secHeaders() }
    });
  }
  return json({ cols, rows });
}

async function announcementsApi(req, env, sess, parts, id) {
  if (req.method === "GET") return json({ rows: (await env.DB.prepare("SELECT * FROM announcements ORDER BY id DESC LIMIT 100").all()).results });
  need(sess, "admin");
  if (req.method === "DELETE" && id) {
    await env.DB.prepare("DELETE FROM announcements WHERE id=?").bind(id).run();
    await audit(env, sess.u, "announcement_delete", String(id));
    return json({ ok: true });
  }
  const b = await body(req);
  const v = {
    kind: ["general", "maintenance", "version"].includes(b.kind) ? b.kind : "general",
    tf: str(b.title_fa, 120), te: str(b.title_en, 120), bf: str(b.body_fa, 1000), be: str(b.body_en, 1000),
    s: b.starts_at ? num(b.starts_at, 1, 9e15) : null, e: b.ends_at ? num(b.ends_at, 1, 9e15) : null, pub: b.published ? 1 : 0
  };
  if (!v.tf && !v.te) throw new Err(400, "title_required");
  if (req.method === "POST") {
    await env.DB.prepare("INSERT INTO announcements (kind, title_fa, title_en, body_fa, body_en, starts_at, ends_at, published, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
      .bind(v.kind, v.tf, v.te, v.bf, v.be, v.s, v.e, v.pub, Date.now()).run();
    await audit(env, sess.u, "announcement_create", v.te || v.tf);
    return json({ ok: true });
  }
  if (req.method === "PUT" && id) {
    await env.DB.prepare("UPDATE announcements SET kind=?, title_fa=?, title_en=?, body_fa=?, body_en=?, starts_at=?, ends_at=?, published=? WHERE id=?")
      .bind(v.kind, v.tf, v.te, v.bf, v.be, v.s, v.e, v.pub, id).run();
    await audit(env, sess.u, "announcement_update", String(id));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}

async function feedbackApi(req, env, sess, id) {
  if (req.method === "GET") return json({ rows: (await env.DB.prepare("SELECT id, ts, substr(COALESCE(install_id,''),1,8) AS install, version_code, kind, message, status, note FROM feedback ORDER BY id DESC LIMIT 200").all()).results });
  need(sess, "admin");
  if (req.method === "PUT" && id) {
    const b = await body(req);
    const status = ["new", "in_progress", "resolved"].includes(b.status) ? b.status : "new";
    await env.DB.prepare("UPDATE feedback SET status=?, note=? WHERE id=?").bind(status, str(b.note, 1000), id).run();
    await audit(env, sess.u, "feedback_update", String(id));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}

async function usersApi(req, env, sess, id) {
  need(sess, "owner");
  if (req.method === "GET") return json({ rows: (await env.DB.prepare("SELECT id, username, role, created_at, disabled FROM users ORDER BY id").all()).results });
  const b = await body(req);
  if (req.method === "POST") {
    const username = str(b.username, 40, true);
    if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) throw new Err(400, "bad_username");
    if (env.ADMIN_USER && username === env.ADMIN_USER) throw new Err(409, "reserved");
    const role = ["admin", "viewer"].includes(b.role) ? b.role : "viewer";
    const pw = str(b.password, 200, true);
    if (pw.length < 10) throw new Err(400, "password_short");
    const salt = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
    try {
      await env.DB.prepare("INSERT INTO users (username, role, pw_hash, pw_salt, iter, created_at) VALUES (?,?,?,?,?,?)")
        .bind(username, role, await pbkdf2(pw, salt, PW_ITER), salt, PW_ITER, Date.now()).run();
    } catch (e) { throw new Err(409, "user_exists"); }
    await audit(env, sess.u, "user_create", username + " " + role);
    return json({ ok: true });
  }
  if (req.method === "PUT" && id) {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(id).first();
    if (!u) throw new Err(404, "not_found");
    if (u.role === "owner") throw new Err(400, "owner_protected");
    const role = b.role !== undefined ? (["admin", "viewer"].includes(b.role) ? b.role : u.role) : u.role;
    const disabled = b.disabled !== undefined ? (b.disabled ? 1 : 0) : u.disabled;
    let hash = u.pw_hash, salt = u.pw_salt;
    if (b.password) {
      const pw = str(b.password, 200);
      if (pw.length < 10) throw new Err(400, "password_short");
      salt = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
      hash = await pbkdf2(pw, salt, PW_ITER);
    }
    await env.DB.prepare("UPDATE users SET role=?, disabled=?, pw_hash=?, pw_salt=?, iter=? WHERE id=?").bind(role, disabled, hash, salt, b.password ? PW_ITER : u.iter, id).run();
    await audit(env, sess.u, "user_update", u.username);
    return json({ ok: true });
  }
  if (req.method === "DELETE" && id) {
    const t = await env.DB.prepare("SELECT role FROM users WHERE id=?").bind(id).first();
    if (t && t.role === "owner") throw new Err(400, "owner_protected");
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(id).run();
    await audit(env, sess.u, "user_delete", String(id));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}

// ---------- configurations + protected subscription link ----------
function toB64(str) {
  const bytes = enc.encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
async function subToken(env, rotate) {
  let row = rotate ? null : await env.DB.prepare("SELECT v FROM secrets WHERE k='sub_token'").first();
  if (!row) {
    const k = b64u.enc(crypto.getRandomValues(new Uint8Array(24)));
    await env.DB.prepare("INSERT INTO secrets (k, v) VALUES ('sub_token', ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k).run();
    return k;
  }
  return row.v;
}
// Public: the app imports this URL as a normal subscription link. The long random token is the access control.
async function subscription(req, env, url) {
  if (limited("sub:" + clientIp(req), 30, 60000)) return plain("rate_limited", 429);
  const token = decodeURIComponent(url.pathname.slice(5));
  const row = await env.DB.prepare("SELECT v FROM secrets WHERE k='sub_token'").first();
  if (!row || !(await safeEqual(token, row.v))) return plain("not found", 404);
  const rows = (await env.DB.prepare("SELECT link FROM configs WHERE enabled=1 AND (expires_at IS NULL OR expires_at>?) ORDER BY id").bind(Date.now()).all()).results || [];
  return new Response(toB64(rows.map((r) => r.link).join("\n")), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...secHeaders() }
  });
}
function cfgLink(v) {
  v = str(v, 4000, true);
  if (!/^(vless|vmess|trojan|ss|socks5?):\/\/\S+$/i.test(v)) throw new Err(400, "bad_config_link");
  return v;
}
function cfgPreview(link) {
  try {
    const scheme = link.split(":")[0].toLowerCase();
    if (scheme === "vmess") {
      const j = JSON.parse(atob(link.slice(8).split("#")[0].replace(/-/g, "+").replace(/_/g, "/")));
      return "vmess://" + j.add + ":" + j.port;
    }
    const u = new URL(link);
    return scheme + "://" + u.hostname + (u.port ? ":" + u.port : "");
  } catch (e) {
    return link.split(":")[0].toLowerCase() + "://…";
  }
}
// The full link is write-only: it is never sent back to the browser after it is saved.
async function configsApi(req, env, sess, parts, id) {
  need(sess, "admin");
  if (req.method === "GET") {
    const rows = (await env.DB.prepare("SELECT id, name, link, enabled, expires_at, created_at FROM configs ORDER BY id DESC").all()).results || [];
    return json({ rows: rows.map((r) => ({ id: r.id, name: r.name, enabled: r.enabled, expires_at: r.expires_at, created_at: r.created_at, preview: cfgPreview(r.link) })) });
  }
  if (req.method === "DELETE" && id) {
    await env.DB.prepare("DELETE FROM configs WHERE id=?").bind(id).run();
    await audit(env, sess.u, "config_delete", String(id));
    return json({ ok: true });
  }
  const b = await body(req);
  const exp = b.expires_at ? num(b.expires_at, 1, 9e15) : null;
  if (req.method === "POST") {
    const name = str(b.name, 80, true);
    await env.DB.prepare("INSERT INTO configs (name, link, enabled, expires_at, created_at) VALUES (?,?,?,?,?)")
      .bind(name, cfgLink(b.link), b.enabled === false ? 0 : 1, exp, Date.now()).run();
    await audit(env, sess.u, "config_add", name);
    return json({ ok: true });
  }
  if (req.method === "PUT" && id) {
    const cur = await env.DB.prepare("SELECT * FROM configs WHERE id=?").bind(id).first();
    if (!cur) throw new Err(404, "not_found");
    const name = b.name !== undefined ? str(b.name, 80, true) : cur.name;
    const link = b.link ? cfgLink(b.link) : cur.link;
    const enabled = b.enabled === undefined ? cur.enabled : (b.enabled ? 1 : 0);
    await env.DB.prepare("UPDATE configs SET name=?, link=?, enabled=?, expires_at=? WHERE id=?").bind(name, link, enabled, b.expires_at === undefined ? cur.expires_at : exp, id).run();
    await audit(env, sess.u, "config_update", name + (b.link ? " (link replaced)" : ""));
    return json({ ok: true });
  }
  throw new Err(405, "method");
}
async function subApi(req, env, sess, parts, url) {
  need(sess, "admin");
  if (req.method === "GET") return json({ url: url.origin + "/sub/" + (await subToken(env, false)) });
  if (req.method === "POST" && parts[1] === "rotate") {
    const t = await subToken(env, true);
    await audit(env, sess.u, "subscription_rotate", null);
    return json({ url: url.origin + "/sub/" + t });
  }
  throw new Err(405, "method");
}

// ---------- scheduled (optional cron trigger) ----------
async function cron(env) {
  await ensureSchema(env);
  const rows = (await env.DB.prepare("SELECT * FROM servers WHERE enabled=1 LIMIT 50").all()).results;
  for (const s of rows) await runCheck(env, s);
  await env.DB.prepare("DELETE FROM events WHERE ts<?").bind(Date.now() - 180 * DAY).run();
}

export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url);
      if (!env.DB) {
        return plain("NEXORA Control Center: setup is incomplete\n\n- DB (D1 binding): NOT FOUND\n\nNames this Worker can see: " +
          (Object.keys(env).join(", ") || "(none)") +
          "\n\nFix: Worker > Settings > Bindings > Add > D1 database. Variable name must be exactly DB. Then press Deploy.", 500);
      }
      await ensureSchema(env);
      const p = url.pathname;
      if (p === "/" || p === "/index.html") return page();
      if (p.startsWith("/api/v1/")) return await publicApi(req, env, url);
      if (p.startsWith("/sub/")) return await subscription(req, env, url);
      if (p.startsWith("/api/admin/")) return await adminApi(req, env, url);
      return json({ error: "not_found" }, 404);
    } catch (e) {
      if (e instanceof Err) return json({ error: e.code }, e.status);
      console.error("unhandled", e && e.message);
      return json({ error: "server_error" }, 500);
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cron(env));
  }
};
