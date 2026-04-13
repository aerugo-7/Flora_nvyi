/**
 * 女夷网站 - 主脚本 (增强版v2)
 * 功能：导航菜单、滚动动画、灯箱效果
 * 增强功能：阅读进度条、暗色模式、数字滚动、打字机、Loading动画、视差滚动、Toast通知
 * 第二批新增：图片懒加载、时间线动画、键盘快捷键、卡片悬浮增强、返回顶部
 */

(function() {
  'use strict';

  // ============================================
  // 工具函数：防抖与节流 (Debounce & Throttle)
  // ============================================
  const debounce = (fn, delay = 300) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  const throttle = (fn, limit = 100) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // ============================================
  // 页面Loading动画
  // ============================================
  function initPageLoader() {
    const loader = document.getElementById('pageLoader');
    if (!loader) return;

    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
      }, 600); // 让用户看到loading至少0.6秒
    });

    // 超时保护：3秒后强制隐藏
    setTimeout(() => {
      if (!loader.classList.contains('hidden')) {
        loader.classList.add('hidden');
        document.body.style.overflow = '';
      }
    }, 3000);
  }

  // ============================================
  // 阅读进度条 (HTML5 <progress>)
  // ============================================
  function initReadingProgress() {
    const progress = document.getElementById('readingProgress');
    if (!progress) return;

    const updateProgress = throttle(() => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const readPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progress.value = Math.min(readPercent, 100);
    }, 16);

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // ============================================
  // 暗色模式切换 (LocalStorage + CSS变量)
  // ============================================
  function initDarkMode() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    // 从LocalStorage读取偏好或跟随系统
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // 应用主题
    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);

      if (theme === 'dark') {
        toggleBtn.classList.add('dark-active');
      } else {
        toggleBtn.classList.remove('dark-active');
      }

      showToast(`已切换至${theme === 'dark' ? '暗' : '亮'}色模式`, 'info');
    }

    // 初始化主题
    if (savedTheme) {
      applyTheme(savedTheme);
    } else if (prefersDark) {
      applyTheme('dark');
    }

    // 切换按钮事件
    toggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // ============================================
  // 数字滚动计数器 (CountUp Animation)
  // 使用 requestAnimationFrame + 缓动函数
  // ============================================
  function initCountUp() {
    const counters = document.querySelectorAll('.count-up');

    const easeOutQuart = t => 1 - Math.pow(1 - t, 4);

    counters.forEach(counter => {
      const target = parseInt(counter.dataset.target, 10);
      let hasAnimated = false;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasAnimated) {
            hasAnimated = true;
            animateCounter(counter, target, easeOutQuart);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(counter);
    });

    function animateCounter(el, target, easingFn) {
      const duration = 2000; // 动画时长2秒
      const startTime = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easingFn(progress);
        const currentValue = Math.round(easedProgress * target);

        el.textContent = currentValue.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(update);
        }
      }

      requestAnimationFrame(update);
    }
  }

  // ============================================
  // 视差滚动效果 (Parallax)
  // ============================================
  function initParallax() {
    const banner = document.getElementById('heroBanner');
    if (!banner) return;

    const handleScroll = throttle(() => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * 0.35; // 视差速度系数

      // 只在banner可见时执行（性能优化）
      if (scrolled < banner.offsetHeight + window.innerHeight) {
        const parallaxBg = banner.querySelector('.banner-parallax-bg');
        if (parallaxBg) {
          parallaxBg.style.transform = `translateY(${rate}px)`;
        }
      }
    }, 16);

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  // ============================================
  // 打字机效果 (Typewriter)
  // 已通过CSS实现基础版，此处添加JS控制重放
  // ============================================
  function initTypewriter() {
    const typewriterEl = document.querySelector('.typewriter');
    if (!typewriterEl) return;

    // 如果需要更灵活的打字机控制，可在此处添加
    // 当前版本使用纯CSS @keyframes实现
  }

  // ============================================
  // Toast消息通知系统
  // ============================================
  function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }

  /**
   * 显示Toast通知
   * @param {string} message - 消息内容
   * @param {'success'|'info'|'warning'} type - 类型
   * @param {number} duration - 显示时间(ms)，默认3000ms
   */
  window.showToast = function(message, type = 'info', duration = 3000) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      createToastContainer();
      container = document.getElementById('toastContainer');
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // 图标
    const icons = { success: '✓', info: 'ℹ', warning: '⚠' };
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close">&times;</button>
    `;

    container.appendChild(toast);

    // 关闭按钮
    toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));

    // 自动消失
    const timer = setTimeout(() => removeToast(toast), duration);

    // 悬停暂停
    toast.addEventListener('mouseenter', () => clearTimeout(timer));
    toast.addEventListener('mouseleave', () => setTimeout(() => removeToast(toast), duration));
  };

  function removeToast(toastEl) {
    if (toastEl.parentNode && !toastEl.classList.contains('removing')) {
      toastEl.classList.add('removing');
      setTimeout(() => toastEl.remove(), 300);
    }
  }

  // ============================================
  // 移动端导航菜单切换
  // ============================================
  function toggleMenu() {
    const menu = document.getElementById('navbarMenu');
    if (menu) {
      menu.classList.toggle('active');
    }
  }

  // 点击菜单链接后关闭移动端菜单
  document.addEventListener('DOMContentLoaded', function() {
    const menuLinks = document.querySelectorAll('.navbar-menu a');
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        const menu = document.getElementById('navbarMenu');
        if (menu && window.innerWidth <= 768) {
          menu.classList.remove('active');
        }
      });
    });
  });

  // ============================================
  // 滚动渐入动画 (IntersectionObserver)
  // ============================================
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    reveals.forEach(el => observer.observe(el));
  }

  // ============================================
  // 导航栏滚动效果
  // ============================================
  function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', debounce(() => {
      navbar.classList.toggle('scrolled', window.pageYOffset > 50);
    }), 10);
  }

  // ============================================
  // 灯箱效果
  // ============================================
  window.openLightbox = function(imgSrc) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');

    if (lightbox && lightboxImg) {
      lightboxImg.src = imgSrc;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeLightbox = function() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  // ESC 键关闭灯箱
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ============================================
  // 图片加载失败处理
  // ============================================
  function initImageErrorHandling() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      img.addEventListener('error', () => img.style.display = 'none');
    });
  }

  // ============================================
  // 平滑滚动到锚点
  // ============================================
  function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach(link => {
      link.addEventListener('click', e => {
        const href = link.getAttribute('href');
        if (href === '#') return;

        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const navbarHeight = document.querySelector('.navbar')?.offsetHeight || 70;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navbarHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // ============================================
  // 当前页面高亮
  // ============================================
  function highlightCurrentPage() {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-menu a').forEach(link => {
      if (link.getAttribute('href') === currentPath) {
        link.classList.add('active');
      }
    });
  }

  // ============================================
  // 返回顶部按钮
  // ============================================
  function createBackToTop() {
    const btn = document.createElement('button');
    btn.innerHTML = '↑';
    btn.className = 'back-to-top';
    btn.style.cssText = `
      position: fixed; bottom: 30px; right: 30px; width: 50px; height: 50px;
      border-radius: 50%; background: var(--color-primary, #C53D43); color: white;
      border: none; cursor: pointer; font-size: 1.5rem;
      opacity: 0; transition: opacity 0.3s, transform 0.3s;
      z-index: 999; box-shadow: 0 2px 10px rgba(197,61,67,0.3);
    `;
    document.body.appendChild(btn);

    window.addEventListener('scroll', throttle(() => {
      btn.style.opacity = window.pageYOffset > 300 ? '1' : '0';
    }, 100));

    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    btn.addEventListener('mouseenter', () => btn.style.transform = 'scale(1.1)');
    btn.addEventListener('mouseleave', () => btn.style.transform = 'scale(1)');
  }

  // ============================================
  // 键盘快捷键支持 (增强版)
  // ============================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + D: 切换暗色模式
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        document.getElementById('themeToggle')?.click();
      }
      // ESC: 关闭灯箱/关闭快捷键面板
      if (e.key === 'Escape') {
        closeLightbox();
        document.querySelector('.shortcut-panel.active')?.classList.remove('active');
      }
    });
  }

  // ============================================
  // 图片懒加载 (IntersectionObserver)
  // ============================================
  function initLazyLoad() {
    const lazyImages = document.querySelectorAll('img[data-src]');

    if ('IntersectionObserver' in window && lazyImages.length > 0) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            img.addEventListener('load', () => {
              img.classList.add('loaded');
              img.removeAttribute('data-src');
            });
            img.addEventListener('error', () => {
              img.style.display = 'none';
            });
            observer.unobserve(img);
          }
        });
      }, { rootMargin: '100px' });

      lazyImages.forEach(img => imageObserver.observe(img));
    }
  }

  // ============================================
  // 时间线动态入场动画 (左右交替滑入)
  // ============================================
  function initTimelineAnimation() {
    const timelineItems = document.querySelectorAll('.timeline-item');

    if (!timelineItems.length) return;

    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // 错开时间，依次动画入场
          setTimeout(() => {
            entry.target.classList.add('animate-in');
          }, index * 150); // 每项延迟150ms
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    timelineItems.forEach(item => timelineObserver.observe(item));
  }

  // ============================================
  // 快捷键帮助面板
  // ============================================
  function createShortcutPanel() {
    // 创建触发按钮
    const trigger = document.createElement('button');
    trigger.className = 'shortcut-trigger';
    trigger.innerHTML = '⌨';
    trigger.title = '查看快捷键';
    trigger.setAttribute('aria-label', '显示快捷键帮助');

    // 创建面板
    const panel = document.createElement('div');
    panel.className = 'shortcut-panel';
    panel.id = 'shortcutPanel';
    panel.innerHTML = `
      <h4>⌨ 快捷键</h4>
      <div class="shortcut-item">
        <span>切换暗色模式</span>
        <span class="shortcut-key"><kbd>Ctrl</kbd>+<kbd>D</kbd></span>
      </div>
      <div class="shortcut-item">
        <span>关闭弹窗/面板</span>
        <span class="shortcut-key"><kbd>Esc</kbd></span>
      </div>
      <div class="shortcut-item">
        <span>返回顶部</span>
        <span class="shortcut-key">↑ 按钮</span>
      </div>
    `;

    document.body.appendChild(trigger);
    document.body.appendChild(panel);

    // 点击触发按钮切换面板
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.classList.toggle('active');
    });

    // 点击外部关闭
    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && !trigger.contains(e.target)) {
        panel.classList.remove('active');
      }
    });

    // 滚动时显示/隐藏触发按钮
    window.addEventListener('scroll', throttle(() => {
      trigger.classList.toggle('visible', window.pageYOffset > 300);
    }, 100), { passive: true });
  }

  // ============================================
  // 初始化入口
  // ============================================
  document.addEventListener('DOMContentLoaded', () => {
    // 核心初始化（第一批增强）
    initPageLoader();
    initReadingProgress();
    initDarkMode();
    initCountUp();
    initParallax();

    // 原有功能
    initScrollReveal();
    initNavbarScroll();
    initImageErrorHandling();
    initSmoothScroll();
    highlightCurrentPage();

    // 第二批增强：新增交互功能
    initKeyboardShortcuts();       // 键盘快捷键（增强版：ESC关闭弹窗）
    initLazyLoad();                // 图片懒加载
    initTimelineAnimation();       // 时间线动态入场动画

    // 延迟加载非关键功能
    setTimeout(createBackToTop, 1000);     // 返回顶部按钮
    setTimeout(createShortcutPanel, 1500);  // 快捷键帮助面板
  });

  // 导出供外部调用
  window.toggleMenu = toggleMenu;

})();
