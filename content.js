// YouTube 自动中文字幕插件
(function() {
    'use strict';

    // 等待视频播放器加载
    function waitForElement(selector, callback, maxAttempts = 50) {
        let attempts = 0;
        const interval = setInterval(() => {
            const element = document.querySelector(selector);
            if (element) {
                clearInterval(interval);
                callback(element);
            } else if (++attempts >= maxAttempts) {
                clearInterval(interval);
                console.log('YouTube 自动字幕: 未找到元素', selector);
            }
        }, 200);
    }

    // 打开字幕
    function enableSubtitles() {
        // 查找字幕按钮
        const subtitleButton = document.querySelector('.ytp-subtitles-button');
        if (subtitleButton) {
            const isEnabled = subtitleButton.getAttribute('aria-pressed') === 'true';
            if (!isEnabled) {
                console.log('YouTube 自动字幕: 打开字幕');
                subtitleButton.click();
                // 等待字幕菜单出现后切换语言
                setTimeout(switchToChineseSubtitles, 500);
            } else {
                console.log('YouTube 自动字幕: 字幕已开启');
                switchToChineseSubtitles();
            }
        }
    }

    // 切换到中文字幕
    function switchToChineseSubtitles() {
        // 打开设置菜单
        const settingsButton = document.querySelector('.ytp-settings-button');
        if (!settingsButton) {
            console.log('YouTube 自动字幕: 未找到设置按钮');
            return;
        }

        settingsButton.click();
        
        setTimeout(() => {
            // 查找字幕选项
            const menuItems = document.querySelectorAll('.ytp-menuitem');
            let subtitleMenuItem = null;
            
            for (let item of menuItems) {
                const label = item.querySelector('.ytp-menuitem-label');
                if (label && (label.textContent.includes('字幕') || label.textContent.includes('Subtitles'))) {
                    subtitleMenuItem = item;
                    break;
                }
            }

            if (subtitleMenuItem) {
                subtitleMenuItem.click();
                
                setTimeout(() => {
                    // 查找中文选项
                    const languageItems = document.querySelectorAll('.ytp-menuitem');
                    let chineseOption = null;
                    
                    for (let item of languageItems) {
                        const label = item.querySelector('.ytp-menuitem-label');
                        if (label) {
                            const text = label.textContent;
                            // 匹配中文（简体）、中文（繁体）、Chinese 等
                            if (text.includes('中文') || 
                                text.includes('Chinese') || 
                                text.includes('简体') || 
                                text.includes('繁体') ||
                                text.includes('zh-CN') ||
                                text.includes('zh-TW')) {
                                chineseOption = item;
                                console.log('YouTube 自动字幕: 找到中文选项 -', text);
                                break;
                            }
                        }
                    }

                    if (chineseOption) {
                        chineseOption.click();
                        console.log('YouTube 自动字幕: 已切换到中文字幕');
                    } else {
                        console.log('YouTube 自动字幕: 未找到中文字幕选项');
                    }
                    
                    // 关闭设置菜单
                    setTimeout(() => {
                        const video = document.querySelector('video');
                        if (video) video.click();
                    }, 100);
                }, 300);
            } else {
                console.log('YouTube 自动字幕: 未找到字幕菜单项');
                // 关闭设置菜单
                settingsButton.click();
            }
        }, 300);
    }

    // 监听视频播放事件
    function setupVideoListener() {
        waitForElement('video', (video) => {
            console.log('YouTube 自动字幕: 检测到视频元素');
            
            // 视频开始播放时执行
            video.addEventListener('play', () => {
                console.log('YouTube 自动字幕: 视频开始播放');
                setTimeout(enableSubtitles, 1000);
            }, { once: true });

            // 如果视频已经在播放
            if (!video.paused) {
                setTimeout(enableSubtitles, 1000);
            }
        });
    }

    // 监听页面变化（YouTube是单页应用）
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            if (url.includes('watch?v=')) {
                console.log('YouTube 自动字幕: 检测到新视频');
                setTimeout(setupVideoListener, 1000);
            }
        }
    }).observe(document.body, { subtree: true, childList: true });

    // 初始化
    if (location.href.includes('watch?v=')) {
        setupVideoListener();
    }

    console.log('YouTube 自动字幕插件已加载');
})();
