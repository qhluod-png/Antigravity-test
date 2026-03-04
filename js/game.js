/**
 * game.js — 游戏页面控制逻辑
 * 管理游戏流程：开始、暂停、结束、分数记录
 */

(function () {
    // 未登录则跳回登录页
    const user = Storage.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // 显示用户信息
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    userAvatar.textContent = user.name.charAt(0).toUpperCase();
    userName.textContent = user.name;

    // 获取 DOM 元素
    const canvas = document.getElementById('gameCanvas');
    const scoreValue = document.getElementById('scoreValue');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const modal = document.getElementById('gameOverModal');
    const finalScoreEl = document.getElementById('finalScore');
    const modalRestartBtn = document.getElementById('modalRestartBtn');

    // 创建游戏引擎实例
    const game = new SnakeGame(
        canvas,
        // 分数变化回调
        (score) => {
            scoreValue.textContent = score;
        },
        // 游戏结束回调
        (finalScore) => {
            // 保存分数记录
            Storage.saveScore(user.name, finalScore);

            // 显示结束模态框
            finalScoreEl.textContent = finalScore;
            modal.classList.add('active');

            // 更新按钮状态
            startBtn.style.display = 'inline-flex';
            pauseBtn.style.display = 'none';
            restartBtn.style.display = 'none';
        }
    );

    // 初始绘制
    game.reset();

    // ===== 按钮事件 =====

    // 开始游戏
    startBtn.addEventListener('click', () => {
        game.start();
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-flex';
        pauseBtn.textContent = '⏸ 暂停';
        restartBtn.style.display = 'inline-flex';
    });

    // 暂停 / 继续
    pauseBtn.addEventListener('click', () => {
        if (game.isPaused) {
            game.resume();
            pauseBtn.textContent = '⏸ 暂停';
        } else {
            game.pause();
            pauseBtn.textContent = '▶ 继续';
        }
    });

    // 重新开始
    restartBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        game.start();
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-flex';
        pauseBtn.textContent = '⏸ 暂停';
        restartBtn.style.display = 'inline-flex';
    });

    // 模态框中重新开始
    modalRestartBtn.addEventListener('click', () => {
        modal.classList.remove('active');
        game.start();
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-flex';
        pauseBtn.textContent = '⏸ 暂停';
        restartBtn.style.display = 'inline-flex';
    });

    // 退出登录
    logoutBtn.addEventListener('click', () => {
        game.destroy();
        Storage.logout();
        window.location.href = 'login.html';
    });

    // ===== 移动端虚拟方向键 =====
    document.querySelectorAll('.d-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const dir = btn.dataset.dir;
            if (!dir || !game.isRunning || game.isPaused) return;

            // 模拟键盘事件
            const keyMap = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
            document.dispatchEvent(new KeyboardEvent('keydown', { key: keyMap[dir] }));
        });
    });
})();
