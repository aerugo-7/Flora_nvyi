/**
 * 🌸 粉色水彩花瓣鼠标轨迹特效
 * 技术要点：Canvas粒子系统 / ES6 Class / requestAnimationFrame / 贝塞尔曲线
 */

(function() {
  'use strict';

  // ========== 配置参数 ==========
  const CONFIG = {
    maxPetals: 10,           // 最大同时存在数量
    spawnRate: 1,            // 每次触发生成数量（1-2个）
    throttleMs: 16,          // 节流间隔（约60fps）
    minSize: 3,              // 最小尺寸
    maxSize: 7,              // 最大尺寸
    gravity: 0.015,          // 重力加速度
    drift: 0.08,             // 漂移力度
    rotationSpeed: { min: 0.01, max: 0.04 },  // 旋转速度范围
    lifeSpan: { min: 120, max: 200 },          // 生命周期（帧数）
    fadeSpeed: 0.008,        // 淡出速度
    drag: 0.995              // 空气阻力
  };

  // 粉色水彩调色板
  const PALETTE = [
    'rgba(255, 183, 197, ',   // #FFB7C5 浅粉
    'rgba(255, 192, 203, ',   // #FFC0CB 粉红
    'rgba(255, 105, 180, ',   // #FF69B4 亮粉
    'rgba(255, 182, 193, ',   // #FFB6C1 淡粉
    'rgba(255, 160, 185, ',   // #FFA0B9 玫瑰粉
    'rgba(255, 218, 220, ',   // #FFDADC 藕荷
    'rgba(250, 128, 114, ',   // #FA8072 鲑鱼粉（略深）
    'rgba(255, 174, 185, '    // #FFAEB9 嫩粉
  ];

  // ========== Canvas 初始化 ==========
  const canvas = document.createElement('canvas');
  canvas.id = 'petal-canvas';
  canvas.style.cssText = [
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 100%',
    'height: 100%',
    'pointer-events: none',   /* 不拦截鼠标事件 */
    'z-index: 9999'
  ].join(';');

  const ctx = canvas.getContext('2d');
  let width, height;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  document.body.appendChild(canvas);

  // ========== 花瓣类定义 ==========
  class Petal {
    constructor(x, y) {
      this.x = x + (Math.random() - 0.5) * 20;  // 稍微分散位置
      this.y = y + (Math.random() - 0.5) * 20;
      this.vx = (Math.random() - 0.5) * 1.5;     // 初始水平速度
      this.vy = Math.random() * -1 - 0.5;         // 初始向上飘
      this.size = CONFIG.minSize + Math.random() * (CONFIG.maxSize - CONFIG.minSize);
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = CONFIG.rotationSpeed.min +
                           Math.random() * (CONFIG.rotationSpeed.max - CONFIG.rotationSpeed.min);
      this.rotationSpeed *= Math.random() > 0.5 ? 1 : -1;  // 随机方向
      this.opacity = 0;             // 从透明开始
      this.targetOpacity = 0.5 + Math.random() * 0.35;  // 目标透明度
      this.life = CONFIG.lifeSpan.min +
                  Math.random() * (CONFIG.lifeSpan.max - CONFIG.lifeSpan.min);
      this.maxLife = this.life;
      this.color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      this.scale = 0;               // 缩放动画（从小到大）
      this.phase = 'growing';       // growing → active → fading
    }

    update() {
      // 物理更新
      this.vy += CONFIG.gravity;
      this.vx += (Math.random() - 0.5) * CONFIG.drift;
      this.vx *= CONFIG.drag;

      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;
      this.life--;

      // 阶段控制
      if (this.phase === 'growing') {
        this.scale = Math.min(this.scale + 0.08, 1);
        this.opacity = Math.min(this.opacity + 0.06, this.targetOpacity);
        if (this.scale >= 1 && this.opacity >= this.targetOpacity) {
          this.phase = 'active';
        }
      } else if (this.phase === 'active') {
        if (this.life < this.maxLife * 0.3) {
          this.phase = 'fading';
        }
      } else if (this.phase === 'fading') {
        this.opacity -= CONFIG.fadeSpeed;
        this.scale *= 0.99;
      }

      return this.opacity > 0 && this.life > 0;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.scale(this.scale, this.scale);

      const size = this.size;
      const alpha = this.opacity;

      // 绘制水彩花瓣（5瓣花形）
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / 5) * i);

        // 创建花瓣形状路径（贝塞尔曲线）
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          size * 0.3, -size * 0.4,
          size * 0.5, -size * 0.8,
          0, -size
        );
        ctx.bezierCurveTo(
          -size * 0.5, -size * 0.8,
          -size * 0.3, -size * 0.4,
          0, 0
        );

        // 径向渐变模拟水彩晕染效果
        const gradient = ctx.createRadialGradient(
          0, -size * 0.5, 0,
          0, -size * 0.5, size * 0.8
        );
        gradient.addColorStop(0, this.color + (alpha * 0.95).toFixed(3) + ')');
        gradient.addColorStop(0.5, this.color + (alpha * 0.6).toFixed(3) + ')');
        gradient.addColorStop(1, this.color + '0)');

        ctx.fillStyle = gradient;
        ctx.fill();

        // 边缘柔化
        ctx.shadowColor = this.color + (alpha * 0.4).toFixed(3) + ')';
        ctx.shadowBlur = 8;
        ctx.fill();

        ctx.restore();
      }

      // 花心（白色中心点）
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.8).toFixed(3)})`;
      ctx.fill();

      ctx.restore();
    }
  }

  // ========== 粒子管理器 ==========
  const petals = [];
  let lastSpawnTime = 0;

  function spawnPetal(x, y) {
    if (petals.length >= CONFIG.maxPetals) {
      petals.shift();  // 移除最早的花瓣
    }
    for (let i = 0; i < CONFIG.spawnRate; i++) {
      petals.push(new Petal(x, y));
    }
  }

  // ========== 动画循环 ==========
  function animate() {
    ctx.clearRect(0, 0, width, height);  // 清空画布

    // 更新并绘制所有花瓣（反向遍历以支持删除）
    for (let i = petals.length - 1; i >= 0; i--) {
      const isAlive = petals[i].update();
      if (!isAlive) {
        petals.splice(i, 1);
      } else {
        petals[i].draw(ctx);
      }
    }

    requestAnimationFrame(animate);
  }

  // ========== 事件监听 ==========
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSpawnTime < CONFIG.throttleMs) return;
    lastSpawnTime = now;
    
    spawnPetal(e.clientX, e.clientY);
  });

  // 移动端触摸支持
  document.addEventListener('touchmove', (e) => {
    const now = Date.now();
    if (now - lastSpawnTime < CONFIG.throttleMs) return;
    lastSpawnTime = now;

    const touch = e.touches[0];
    spawnPetal(touch.clientX, touch.clientY);
  }, { passive: true });

  // 启动动画循环
  animate();

  console.log('🌸 花瓣特效已加载 | Petal effect initialized');

})();
