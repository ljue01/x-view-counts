(function () {
  'use strict';

  const views = new Map();          // tweetId -> count
  const processed = new WeakSet();  // 已处理的 article 元素
  let debounceTimer = null;
  let isVisible = !document.hidden;

  // ---------- 1. 高效提取 views.count ----------
  function harvest(obj, depth = 0) {
    if (!obj || typeof obj !== 'object' || depth > 40) return;

    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) harvest(obj[i], depth + 1);
      return;
    }

    // 只关心有 rest_id + views 的节点
    if (typeof obj.rest_id === 'string' && obj.views?.count != null) {
      const count = +obj.views.count;
      if (!isNaN(count) && views.get(obj.rest_id) !== count) {
        views.set(obj.rest_id, count);
      }
    }

    // 继续遍历
    for (const key in obj) {
      const val = obj[key];
      if (val && typeof val === 'object') {
        harvest(val, depth + 1);
      }
    }
  }

  // ---------- 2. 拦截网络请求（保持原有逻辑，但更克制） ----------
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await originalFetch.apply(this, args);
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
    if (url.includes('graphql') || url.includes('/i/api/')) {
      res.clone().json().then(harvest).catch(() => {});
    }
    return res;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.addEventListener('load', function () {
      if ((url.includes('graphql') || url.includes('/i/api/')) && this.responseText) {
        try { harvest(JSON.parse(this.responseText)); } catch {}
      }
    });
    return origOpen.apply(this, arguments);
  };

  // ---------- 3. 数字格式化 ----------
  const fmt = (n) => new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(n);

  // ---------- 4. 获取推文 ID（尽量轻量） ----------
  function getTweetId(article) {
    // 优先找 status 链接
    const a = article.querySelector('a[href*="/status/"]');
    if (!a) return null;
    const m = a.getAttribute('href')?.match(/\/status\/(\d+)/);
    return m ? m[1] : null;
  }

  // ---------- 5. 核心处理函数（只处理未处理过的） ----------
  function processArticles() {
    if (!isVisible) return;

    const articles = document.querySelectorAll('article[data-testid="tweet"]:not([data-x-views])');
    if (articles.length === 0) return;

    for (const article of articles) {
      if (processed.has(article)) continue;

      const id = getTweetId(article);
      if (!id || !views.has(id)) continue;

      const bar = article.querySelector('[role="group"]');
      if (!bar) continue;

      // 标记已处理，避免重复
      article.setAttribute('data-x-views', '1');
      processed.add(article);

      const count = views.get(id);

      const el = document.createElement('div');
      el.className = 'x-view-count';
      el.style.cssText = `
        display:inline-flex;align-items:center;gap:4px;
        color:rgb(113,118,123);font-size:13px;margin-left:12px;
        cursor:pointer;user-select:none;
      `;
      el.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style="flex-shrink:0">
          <path d="M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z"/>
        </svg>
        <span>${fmt(count)}</span>
      `;
      el.title = count.toLocaleString() + ' 次浏览';

      // 插到点赞按钮后面
      const like = bar.querySelector('[data-testid="like"]')?.closest('div');
      if (like) {
        like.after(el);
      } else {
        bar.appendChild(el);
      }
    }
  }

  // ---------- 6. 强力防抖 ----------
  function scheduleProcess() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(processArticles, 300); // 300ms 防抖，效果很好
  }

  // ---------- 7. MutationObserver（只在可见时工作） ----------
  const observer = new MutationObserver(scheduleProcess);

  function startObserving() {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  function stopObserving() {
    observer.disconnect();
  }

  // 页面可见性控制（切标签页就彻底暂停）
  document.addEventListener('visibilitychange', () => {
    isVisible = !document.hidden;
    if (isVisible) {
      startObserving();
      scheduleProcess();
    } else {
      stopObserving();
      if (debounceTimer) clearTimeout(debounceTimer);
    }
  });

  // 初始启动
  if (document.body) {
    startObserving();
  } else {
    document.addEventListener('DOMContentLoaded', startObserving);
  }

  // 兜底：每 8 秒检查一次（比原来 2 秒轻很多）
  setInterval(() => {
    if (isVisible) processArticles();
  }, 8000);

})();