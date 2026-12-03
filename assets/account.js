'use strict';
const form = document.querySelector('form[data-mode]');
if (form) form.addEventListener('submit', event => {
  event.preventDefault();
  const status = form.querySelector('#form-status');
  if (status) status.textContent = 'GitHub Pages 为静态预览，账号注册、登录和数据校验需要部署到后端服务器。';
});
