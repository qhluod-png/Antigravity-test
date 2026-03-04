/**
 * login.js — 登录页面逻辑
 */

(function () {
    // 已登录用户直接跳转游戏页
    const user = Storage.getCurrentUser();
    if (user) {
        window.location.href = 'game.html';
        return;
    }

    // 表单提交处理
    const form = document.getElementById('loginForm');
    const input = document.getElementById('usernameInput');

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = input.value.trim();
        if (!name) {
            input.focus();
            return;
        }

        // 保存用户信息并跳转
        Storage.setCurrentUser(name);
        window.location.href = 'game.html';
    });

    // 游客模式处理
    const guestBtn = document.getElementById('guestBtn');
    guestBtn.addEventListener('click', function () {
        // 生成随机游客昵称：游客_XXXX
        const randomId = Math.floor(1000 + Math.random() * 9000);
        const guestName = `游客_${randomId}`;
        Storage.setCurrentUser(guestName);
        window.location.href = 'game.html';
    });
})();
