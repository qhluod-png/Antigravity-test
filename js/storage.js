/**
 * storage.js — 数据持久化层
 * 使用 localStorage 存储用户登录信息和游戏记录
 */

const Storage = {
  // 存储键名常量
  KEYS: {
    CURRENT_USER: 'snake_current_user',
    RECORDS: 'snake_records',
  },

  /**
   * 设置当前登录用户
   * @param {string} name - 用户名
   */
  setCurrentUser(name) {
    const user = {
      name: name.trim(),
      loginTime: new Date().toISOString(),
    };
    localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  },

  /**
   * 获取当前登录用户
   * @returns {{ name: string, loginTime: string } | null}
   */
  getCurrentUser() {
    const data = localStorage.getItem(this.KEYS.CURRENT_USER);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  },

  /**
   * 退出登录 — 清除当前用户
   */
  logout() {
    localStorage.removeItem(this.KEYS.CURRENT_USER);
  },

  /**
   * 保存一条游戏分数记录
   * @param {string} name - 用户名
   * @param {number} score - 分数
   */
  saveScore(name, score) {
    const records = this.getRecords();
    records.push({
      name,
      score,
      time: new Date().toISOString(),
    });
    localStorage.setItem(this.KEYS.RECORDS, JSON.stringify(records));
  },

  /**
   * 获取所有游戏记录，按分数降序排列
   * @returns {Array<{ name: string, score: number, time: string }>}
   */
  getRecords() {
    const data = localStorage.getItem(this.KEYS.RECORDS);
    if (!data) return [];
    try {
      const records = JSON.parse(data);
      return records.sort((a, b) => b.score - a.score);
    } catch {
      return [];
    }
  },

  /**
   * 获取指定用户的游戏记录
   * @param {string} name - 用户名
   * @returns {Array<{ name: string, score: number, time: string }>}
   */
  getUserRecords(name) {
    return this.getRecords().filter(r => r.name === name);
  },

  /**
   * 获取排行榜（每个用户只取最高分）
   * @returns {Array<{ name: string, score: number, time: string }>}
   */
  getLeaderboard() {
    const records = this.getRecords();
    const best = {};
    records.forEach(r => {
      if (!best[r.name] || r.score > best[r.name].score) {
        best[r.name] = r;
      }
    });
    return Object.values(best).sort((a, b) => b.score - a.score);
  },
};
