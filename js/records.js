/**
 * records.js — 排行榜页面逻辑
 * 管理全部排行和个人记录展示
 */

(function () {
    // 获取当前用户
    const user = Storage.getCurrentUser();

    // 显示登录时间
    const loginTimeInfo = document.getElementById('loginTimeInfo');
    if (user) {
        const loginDate = new Date(user.loginTime);
        loginTimeInfo.textContent = `${user.name}，登录时间：${formatTime(loginDate)}`;
    }

    // 退出登录按钮
    const backLoginBtn = document.getElementById('backLoginBtn');
    backLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Storage.logout();
        window.location.href = 'login.html';
    });

    // ===== 标签页切换 =====
    const tabs = document.querySelectorAll('.tab');
    const allRecordsDiv = document.getElementById('allRecords');
    const myRecordsDiv = document.getElementById('myRecords');
    const emptyState = document.getElementById('emptyState');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const tabName = tab.dataset.tab;
            if (tabName === 'all') {
                allRecordsDiv.style.display = '';
                myRecordsDiv.style.display = 'none';
                renderAll();
            } else {
                allRecordsDiv.style.display = 'none';
                myRecordsDiv.style.display = '';
                renderMine();
            }
        });
    });

    // ===== 渲染全部排行 =====
    function renderAll() {
        const allBody = document.getElementById('allBody');
        const leaderboard = Storage.getLeaderboard();

        if (leaderboard.length === 0) {
            allRecordsDiv.style.display = 'none';
            emptyState.style.display = '';
            return;
        }

        emptyState.style.display = 'none';
        allRecordsDiv.style.display = '';

        allBody.innerHTML = leaderboard.map((record, index) => {
            const rank = index + 1;
            const rankClass = rank <= 3 ? `rank-${rank}` : '';
            const rankIcon = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
            const isMe = user && record.name === user.name;
            const rowClass = isMe ? 'highlight' : '';

            return `
        <tr class="${rowClass}">
          <td class="${rankClass}">${rankIcon}</td>
          <td>${escapeHtml(record.name)}</td>
          <td>${record.score}</td>
          <td>${formatTime(new Date(record.time))}</td>
        </tr>
      `;
        }).join('');
    }

    // ===== 渲染我的记录 =====
    function renderMine() {
        const myBody = document.getElementById('myBody');

        if (!user) {
            myRecordsDiv.style.display = 'none';
            emptyState.style.display = '';
            return;
        }

        const myRecords = Storage.getUserRecords(user.name);

        if (myRecords.length === 0) {
            myRecordsDiv.style.display = 'none';
            emptyState.style.display = '';
            return;
        }

        emptyState.style.display = 'none';
        myRecordsDiv.style.display = '';

        myBody.innerHTML = myRecords.map((record, index) => {
            return `
        <tr>
          <td>${index + 1}</td>
          <td>${record.score}</td>
          <td>${formatTime(new Date(record.time))}</td>
        </tr>
      `;
        }).join('');
    }

    // ===== 工具函数 =====

    /**
     * 格式化时间为可读字符串
     */
    function formatTime(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        const h = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return `${y}-${m}-${d} ${h}:${min}`;
    }

    /**
     * HTML 转义，防止 XSS
     */
    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // 初始渲染
    renderAll();
})();
