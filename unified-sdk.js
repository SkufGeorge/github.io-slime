/**
 * Unified SDK Manager for Yandex Games, VK Games, and Local testing
 */
class SDKManager {
    constructor() {
        this.platform = 'local'; // 'yandex' | 'vk' | 'local'
        this.ysdk = null;
        this.vkBridge = null;
        this.isMuted = false;
        this.onAdClosedCallback = null;
        this.onAdStartedCallback = null;
        this.debugConsole = null;
    }

    async init() {
        this.log('Initializing SDK Manager...');
        
        // 1. Detect and Init Yandex Games SDK
        if (typeof YaGames !== 'undefined') {
            try {
                this.ysdk = await YaGames.init();
                this.platform = 'yandex';
                this.log('Successfully initialized Yandex Games SDK!');
                
                // Notify platform that the game is ready
                try {
                    this.ysdk.features.LoadingAPI.ready();
                    this.log('Yandex LoadingAPI.ready() called');
                } catch (e) {
                    this.log('LoadingAPI ready error: ' + e.message);
                }
                return;
            } catch (err) {
                this.log('Yandex Games SDK init failed: ' + err.message);
            }
        }

        // 2. Detect and Init VK Bridge (VK Games) - only initialize if running inside VK platform
        const isVK = window.location.search.includes('vk_') || window.location.search.includes('api_id');
        if (typeof vkBridge !== 'undefined' && isVK) {
            try {
                await vkBridge.send('VKWebAppInit');
                this.vkBridge = vkBridge;
                this.platform = 'vk';
                this.log('Successfully initialized VK Bridge SDK!');
                
                // Subscribe to VK events to monitor volume or focus
                this.vkBridge.subscribe((e) => {
                    if (e.detail.type === 'VKWebAppViewHide') {
                        this.log('VK App minimized - muting audio');
                        this.muteAudio(true);
                    } else if (e.detail.type === 'VKWebAppViewRestore') {
                        this.log('VK App restored - unmuting audio');
                        this.muteAudio(false);
                    }
                });
                return;
            } catch (err) {
                this.log('VK Bridge init failed: ' + err.message);
            }
        }

        // 3. Fallback to local
        this.platform = 'local';
        this.log('No platform SDK detected. Running in Local Mode.');
        this.updateMockUI();
    }

    setDebugConsole(elementId) {
        this.debugConsole = document.getElementById(elementId);
    }

    log(message) {
        console.log(`[SDKManager] ${message}`);
        if (this.debugConsole) {
            const time = new Date().toLocaleTimeString();
            this.debugConsole.innerHTML += `<div>[${time}] ${message}</div>`;
            this.debugConsole.scrollTop = this.debugConsole.scrollHeight;
        }
    }

    updateMockUI() {
        const mockBadge = document.getElementById('platform-badge');
        if (mockBadge) {
            mockBadge.textContent = `Режим: ${this.platform.toUpperCase()}`;
            mockBadge.className = `badge badge-${this.platform}`;
        }
    }

    /**
     * Shows a Fullscreen Interstitial Ad
     */
    showInterstitial() {
        this.log(`Requesting Interstitial Ad on platform: ${this.platform}`);
        
        if (this.onAdStartedCallback) this.onAdStartedCallback();

        if (this.platform === 'yandex' && this.ysdk) {
            this.ysdk.adv.showFullscreenAdv({
                callbacks: {
                    onOpen: () => {
                        this.log('Yandex Interstitial Opened');
                        this.muteAudio(true);
                    },
                    onClose: (wasShown) => {
                        this.log(`Yandex Interstitial Closed. Was shown: ${wasShown}`);
                        this.muteAudio(false);
                        if (this.onAdClosedCallback) this.onAdClosedCallback();
                    },
                    onError: (err) => {
                        this.log('Yandex Interstitial Error: ' + JSON.stringify(err));
                        this.muteAudio(false);
                        if (this.onAdClosedCallback) this.onAdClosedCallback();
                    },
                    onOffline: () => {
                        this.log('Yandex Interstitial Offline');
                        this.muteAudio(false);
                        if (this.onAdClosedCallback) this.onAdClosedCallback();
                    }
                }
            });
        } 
        else if (this.platform === 'vk' && this.vkBridge) {
            this.muteAudio(true);
            this.vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
                .then((data) => {
                    this.log('VK Interstitial shown successfully: ' + JSON.stringify(data));
                })
                .catch((err) => {
                    this.log('VK Interstitial error: ' + JSON.stringify(err));
                })
                .finally(() => {
                    this.muteAudio(false);
                    if (this.onAdClosedCallback) this.onAdClosedCallback();
                });
        } 
        else {
            // Local Mock simulation (bypassed per developer settings)
            this.log('Simulating local advertisement overlay (bypassed)...');
            if (this.onAdClosedCallback) this.onAdClosedCallback();
        }
    }

    showLocalAdOverlay() {
        const overlay = document.getElementById('mock-ad-overlay');
        if (!overlay) {
            if (this.onAdClosedCallback) this.onAdClosedCallback();
            return;
        }
        
        this.muteAudio(true);
        overlay.classList.remove('hidden');
        
        let timeLeft = 3;
        const countdown = document.getElementById('mock-ad-countdown');
        if (countdown) countdown.textContent = String(timeLeft);

        const interval = setInterval(() => {
            timeLeft--;
            if (countdown) countdown.textContent = String(timeLeft);
            
            if (timeLeft <= 0) {
                clearInterval(interval);
                overlay.classList.add('hidden');
                this.muteAudio(false);
                this.log('Local Ad mock closed.');
                if (this.onAdClosedCallback) this.onAdClosedCallback();
            }
        }, 1000);
    }

    /**
     * Saves highscore to leaderboard or storage
     */
    saveScore(score) {
        this.log(`Saving score: ${score}`);
        
        // Save to LocalStorage first as backup
        try {
            const localHigh = localStorage.getItem('slime_merge_high_score') || 0;
            if (score > parseInt(localHigh)) {
                localStorage.setItem('slime_merge_high_score', score);
            }
        } catch (e) {
            this.log('LocalStorage write failed: ' + e.message);
        }

        if (this.platform === 'yandex' && this.ysdk) {
            this.ysdk.getLeaderboards()
                .then(lb => {
                    // Try to send score to leaderboard 'score_leaderboard' (need to register in Yandex Games Console)
                    return lb.setLeaderboardScore('score_leaderboard', score);
                })
                .then(() => {
                    this.log('Score saved to Yandex Leaderboard!');
                })
                .catch(err => {
                    this.log('Yandex Leaderboard save failed (might not be configured in Developer Console): ' + err.message);
                });
        } 
        else if (this.platform === 'vk' && this.vkBridge) {
            this.vkBridge.send('VKWebAppStorageSet', {
                key: 'highScore',
                value: String(score)
            })
            .then(() => {
                this.log('Score saved to VK Storage!');
            })
            .catch(err => {
                this.log('VK Storage save failed: ' + err.message);
            });
        }
    }

    /**
     * Fetches highscore
     */
    async getHighScore() {
        let highScore = 0;
        try {
            highScore = parseInt(localStorage.getItem('slime_merge_high_score')) || 0;
        } catch (e) {}

        if (this.platform === 'vk' && this.vkBridge) {
            try {
                const res = await this.vkBridge.send('VKWebAppStorageGet', { keys: ['highScore'] });
                if (res.keys && res.keys[0] && res.keys[0].value) {
                    const vkScore = parseInt(res.keys[0].value) || 0;
                    if (vkScore > highScore) {
                        highScore = vkScore;
                        localStorage.setItem('slime_merge_high_score', highScore);
                    }
                }
            } catch (err) {
                this.log('VK Storage get failed: ' + err.message);
            }
        }
        
        return highScore;
    }

    muteAudio(mute) {
        this.isMuted = mute;
        const event = new CustomEvent('sdkmute', { detail: { mute } });
        window.dispatchEvent(event);
    }
}

// Create a global instance
window.sdkManager = new SDKManager();
