// GitHub Download Proxy Content Script

// 监听扩展图标点击事件
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "openSettings") {
    chrome.runtime.openOptionsPage();
  }
});

class GitHubProxyExtension {
  constructor() {
    this.proxyUrl = 'https://ghfast.top/'; // 默认代理地址
    this.init();
  }

  init() {
    // 从chrome.storage获取用户设置的代理地址
    chrome.storage.sync.get(['proxyUrl'], (result) => {
      if (result.proxyUrl) {
        this.proxyUrl = result.proxyUrl;
      }
      
      // 监听Turbo事件以处理页面导航
      document.addEventListener('turbo:load', () => {
        this.addProxyElements();
      });

      // 初始加载时也执行
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
          this.addProxyElements();
        });
      } else {
        this.addProxyElements();
      }

      // 使用MutationObserver监听DOM变化
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList') {
            this.addProxyElements();
          }
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    });
  }

  // 添加代理相关元素
  addProxyElements() {
    this.addCloneProxyUrl();
    this.addReleaseDownloadButtons();
  }

  // 在代码页面添加代理clone地址
  addCloneProxyUrl() {
    // 检查是否在代码页面
    if (!this.isCodePage()) return;

    // 查找clone URL输入框
    const cloneUrlInput = document.querySelector('input[data-turbo-frame="repo-content-turbo-frame"]');
    if (!cloneUrlInput) return;

    // 获取原始URL
    const originalUrl = cloneUrlInput.value;
    if (!originalUrl) return;

    // 生成代理URL
    const proxyUrl = this.generateProxyUrl(originalUrl);

    // 创建代理URL显示元素
    const existingProxyElement = document.querySelector('#proxy-clone-url');
    if (existingProxyElement) return;

    const proxyElement = document.createElement('div');
    proxyElement.id = 'proxy-clone-url';
    proxyElement.style.cssText = `
      margin-top: 10px;
      padding: 10px;
      background-color: #f6f8fa;
      border: 1px solid #d0d7de;
      border-radius: 6px;
    `;
    
    proxyElement.innerHTML = `
      <div style="font-weight: 600; margin-bottom: 5px; display: flex; align-items: center;">
        <svg style="margin-right: 5px;" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M7.25 11.5v1L5 10.25 7.25 8v1h2.5v2.5h-2.5z"></path>
          <path d="M4.5 4v1L2.25 7.25 4.5 9v-1h2.5V5.5h-2.5V4z"></path>
          <path d="M8.5 2.5v1h2.25L8.5 5.75v-1H6V2.5h2.5z"></path>
        </svg>
        Proxy Clone URL
      </div>
      <div style="display: flex;">
        <input id="proxy-url-input" type="text" value="${proxyUrl}" readonly style="flex: 1; margin-right: 5px; padding: 5px; border: 1px solid #d0d7de; border-radius: 6px;" />
        <button id="copy-proxy-url" style="padding: 5px 10px; background-color: #f6f8fa; border: 1px solid #d0d7de; border-radius: 6px; cursor: pointer;">
          Copy
        </button>
      </div>
    `;

    // 插入到clone输入框下方
    cloneUrlInput.parentElement.parentElement.appendChild(proxyElement);

    // 添加复制功能
    const copyButton = proxyElement.querySelector('#copy-proxy-url');
    const proxyUrlInput = proxyElement.querySelector('#proxy-url-input');
    
    copyButton.addEventListener('click', () => {
      proxyUrlInput.select();
      document.execCommand('copy');
      copyButton.textContent = 'Copied!';
      setTimeout(() => {
        copyButton.textContent = 'Copy';
      }, 2000);
    });
  }

  // 在release页面添加代理下载按钮
  addReleaseDownloadButtons() {
    // 检查是否在release页面
    if (!this.isReleasePage()) return;

    // 查找所有release下载链接（包括普通下载链接和源码包链接）
    const downloadLinks = document.querySelectorAll('a[href*="/releases/download/"][rel="nofollow"], a[href*="/archive/refs/tags/"][rel="nofollow"]');
    
    downloadLinks.forEach((link) => {
      // 检查是否已经添加了代理按钮
      if (link.parentElement.querySelector('.proxy-download-btn')) return;

      // 创建代理下载按钮
      const proxyButton = document.createElement('a');
      proxyButton.className = 'proxy-download-btn';
      proxyButton.textContent = 'Proxy Download';
      proxyButton.style.cssText = `
        margin-left: 10px;
        padding: 2px 6px;
        font-size: 12px;
        color: #0969da;
        text-decoration: none;
        background-color: #ddf4ff;
        border: 1px solid rgba(1, 79, 159, 0.1);
        border-radius: 6px;
        cursor: pointer;
      `;

      // 生成代理URL
      const originalUrl = link.href;
      const proxyUrl = this.generateProxyUrl(originalUrl);
      proxyButton.href = proxyUrl;

      // 插入到下载链接旁边
      link.parentElement.appendChild(proxyButton);
    });
  }

  // 生成代理URL
  generateProxyUrl(originalUrl) {
    // 如果已经是代理URL，则直接返回
    if (originalUrl.startsWith(this.proxyUrl)) {
      return originalUrl;
    }
    
    // 添加代理前缀
    return this.proxyUrl + originalUrl;
  }

  // 检查是否在代码页面
  isCodePage() {
    return document.querySelector('input[data-turbo-frame="repo-content-turbo-frame"]') !== null;
  }

  // 检查是否在release页面
  isReleasePage() {
    return document.querySelector('a[href*="/releases/download/"][rel="nofollow"]') !== null || document.querySelector('a[href*="/archive/refs/tags/"][rel="nofollow"]') !== null;
  }
}

// 初始化插件
new GitHubProxyExtension();