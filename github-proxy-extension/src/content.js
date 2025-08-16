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

    // 查找clone URL输入框容器
    const cloneUrlContainer = document.querySelector('.LocalTab-module__CloneContainer--fne3C');
    if (!cloneUrlContainer) return;

    // 查找clone URL输入框
    const cloneUrlInput = cloneUrlContainer.querySelector('input[id="clone-with-https"]');
    if (!cloneUrlInput) return;

    // 获取原始URL
    const originalUrl = cloneUrlInput.value;
    if (!originalUrl) return;

    // 生成代理URL
    const proxyUrl = this.generateProxyUrl(originalUrl);

    // 查找tab导航容器
    const tabNav = document.querySelector('.LocalTab-module__UnderlineNav--epbgw ul.prc-components-UnderlineItemList-b23Hf');
    if (!tabNav) return;

    // 检查是否已经添加了proxy tab
    const existingProxyTab = document.querySelector('#proxy-tab');
    if (existingProxyTab) return;

    // 保存URL引用
    this.urls = {
      https: originalUrl,
      ssh: this.convertToSSH(originalUrl),
      cli: this.convertToCLI(originalUrl),
      proxy: proxyUrl
    };

    // 查找或创建copy按钮容器
    let copyButtonContainer = cloneUrlContainer.querySelector('.proxy-copy-container');
    if (!copyButtonContainer) {
      copyButtonContainer = document.createElement('div');
      copyButtonContainer.className = 'proxy-copy-container';
      copyButtonContainer.style.cssText = 'display: flex; margin-left: 5px;';
      cloneUrlContainer.appendChild(copyButtonContainer);
    }

    // 创建proxy copy按钮
    const proxyCopyButton = document.createElement('button');
    proxyCopyButton.id = 'proxy-copy-button';
    proxyCopyButton.type = 'button';
    proxyCopyButton.innerHTML = `
      <svg aria-hidden="true" focusable="false" class="octicon octicon-copy" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
        <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"></path>
        <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"></path>
      </svg>
    `;
    proxyCopyButton.className = 'prc-Button-ButtonBase-c50BI ml-1 mr-0 LocalTab-module__CopyToClipboardButton--G8eJx prc-Button-IconButton-szpyj';
    proxyCopyButton.setAttribute('data-component', 'IconButton');
    proxyCopyButton.setAttribute('data-loading', 'false');
    proxyCopyButton.setAttribute('data-no-visuals', 'true');
    proxyCopyButton.setAttribute('data-size', 'medium');
    proxyCopyButton.setAttribute('data-variant', 'invisible');
    proxyCopyButton.setAttribute('aria-describedby', ':r4v:-loading-announcement');
    proxyCopyButton.setAttribute('aria-labelledby', ':r4t:');
    proxyCopyButton.style.cssText = `
      display: none;
      padding: 5px;
      border: none;
      background: transparent;
      cursor: pointer;
      color: #57606a;
    `;
    
    // 添加hover效果
    proxyCopyButton.addEventListener('mouseenter', () => {
      proxyCopyButton.style.color = '#0969da';
    });
    
    proxyCopyButton.addEventListener('mouseleave', () => {
      proxyCopyButton.style.color = '#57606a';
    });

    // 添加到copy按钮容器中
    copyButtonContainer.appendChild(proxyCopyButton);

    // 添加复制功能
    proxyCopyButton.addEventListener('click', async (e) => {
      e.preventDefault();
      // 确保显示的是proxy URL
      if (this.urls && this.urls.proxy) {
        // 直接复制proxy URL，不需要更新input field
        try {
          await navigator.clipboard.writeText(this.urls.proxy);
          const originalHTML = proxyCopyButton.innerHTML;
          proxyCopyButton.innerHTML = `
            <svg aria-hidden="true" focusable="false" class="octicon octicon-check" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"></path>
            </svg>
          `;
          setTimeout(() => {
            proxyCopyButton.innerHTML = originalHTML;
          }, 2000);
        } catch (err) {
          // 降级到旧的execCommand方法
          cloneUrlInput.value = this.urls.proxy;
          // 触发input事件
          cloneUrlInput.dispatchEvent(new Event('input', { bubbles: true }));
          cloneUrlInput.select();
          document.execCommand('copy');
          const originalHTML = proxyCopyButton.innerHTML;
          proxyCopyButton.innerHTML = `
            <svg aria-hidden="true" focusable="false" class="octicon octicon-check" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
              <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"></path>
            </svg>
          `;
          setTimeout(() => {
            proxyCopyButton.innerHTML = originalHTML;
          }, 2000);
        }
      }
    });

    // 保存copy按钮引用
    this.proxyCopyButton = proxyCopyButton;

    // 创建proxy tab
    const proxyTab = document.createElement('li');
    proxyTab.id = 'proxy-tab';
    proxyTab.className = 'Box-sc-g0xbh4-0 hUCRAk';
    proxyTab.innerHTML = `
      <a class="prc-components-UnderlineItem-lJsg-" href="#" aria-label="Clone with Proxy">
        <span data-component="text" data-content="Proxy">Proxy</span>
      </a>
    `;

    // 添加到tab导航中
    tabNav.appendChild(proxyTab);

    // 为proxy tab添加点击事件
    proxyTab.addEventListener('click', (e) => {
      e.preventDefault();
      this.switchToTab('proxy', tabNav, proxyTab, cloneUrlInput, proxyCopyButton);
    });

    // 为原有的tabs添加点击事件
    const originalTabs = tabNav.querySelectorAll('li:not(#proxy-tab)');
    originalTabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        // 通过tab文本内容识别tab类型
        const tabText = tab.textContent.trim().toLowerCase();
        let tabType = 'https'; // 默认为https
        if (tabText.includes('ssh')) {
          tabType = 'ssh';
        } else if (tabText.includes('cli')) {
          tabType = 'cli';
        }
        this.switchToTab(tabType, tabNav, tab, cloneUrlInput, proxyCopyButton);
      });
    });

    // 初始化显示HTTPS URL
    this.switchToTab('https', tabNav, originalTabs[0], cloneUrlInput, proxyCopyButton);
  }

  // 转换为SSH URL
  convertToSSH(originalUrl) {
    // 从https://github.com/user/repo.git转换为git@github.com:user/repo.git
    const match = originalUrl.match(/https:\/\/github\.com\/(.+)/);
    if (match) {
      return `git@github.com:${match[1]}`;
    }
    return originalUrl;
  }

  // 转换为CLI URL
  convertToCLI(originalUrl) {
    // 从https://github.com/user/repo.git转换为gh repo clone user/repo
    const match = originalUrl.match(/https:\/\/github\.com\/(.+)/);
    if (match) {
      return `gh repo clone ${match[1].replace('.git', '')}`;
    }
    return originalUrl;
  }

  // 切换tab
  switchToTab(tabType, tabNav, currentTab, inputElement, copyButton) {
    // 更新所有tab的选中状态
    const allTabs = tabNav.querySelectorAll('li');
    allTabs.forEach(tab => {
      const tabLink = tab.querySelector('a');
      if (tabLink) {
        tabLink.removeAttribute('aria-current');
      }
    });
    
    // 设置当前tab为选中状态
    const currentTabLink = currentTab.querySelector('a');
    if (currentTabLink) {
      currentTabLink.setAttribute('aria-current', 'page');
    }
    
    // 确保URLs已经初始化或更新
    if (!this.urls) {
      // 重新生成URLs
      const originalUrl = inputElement.value;
      if (originalUrl) {
        this.urls = {
          https: originalUrl,
          ssh: this.convertToSSH(originalUrl),
          cli: this.convertToCLI(originalUrl),
          proxy: this.generateProxyUrl(originalUrl)
        };
      }
    } else {
      // 检查当前input值是否与保存的https URL不同，如果不同则更新所有URLs
      const currentUrl = inputElement.value;
      if (currentUrl && currentUrl !== this.urls.https) {
        this.urls = {
          https: currentUrl,
          ssh: this.convertToSSH(currentUrl),
          cli: this.convertToCLI(currentUrl),
          proxy: this.generateProxyUrl(currentUrl)
        };
      }
    }
    
    // 更新输入框的值
    if (this.urls && this.urls[tabType]) {
      inputElement.value = this.urls[tabType];
      // 触发input事件以便GitHub的代码可以响应URL变化
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
    }
    
    // 根据tab类型控制copy按钮的显示
    if (copyButton) {
      if (tabType === 'proxy') {
        copyButton.style.display = 'inline-block';
        copyButton.innerHTML = `
      <svg aria-hidden="true" focusable="false" class="octicon octicon-copy" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
        <path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"></path>
        <path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"></path>
      </svg>
    `;
      } else {
        copyButton.style.display = 'none';
      }
    }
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
    return document.querySelector('input[id="clone-with-https"]') !== null;
  }

  // 检查是否在release页面
  isReleasePage() {
    return document.querySelector('a[href*="/releases/download/"][rel="nofollow"]') !== null || document.querySelector('a[href*="/archive/refs/tags/"][rel="nofollow"]') !== null;
  }
}

// 初始化插件
new GitHubProxyExtension();