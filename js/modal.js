(function(){
  "use strict";

  const overlay = document.getElementById('modalOverlay');
  const authModal = document.getElementById('authModal');
  const supportModal = document.getElementById('supportModal');
  const toastEl = document.getElementById('modalToast');

  const $ = id => document.getElementById(id);
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  function setMsg(id, text, type) {
    const el = $(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'msg' + (type ? ' ' + type : '');
  }

  function markField(el, invalid) {
    if (el) el.classList.toggle('invalid', invalid);
  }

  let toastTimer;
  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
  }

  window.closeModal = function() {
    overlay.classList.remove('active');
    if (authModal) authModal.style.display = 'none';
    if (supportModal) supportModal.style.display = 'none';
    ['login-msg','reg-msg','sup-msg'].forEach(id => { const el = $(id); if(el) el.textContent = ''; });
  };

  function openModal(type, activateTab = 'login') {
    overlay.classList.add('active');
    if (type === 'auth') {
      if (authModal) authModal.style.display = 'block';
      if (supportModal) supportModal.style.display = 'none';
      if (typeof window.switchTab === 'function') {
        activateTab === 'reg' ? window.switchTab('reg') : window.switchTab('login');
      }
    } else if (type === 'support') {
      if (supportModal) supportModal.style.display = 'block';
      if (authModal) authModal.style.display = 'none';
    }
  }

  // Привязка кнопок с data-modal
  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const action = btn.getAttribute('data-modal');
      if (action === 'login') openModal('auth', 'login');
      else if (action === 'register') openModal('auth', 'reg');
      else if (action === 'support') openModal('support');
    });
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  window.switchTab = function(tab) {
    const isLogin = tab === 'login';
    const tabLogin = $('tab-login');
    const tabReg = $('tab-reg');
    const formLogin = $('form-login');
    const formReg = $('form-reg');
    if (!tabLogin || !tabReg) return;
    tabLogin.classList.toggle('active', isLogin);
    tabReg.classList.toggle('active', !isLogin);
    formLogin.classList.toggle('hidden', !isLogin);
    formReg.classList.toggle('hidden', isLogin);
    setMsg('login-msg', '', '');
    setMsg('reg-msg', '', '');
    ['login-email','login-pass','reg-name','reg-email','reg-pass'].forEach(id => {
      const el = $(id);
      if (el) markField(el, false);
    });
  };

  function getUsers() { return JSON.parse(localStorage.getItem('lk_users') || '[]'); }
  function saveUsers(u) { localStorage.setItem('lk_users', JSON.stringify(u)); }

  // ========== ОБНОВЛЁННАЯ ФУНКЦИЯ ВХОДА С ДЕМО-АККАУНТАМИ ==========
  window.doLogin = function() {
    const emailEl = $('login-email');
    const passEl = $('login-pass');
    if (!emailEl || !passEl) return;
    const email = emailEl.value.trim();
    const pass = passEl.value;

    markField(emailEl, !isEmail(email));
    markField(passEl, pass.length < 1);

    if (!isEmail(email) || pass.length < 1) {
      setMsg('login-msg', 'Заполните все поля корректно', 'err');
      return;
    }

    // Демо-аккаунты для перехода в кабинеты (пароль любой, лишь бы не пустой)
    const demoAccounts = {
      'student@demo.ru': 'profile-student.html',
      'teacher@demo.ru': 'profile-teacher.html',
      'methodist@demo.ru': 'profile-methodist.html'
    };

    if (demoAccounts.hasOwnProperty(email)) {
      setMsg('login-msg', 'Вход выполнен! Перенаправление...', 'ok');
      setTimeout(() => {
        window.location.href = demoAccounts[email];
      }, 800);
      return;
    }

    // Стандартная проверка (admin или зарегистрированные пользователи)
    if (email === 'admin@demo.ru' && pass === '1234') {
      setMsg('login-msg', 'Добро пожаловать, Admin!', 'ok');
      setTimeout(() => { closeModal(); showToast('Вход выполнен (admin)'); }, 1000);
      return;
    }

    const found = getUsers().find(u => u.email === email && u.pass === pass);
    if (found) {
      setMsg('login-msg', `Добро пожаловать, ${found.name}!`, 'ok');
      setTimeout(() => { closeModal(); showToast(`С возвращением, ${found.name}`); }, 1000);
    } else {
      setMsg('login-msg', 'Неверный email или пароль', 'err');
    }
  };

  window.doRegister = function() {
    const nameEl = $('reg-name');
    const emailEl = $('reg-email');
    const passEl = $('reg-pass');
    if (!nameEl || !emailEl || !passEl) return;
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const pass = passEl.value;
    markField(nameEl, name.length < 2);
    markField(emailEl, !isEmail(email));
    markField(passEl, pass.length < 6);
    if (name.length < 2) { setMsg('reg-msg', 'Введите корректное имя', 'err'); return; }
    if (!isEmail(email)) { setMsg('reg-msg', 'Некорректный email', 'err'); return; }
    if (pass.length < 6) { setMsg('reg-msg', 'Пароль — минимум 6 символов', 'err'); return; }
    const users = getUsers();
    if (users.find(u => u.email === email)) {
      setMsg('reg-msg', 'Этот email уже зарегистрирован', 'err'); return;
    }
    users.push({ name, email, pass });
    saveUsers(users);
    setMsg('reg-msg', 'Регистрация прошла успешно!', 'ok');
    setTimeout(() => {
      nameEl.value = ''; emailEl.value = ''; passEl.value = '';
      [nameEl, emailEl, passEl].forEach(el => markField(el, false));
      switchTab('login');
      showToast('Теперь войдите в свой аккаунт');
    }, 1500);
  };

  window.doSupport = function() {
    const nameEl = $('sup-name');
    const emailEl = $('sup-email');
    const textEl = $('sup-text');
    if (!nameEl || !emailEl || !textEl) return;
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const text = textEl.value.trim();
    markField(nameEl, name.length < 2);
    markField(emailEl, !isEmail(email));
    markField(textEl, text.length < 5);
    if (name.length < 2) { setMsg('sup-msg', 'Введите ваше имя', 'err'); return; }
    if (!isEmail(email)) { setMsg('sup-msg', 'Некорректный email', 'err'); return; }
    if (text.length < 5) { setMsg('sup-msg', 'Напишите сообщение', 'err'); return; }
    setMsg('sup-msg', 'Сообщение отправлено! Спасибо.', 'ok');
    nameEl.value = ''; emailEl.value = ''; textEl.value = '';
    [nameEl, emailEl, textEl].forEach(el => markField(el, false));
    showToast('Мы ответим вам на ' + email);
    setTimeout(closeModal, 1500);
  };

  document.querySelectorAll('.modal-card input, .modal-card select, .modal-card textarea').forEach(el => {
    el.addEventListener('input', () => markField(el, false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
  });

})();