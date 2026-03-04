/**
 * snake.js — 贪吃蛇核心游戏引擎
 * 负责 Canvas 渲染与游戏逻辑
 */

class SnakeGame {
    /**
     * @param {HTMLCanvasElement} canvas - 游戏画布
     * @param {Function} onScoreChange - 分数变化回调 (score) => void
     * @param {Function} onGameOver - 游戏结束回调 (finalScore) => void
     */
    constructor(canvas, onScoreChange, onGameOver) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.onScoreChange = onScoreChange || (() => { });
        this.onGameOver = onGameOver || (() => { });

        // 网格配置
        this.gridSize = 20;  // 每格像素数
        this.cols = canvas.width / this.gridSize;
        this.rows = canvas.height / this.gridSize;

        // 预加载资产
        this.assets = {
            head: new Image(),
            food: new Image()
        };
        this.assets.head.src = 'assets/snake_head.svg';
        this.assets.food.src = 'assets/apple.svg';

        // 游戏状态
        this.snake = [];
        this.food = null;
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.gameLoop = null;
        this.speed = 150; // 初始速度 (ms)

        // 绑定键盘事件
        this._handleKeydown = this._handleKeydown.bind(this);
        document.addEventListener('keydown', this._handleKeydown);
    }

    /**
     * 开始新游戏
     */
    start() {
        this._reset();
        this.isRunning = true;
        this.isPaused = false;
        this._loop();
    }

    /**
     * 暂停游戏
     */
    pause() {
        if (!this.isRunning || this.isPaused) return;
        this.isPaused = true;
        clearTimeout(this.gameLoop);
    }

    /**
     * 恢复游戏
     */
    resume() {
        if (!this.isRunning || !this.isPaused) return;
        this.isPaused = false;
        this._loop();
    }

    /**
     * 重置游戏
     */
    reset() {
        clearTimeout(this.gameLoop);
        this.isRunning = false;
        this.isPaused = false;
        this._reset();
        this._draw();
    }

    /**
     * 销毁实例，移除事件监听
     */
    destroy() {
        clearTimeout(this.gameLoop);
        document.removeEventListener('keydown', this._handleKeydown);
    }

    // ============ 私有方法 ============

    /**
     * 重置游戏内部状态
     */
    _reset() {
        // 蛇初始位于中央偏左，长度为3
        const startX = Math.floor(this.cols / 2) - 1;
        const startY = Math.floor(this.rows / 2);
        this.snake = [
            { x: startX, y: startY },
            { x: startX - 1, y: startY },
            { x: startX - 2, y: startY },
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.score = 0;
        this.speed = 150;
        this.onScoreChange(0);
        this._spawnFood();
    }

    /**
     * 生成食物（避开蛇身）
     */
    _spawnFood() {
        let pos;
        do {
            pos = {
                x: Math.floor(Math.random() * this.cols),
                y: Math.floor(Math.random() * this.rows),
            };
        } while (this.snake.some(s => s.x === pos.x && s.y === pos.y));
        this.food = pos;
    }

    /**
     * 游戏主循环
     */
    _loop() {
        if (!this.isRunning || this.isPaused) return;
        this._update();
        this._draw();
        this.gameLoop = setTimeout(() => this._loop(), this.speed);
    }

    /**
     * 更新游戏状态
     */
    _update() {
        this.direction = this.nextDirection;

        // 计算新头部位置
        const head = { ...this.snake[0] };
        switch (this.direction) {
            case 'up': head.y -= 1; break;
            case 'down': head.y += 1; break;
            case 'left': head.x -= 1; break;
            case 'right': head.x += 1; break;
        }

        // 碰撞检测 — 墙壁
        if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
            this._endGame();
            return;
        }

        // 碰撞检测 — 自身
        if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
            this._endGame();
            return;
        }

        // 移动蛇
        this.snake.unshift(head);

        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.onScoreChange(this.score);
            this._spawnFood();
            // 速度递增
            if (this.speed > 80) {
                this.speed = Math.max(80, 150 - Math.floor(this.score / 50) * 10);
            }
        } else {
            this.snake.pop(); // 未吃到食物则移除尾部
        }
    }

    /**
     * 渲染画面
     */
    _draw() {
        const { ctx, gridSize, cols, rows } = this;

        // 清除画布
        ctx.fillStyle = '#0a0f1e';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 0.5;
        for (let x = 0; x <= cols; x++) {
            ctx.beginPath();
            ctx.moveTo(x * gridSize, 0);
            ctx.lineTo(x * gridSize, rows * gridSize);
            ctx.stroke();
        }
        for (let y = 0; y <= rows; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * gridSize);
            ctx.lineTo(cols * gridSize, y * gridSize);
            ctx.stroke();
        }

        // 绘制食物 — 苹果图片
        if (this.food) {
            const x = this.food.x * gridSize;
            const y = this.food.y * gridSize;
            
            ctx.save();
            // 脉冲效果
            const pulse = 1 + Math.sin(Date.now() / 200) * 0.1;
            const center = { x: x + gridSize / 2, y: y + gridSize / 2 };
            ctx.translate(center.x, center.y);
            ctx.scale(pulse, pulse);
            ctx.drawImage(this.assets.food, -gridSize / 2, -gridSize / 2, gridSize, gridSize);
            ctx.restore();
        }

        // 绘制蛇身 — 整体渐变色 + 透明度递减
        const snakeLen = this.snake.length;
        this.snake.forEach((seg, index) => {
            const x = seg.x * gridSize;
            const y = seg.y * gridSize;
            const padding = 1;

            // 渐变比例：0(头) → 1(尾)
            const t = snakeLen > 1 ? index / (snakeLen - 1) : 0;
            // 透明度：头部 1.0 → 尾部 0.15
            const alpha = 1.0 - t * 0.85;

            if (index === 0) {
                // 蛇头 — 旋转适配
                ctx.save();
                const centerX = x + gridSize / 2;
                const centerY = y + gridSize / 2;
                ctx.translate(centerX, centerY);
                
                // 根据方向旋转 (SVG 默认朝右)
                let angle = 0;
                if (this.direction === 'down') angle = Math.PI / 2;
                if (this.direction === 'left') angle = Math.PI;
                if (this.direction === 'up') angle = -Math.PI / 2;
                
                ctx.rotate(angle);
                ctx.drawImage(this.assets.head, -gridSize / 2, -gridSize / 2, gridSize, gridSize);
                ctx.restore();
            } else {
                // 蛇身 — 保持原有的色相渐变
                const red = Math.round(6 + t * (217 - 6));
                const green = Math.round(182 + t * (70 - 182));
                const blue = Math.round(212 + t * (239 - 212));
                
                ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(2)})`;
                this._roundRect(x + padding, y + padding, gridSize - padding * 2, gridSize - padding * 2, 4);
                ctx.fill();
            }
        });

        // 如果游戏未运行，绘制提示文字
        if (!this.isRunning && this.score === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = '18px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('按 "开始游戏" 启动', this.canvas.width / 2, this.canvas.height / 2);
        }
    }

    /**
     * 绘制圆角矩形路径
     */
    _roundRect(x, y, w, h, r) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    /**
     * 游戏结束处理 — 触发画布颤抖后回调
     */
    _endGame() {
        this.isRunning = false;
        clearTimeout(this.gameLoop);

        // 画布容器颤抖效果
        const wrapper = this.canvas.closest('.canvas-wrapper');
        if (wrapper) {
            wrapper.classList.add('shake');
            // 颤抖结束后移除类名并触发回调
            wrapper.addEventListener('animationend', () => {
                wrapper.classList.remove('shake');
                this.onGameOver(this.score);
            }, { once: true });
        } else {
            this.onGameOver(this.score);
        }
    }

    /**
     * 键盘事件处理
     */
    _handleKeydown(e) {
        if (!this.isRunning || this.isPaused) return;

        const keyMap = {
            ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
            w: 'up', W: 'up',
            s: 'down', S: 'down',
            a: 'left', A: 'left',
            d: 'right', D: 'right',
        };

        const newDir = keyMap[e.key];
        if (!newDir) return;

        // 防止反向移动
        const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
        if (opposites[newDir] === this.direction) return;

        e.preventDefault();
        this.nextDirection = newDir;
    }
}
