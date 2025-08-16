# GitHub页面结构分析

基于实际的GitHub页面结构和项目代码实现，以下是用于开发Chrome插件的GitHub页面结构分析：

## 1. 代码页面(code tab)中clone URL的位置和DOM结构

### Clone按钮位置
- 位置：Repository页面右上角
- 元素：绿色的"Code"下拉按钮

### DOM结构
```html
<button type="button" aria-haspopup="true" aria-expanded="true" tabindex="0" class="prc-Button-ButtonBase-c50BI" data-loading="false" data-size="medium" data-variant="primary" aria-describedby=":R75ab:-loading-announcement" id=":R75ab:"><span data-component="buttonContent" data-align="center" class="prc-Button-ButtonContent-HKbr-"><span data-component="leadingVisual" class="prc-Button-Visual-2epfX prc-Button-VisualWrap-Db-eB"><svg aria-hidden="true" focusable="false" class="octicon octicon-code hide-sm" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="m11.28 3.22 4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L13.94 8l-3.72-3.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-6.56 0a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.06 8l3.72 3.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L.47 8.53a.75.75 0 0 1 0-1.06Z"></path></svg></span><span data-component="text" class="prc-Button-Label-pTQ3x">Code</span><span data-component="trailingVisual" class="prc-Button-Visual-2epfX prc-Button-VisualWrap-Db-eB"><svg aria-hidden="true" focusable="false" class="octicon octicon-triangle-down" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="m4.427 7.427 3.396 3.396a.25.25 0 0 0 .354 0l3.396-3.396A.25.25 0 0 0 11.396 7H4.604a.25.25 0 0 0-.177.427Z"></path></svg></span></span></button>
```

### Clone URL输入框选择器
```css
input[data-turbo-frame="repo-content-turbo-frame"]
```

### 可能的选择器
```css
/* Clone按钮 */
button[data-component="repo.code.copyurl"]
.BtnGroup-item:contains("Code")

/* Clone URL输入框 */
input[data-turbo-frame="repo-content-turbo-frame"]

/* HTTPS URL */
#repo-clone-url-https

/* SSH URL */
#repo-clone-url-ssh

/* GitHub CLI */
#repo-clone-url-cli
```

## 2. Release页面中assets下载按钮的位置和DOM结构

### Assets下载按钮位置
- 位置：在每个Release版本下的Assets部分
- 元素：文件名链接或下载按钮

### DOM结构
```html
<div class="Box Box--condensed mt-3">
  <div class="Box-body">
    <div class="d-flex flex-items-center">
      <svg><!-- 文件图标 --></svg>
      <a href="/owner/repo/releases/download/v1.0.0/filename.zip" rel="nofollow" class="Link--primary">filename.zip</a>
      <small class="color-fg-muted ml-2">1.2 MB</small>
    </div>
  </div>
</div>
```

### 可能的选择器
```css
/* Release assets链接 */
a[href*="/releases/download/"][rel="nofollow"]

/* 文件名链接 */
.Box-body a.Link--primary

/* Assets容器 */
.Box.Box--condensed
div[data-test-selector="release-assets"]
```

## 3. 适合插入新元素的位置选择器

### 代码页面插入位置
```css
/* 在Clone按钮旁边插入 */
.BtnGroup
.repository-content .d-flex.flex-items-center

/* 在Clone对话框中插入 */
#clone-panel

/* 在URL输入框附近 */
.clone-url-input
```

### Release页面插入位置
```css
/* 在Assets链接旁边 */
.Box-body .d-flex.flex-items-center

/* 在文件大小信息旁边 */
.color-fg-muted.ml-2

/* 在每个asset项中 */
.Box-body > div
```

## 4. 页面加载和内容更新的事件机制

### 页面加载事件
```javascript
// DOM内容加载完成
document.addEventListener('DOMContentLoaded', function() {
  // 初始化插件
});

// 页面完全加载
window.addEventListener('load', function() {
  // 初始化插件
});
```

### GitHub特定的事件机制
```javascript
// Turbo navigation事件 (GitHub使用Turbo)
document.addEventListener('turbo:load', function() {
  // 页面内容更新后执行
});

document.addEventListener('turbo:frame-load', function() {
  // Turbo frame加载完成
});

// DOM内容加载完成事件
document.addEventListener('DOMContentLoaded', function() {
  // 初始化插件
});
```

### MutationObserver监听DOM变化
```javascript
// 监听特定元素的变化
const observer = new MutationObserver(function(mutations) {
  mutations.forEach(function(mutation) {
    // 检查是否有新元素添加
    if (mutation.type === 'childList') {
      // 重新初始化插件功能
    }
  });
});

// 开始监听
observer.observe(document.body, {
  childList: true,
  subtree: true
});

// 在实际项目中的使用示例
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === 'childList') {
      // 重新添加代理元素
    }
  });
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
```

## 5. 推荐的选择器和实现方案

### 核心选择器
```css
/* Clone按钮 */
button[data-component="repo.code.copyurl"],
button.js-toggler-target[data-size-behavior="truncate"]

/* Clone URL输入框 */
input[data-turbo-frame="repo-content-turbo-frame"]

/* Release下载链接 */
a[href*="/releases/download/"][rel="nofollow"]

/* 页面主要内容区域 */
main#js-repo-pjax-container,
#repo-content-pjax-container
```

### 实现建议
1. 使用`turbo:load`事件监听页面导航
2. 使用`MutationObserver`监听动态内容更新
3. 使用`DOMContentLoaded`事件确保DOM加载完成
4. 在代码页面查找`input[data-turbo-frame="repo-content-turbo-frame"]`元素附近插入代理元素
5. 在Release页面查找`a[href*="/releases/download/"][rel="nofollow"]`元素旁边插入代理按钮
6. 检查元素是否已存在，避免重复添加