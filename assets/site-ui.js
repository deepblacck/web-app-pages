'use strict';
const loader = document.querySelector('.site-loader');
if (loader) {
  const active = new Set();
  let showTimer, navigationTimeout;
  function setBusy(source, on) {
    if (on) active.add(source); else active.delete(source);
    if (!active.size) {
      clearTimeout(showTimer);
      showTimer = undefined;
      loader.hidden = true;
    } else if (loader.hidden && showTimer === undefined) {
      showTimer = setTimeout(() => {
        showTimer = undefined;
        if (active.size) loader.hidden = false;
      }, 150);
    }
  }
  if (document.readyState !== 'complete') {
    setBusy('page', true);
    window.addEventListener('load', () => setBusy('page', false), { once: true });
  }
  window.addEventListener('pageshow', () => { clearTimeout(navigationTimeout); setBusy('navigation', false); setBusy('page', false); });
  window.addEventListener('pagehide', () => { clearTimeout(navigationTimeout); for (const key of active) setBusy(key, false); });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const next = new URL(link.href);
    if (next.origin !== location.origin || (next.pathname === location.pathname && next.search === location.search)) return;
    setBusy('navigation', true);
    clearTimeout(navigationTimeout);
    navigationTimeout = setTimeout(() => setBusy('navigation', false), 8000);
  });
  document.addEventListener('site:account-wait', event => setBusy('account', event.detail));
}

const backdrop = document.querySelector('[data-pointer-bg]');
if (backdrop) {
  const light = backdrop.querySelector('.pointer-light');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let queued = 0, x, y, first = true;
  const reset = () => {
    if (queued) cancelAnimationFrame(queued);
    queued = 0;
    first = true;
    backdrop.classList.remove('is-following');
  };
  window.addEventListener('pointermove', event => {
    if (!motion.matches || (event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
    // Competing background frames are unnecessary while the pointer is on a control.
    if (event.target.closest?.('.social-bar, .uv-radio-group, .uv-card, .btn, .nav a')) {
      if (queued) cancelAnimationFrame(queued);
      queued = 0;
      return;
    }
    x = event.clientX;
    y = event.clientY;
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      light.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      if (first) { first = false; backdrop.classList.add('is-following'); }
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  motion.addEventListener('change', reset);
}

const platformBar = document.querySelector('.home-platforms .social-bar');
if (platformBar) {
  // Use the actual pointer so WebViews without hover media support still animate.
  for (const target of [platformBar, ...platformBar.querySelectorAll('.social-link')]) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') target.classList.add('is-pointer-over');
    });
    const reset = () => target.classList.remove('is-pointer-over');
    target.addEventListener('pointerleave', reset);
    target.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
  }
  let touched = false;
  platformBar.addEventListener('pointerdown', event => { touched = event.pointerType === 'touch'; });
  platformBar.addEventListener('click', event => {
    if ((event.pointerType === 'touch' || (touched && event.detail > 0)) && !platformBar.classList.contains('is-revealed')) {
      event.preventDefault();
      platformBar.classList.add('is-revealed');
    }
    touched = false;
  });
  document.addEventListener('pointerdown', event => {
    if (!platformBar.contains(event.target)) platformBar.classList.remove('is-revealed');
  });
}

// Site copy stays in the default language in the HTML. Capture it once so switching is reversible.
const localeRows = [
  ['浅色主题', 'Light theme', '淺色主題'],
  ['欢迎 · 本地网站原型', 'Welcome · Local Website', '歡迎 · 本機網站原型'],
  ['首页', 'Home', '首頁'], ['公告', 'Notices', '公告'], ['方案', 'Setup', '方案'], ['登录', 'Log in', '登入'],
  ['网站语言', 'Site language', '網站語言'], ['第三方平台', 'Platforms', '第三方平台'],
  ['第三方平台链接', 'External platform links', '第三方平台連結'],
  ['抖音', 'Douyin', '抖音'], ['快手', 'Kuaishou', '快手'], ['小红书', 'Xiaohongshu', '小紅書'], ['B站', 'Bilibili', 'B 站'],
  ['本地电脑部署 · 网页原型', 'Local deployment · Web prototype', '本機部署 · 網頁原型'],
  ['欢迎使用你的', 'Welcome to your', '歡迎使用你的'], ['本地网站', 'local website', '本機網站'],
  ['从这里进入你的本地网站。现在可以注册和登录，其他功能后续按需加入。', 'Get started with your local website. Create an account or log in. More features can be added later.', '從這裡進入你的本機網站。現在可以註冊和登入，其他功能日後可按需加入。'],
  ['进入系统', 'Get started', '進入系統'], ['网站公告', 'Site notices', '網站公告'],
  ['功能方向待定', 'Features to come', '功能方向待定'],
  ['先保留通用主界面，后续再扩展网站功能。', 'This is the starting page. More features can be added later.', '先保留通用首頁，日後再擴充網站功能。'],
  ['目前已上线账号功能。工具、内容或工作台等业务模块还未确定。', 'Accounts are available. Tools, content and workspace features are still undecided.', '目前已開放帳號功能。工具、內容或工作台等功能尚未確定。'],
  ['账号入口', 'Your account', '帳號入口'],
  ['可用邮箱注册或登录。忘记密码时，可凭恢复码重设。', 'Sign up or log in with email. Use your recovery code to reset your password.', '可用電子郵件註冊或登入。忘記密碼時，可憑復原碼重設。'],
  ['本地服务器承载', 'Local hosting', '本機伺服器'],
  ['网站在本机运行，暂未开放局域网和外网访问。', 'The site runs on this computer and is not accessible on your network or the internet.', '網站在本機執行，暫未開放區域網路及網際網路存取。'],
  ['启动窗口需保持开启；关闭后会停止服务，已注册的账号会留在本机。', 'Keep the launch window open to run the site. Closing it stops the server, but your account stays saved.', '請保持啟動視窗開啟；關閉後會停止服務，已註冊的帳號仍會留在本機。'],
  ['账号功能已可用，其他业务模块待定。', 'Accounts are available. Other features are still undecided.', '帳號功能已開放，其他功能待定。'],
  ['正在加载', 'Loading', '載入中'], ['返回首页', 'Back to home', '返回首頁'],
  ['欢迎回来', 'Welcome back', '歡迎回來'], ['登录后进入你的本地网站系统', 'Log in to your local website.', '登入後即可進入你的本機網站'],
  ['邮箱', 'Email', '電子郵件'], ['请输入邮箱', 'Enter your email address', '請輸入電子郵件'], ['密码', 'Password', '密碼'],
  ['请输入密码', 'Enter your password', '請輸入密碼'], ['记住我', 'Remember me', '記住我'], ['忘记密码？', 'Forgot password?', '忘記密碼？'],
  ['还没有账号？', 'No account yet?', '還沒有帳號？'], ['立即注册', 'Sign up', '立即註冊'],
  ['注册', 'Sign up', '註冊'], ['创建账号', 'Create an account', '建立帳號'],
  ['使用邮箱注册本机账号，不会发送验证邮件。', 'Sign up for a local account with your email. No verification email is sent.', '使用電子郵件註冊本機帳號，不會寄送驗證信。'],
  ['至少 8 个字符', 'At least 8 characters', '至少 8 個字元'], ['已有账号？', 'Already have an account?', '已有帳號？'],
  ['请保存这组恢复码，它只显示这一次。', 'Save this recovery code. It is shown only once.', '請保存這組復原碼，它只會顯示一次。'],
  ['已保存，前往登录 →', 'Saved it. Go to login →', '已保存，前往登入 →'], ['返回登录', 'Back to login', '返回登入'],
  ['重设密码', 'Reset password', '重設密碼'], ['新密码', 'New password', '新密碼'], ['恢复码', 'Recovery code', '復原碼'],
  ['输入注册邮箱和之前保存的恢复码。本站暂不发送重设邮件。', 'Enter your account email and saved recovery code. This site does not send password reset emails.', '輸入註冊時的電子郵件及先前保存的復原碼。本站暫不寄送密碼重設信。'],
  ['账号中心', 'Account', '帳號中心'], ['你已登录本地网站。', 'You are logged in to the local website.', '你已登入本機網站。'],
  ['当前账号：', 'Signed in as: ', '目前帳號：'], ['其他网站功能待定。', 'Other site features are still undecided.', '其他網站功能待定。'], ['退出登录', 'Log out', '登出'],
  ['请求来源不正确。', 'Invalid request origin.', '請求來源不正確。'], ['尝试次数过多，请稍后再试。', 'Too many attempts. Please try again later.', '嘗試次數過多，請稍後再試。'],
  ['提交格式无效。', 'Invalid submission format.', '提交格式無效。'], ['请输入有效的邮箱地址。', 'Enter a valid email address.', '請輸入有效的電子郵件地址。'],
  ['请输入密码。', 'Enter your password.', '請輸入密碼。'], ['密码须为 8 至 128 个字符。', 'Use a password between 8 and 128 characters.', '密碼須為 8 至 128 個字元。'],
  ['邮箱或密码不正确。', 'Incorrect email or password.', '電子郵件或密碼不正確。'], ['邮箱或恢复码不正确。', 'Incorrect email or recovery code.', '電子郵件或復原碼不正確。'],
  ['该邮箱已注册，请直接登录。', 'This email is already registered. Please log in.', '此電子郵件已註冊，請直接登入。'],
  ['注册成功。', 'Account created.', '註冊成功。'],
  ['密码已重设，旧恢复码和该账号的旧登录会话已失效。', 'Password reset. The old recovery code and previous sessions are no longer valid.', '密碼已重設，舊復原碼及先前的登入工作階段均已失效。'],
  ['服务暂时无法处理，请稍后再试。', 'The server could not process the request. Please try again later.', '服務暫時無法處理，請稍後再試。'],
  ['无法连接本地服务，请确认启动窗口仍在运行。', 'Could not reach the local server. Check that the launch window is still running.', '無法連線至本機服務，請確認啟動視窗仍在執行。'],
  ['GitHub Pages 静态页面预览；账号注册、登录和数据库接口需要后端服务。', 'GitHub Pages static preview; signup, login and database features need a backend service.', 'GitHub Pages 靜態預覽；註冊、登入與資料庫功能需要後端服務。'],
  ['当前 Pages 版本只展示界面，不能保存账号或校验密码。', 'This Pages version only shows the UI; it cannot save accounts or verify passwords.', '目前 Pages 版本只展示介面，無法儲存帳號或驗證密碼。'],
  ['GitHub Pages 不运行后端和数据库；登录功能需部署到支持 Node/数据库的服务器。', 'GitHub Pages does not run a backend or database; login needs a server with Node/database support.', 'GitHub Pages 不執行後端與資料庫；登入功能需部署到支援 Node/資料庫的伺服器。'],
  ['这是 GitHub Pages 静态预览页。真实登录状态、账号数据和验证码需要后端服务与数据库支持。', 'This is a GitHub Pages static preview. Real login state, account data and verification codes need a backend service and database.', '這是 GitHub Pages 靜態預覽頁。真實登入狀態、帳號資料與驗證碼需要後端服務與資料庫支援。']
];
const localeCopy = new Map(localeRows.map(([zh, en, tw]) => [zh, { en, 'zh-TW': tw }]));
const langSelect = document.querySelector('.uv-radio-group');
let currentLanguage = 'zh-CN';
try {
  const saved = localStorage.getItem('site-language');
  if (saved === 'en' || saved === 'zh-TW' || saved === 'zh-CN') currentLanguage = saved;
} catch {}
function siteText(source) { return localeCopy.get(source)?.[currentLanguage] ?? source; }
const localize = [];
const textNodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (textNodes.nextNode()) {
  const node = textNodes.currentNode;
  if (node.parentElement.closest('.uv-radio-group, script, style')) continue;
  const original = node.nodeValue;
  const key = original.trim();
  if (localeCopy.has(key)) localize.push(() => { node.nodeValue = original.replace(key, () => siteText(key)); });
}
for (const el of document.querySelectorAll('[aria-label], [placeholder], img[alt]')) {
  for (const attr of ['aria-label', 'placeholder', 'alt']) {
    const original = el.getAttribute(attr);
    if (localeCopy.has(original)) localize.push(() => el.setAttribute(attr, siteText(original)));
  }
}
const titleParts = document.title.split(' · Web App');
function applySiteLanguage() {
  document.documentElement.lang = currentLanguage;
  document.title = [siteText(titleParts[0]), ...titleParts.slice(1)].join(' · Web App');
  for (const update of localize) update();
  if (langSelect) langSelect.querySelector(`input[value="${currentLanguage}"]`).checked = true;
}
applySiteLanguage();
langSelect?.addEventListener('change', event => {
  if (!event.target.matches('input[name="site-language"]:checked')) return;
  const selected = event.target.value;
  if (!['en', 'zh-CN', 'zh-TW'].includes(selected)) return;
  currentLanguage = selected;
  try { localStorage.setItem('site-language', currentLanguage); } catch {}
  applySiteLanguage();
});
// 防止 change 后浏览器回显到未选中项；点击同一选项时也保持选中状态。
langSelect?.addEventListener('click', event => {
  const radio = event.target.closest('input[name="site-language"]');
  if (!radio) return;
  currentLanguage = radio.value;
  try { localStorage.setItem('site-language', currentLanguage); } catch {}
  applySiteLanguage();
});
// 跨页面保持语言选择：其他页面写入后，本页在重新聚焦/返回时同步单选状态。
window.addEventListener('focus', () => {
  try {
    const saved = localStorage.getItem('site-language');
    if (saved && ['en', 'zh-CN', 'zh-TW'].includes(saved)) {
      if (saved !== currentLanguage) { currentLanguage = saved; applySiteLanguage(); }
      else if (langSelect) langSelect.querySelector(`input[value="${currentLanguage}"]`).checked = true;
    }
  } catch {}
});
window.addEventListener('storage', event => {
  if (event.key !== 'site-language') return;
  const saved = event.newValue;
  if (!saved || !['en', 'zh-CN', 'zh-TW'].includes(saved)) return;
  currentLanguage = saved;
  applySiteLanguage();
});
