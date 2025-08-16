// GitHub Download Proxy 设置页面脚本

class SettingsPage {
  constructor() {
    this.defaultProxyUrl = 'https://ghfast.top/';
    this.init();
  }

  init() {
    // 加载保存的设置
    this.loadSettings();
    
    // 绑定事件
    document.getElementById('save').addEventListener('click', () => {
      this.saveSettings();
    });
    
    document.getElementById('reset').addEventListener('click', () => {
      this.resetSettings();
    });
  }

  // 加载设置
  loadSettings() {
    chrome.storage.sync.get(['proxyUrl'], (result) => {
      const proxyUrl = result.proxyUrl || this.defaultProxyUrl;
      document.getElementById('proxy-url').value = proxyUrl;
    });
  }

  // 保存设置
  saveSettings() {
    const proxyUrl = document.getElementById('proxy-url').value.trim();
    
    // 验证URL格式
    if (proxyUrl && !this.isValidUrl(proxyUrl)) {
      this.showStatus('请输入有效的URL地址', 'error');
      return;
    }
    
    // 保存到chrome.storage
    chrome.storage.sync.set({ proxyUrl: proxyUrl || this.defaultProxyUrl }, () => {
      this.showStatus('设置已保存', 'success');
      
      // 3秒后隐藏状态消息
      setTimeout(() => {
        this.hideStatus();
      }, 3000);
    });
  }

  // 重置设置
  resetSettings() {
    document.getElementById('proxy-url').value = this.defaultProxyUrl;
    chrome.storage.sync.set({ proxyUrl: this.defaultProxyUrl }, () => {
      this.showStatus('已重置为默认设置', 'success');
      
      // 3秒后隐藏状态消息
      setTimeout(() => {
        this.hideStatus();
      }, 3000);
    });
  }

  // 验证URL格式
  isValidUrl(string) {
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  // 显示状态消息
  showStatus(message, type) {
    const statusElement = document.getElementById('status');
    statusElement.textContent = message;
    statusElement.className = `status ${type}`;
    statusElement.style.display = 'block';
  }

  // 隐藏状态消息
  hideStatus() {
    const statusElement = document.getElementById('status');
    statusElement.style.display = 'none';
  }
}

// 初始化设置页面
document.addEventListener('DOMContentLoaded', () => {
  new SettingsPage();
});