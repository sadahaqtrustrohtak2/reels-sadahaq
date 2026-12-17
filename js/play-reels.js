/**
 * PlayReels Universal Client Component (Sadahaq Ecosystem - 300 Apps)
 * Replicates the exact cinematic reel player mechanism of http://sadahaq.org
 * Content created and served from http://reels.sadahaq.org
 */

(function (window) {
  'use strict';

  const PlayReels = {
    containerId: null,
    appScope: 'all',
    currentLang: 'hin',
    reels: [],
    currentIndex: 0,
    isPlaying: true,
    isMuted: true,
    userInteracted: false,
    progressBarInterval: null,

    init: async function (options) {
      options = options || {};
      this.containerId = options.containerId || 'topReelBannerSection';
      this.appScope = options.app || 'all';
      this.currentLang = options.lang || (localStorage.getItem('preferredLanguage') === 'eng' ? 'eng' : 'hin');

      const container = document.getElementById(this.containerId);
      if (!container) return;

      // Fetch reels from centralized service
      try {
        const res = await fetch('/api/play-reels/api/reels?app_name=' + encodeURIComponent(this.appScope));
        const data = await res.json();
        if (data.status === 'success' && data.reels && data.reels.length > 0) {
          this.reels = data.reels.map(r => ({
            ...r,
            video_src: r.video_src || r.video_url,
            poster: r.poster || r.thumbnail_url,
            url: r.url || r.cta_url || '#',
            btn_text_hi: r.btn_text_hi || r.cta_text_hi || 'देखें',
            btn_text_en: r.btn_text_en || r.cta_text_en || 'Explore'
          }));
        }
      } catch (e) {
        console.warn('PlayReels fetch fallback to local default catalog:', e);
      }

      if (this.reels.length === 0) {
        this.reels = [
          {
            id: "reel_saathi_diwali_screenshots",
            video_src: "http://reels.sadahaq.org/videos/reels/happy_diwali_screenshots_reel_60s.mp4",
            poster: "http://reels.sadahaq.org/videos/reels/poster_happy_diwali_screenshots.jpg",
            title_hi: "🪔 साथी 24x7x365 दीपोत्सव विशेष रील",
            title_en: "🪔 Saathi 24x7x365 Happy Diwali Special Reel",
            tag_hi: "दीपावली महापर्व",
            tag_en: "Happy Diwali",
            desc_hi: "अपने परिवारों से दूर रहकर सेवा में समर्पित सभी साथी श्रमिकों को समर्पित",
            desc_en: "Dedicated to all fellow workers in service away from their families",
            url: "http://saathi24x7x365.sadahaq.org/",
            btn_text_hi: "साथी पोर्टल खोलें",
            btn_text_en: "Open Saathi Portal",
            duration_seconds: 60
          }
        ];
      }

      this.renderPlayer(container);
      this.attachGlobalGestureListeners();
      this.playReel(0, false);
    },

    setLanguage: function (lang) {
      this.currentLang = lang === 'eng' ? 'eng' : 'hin';
      this.updateTexts();
    },

    renderPlayer: function (container) {
      const isHi = this.currentLang === 'hin';
      container.innerHTML = `
        <div class="max-w-7xl mx-auto" style="padding:10px 14px;">
          <!-- Top Action Bar -->
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">
              <span style="background:linear-gradient(135deg, #EC4899, #F43F5E); color:#FFF; font-size:0.68rem; font-weight:800; padding:2px 8px; border-radius:999px; text-transform:uppercase; letter-spacing:0.5px; display:inline-flex; align-items:center; gap:4px; box-shadow:0 1px 3px rgba(0,0,0,0.3);">
                <span style="width:6px; height:6px; background:#FFF; border-radius:50%; display:inline-block; animation:pulse 1.5s infinite;"></span>
                <span id="prLiveBadge">${isHi ? '🎬 लाइव रील' : '🎬 Live Reel'}</span>
              </span>
              <span id="prBannerTitle" style="font-size:0.85rem; font-weight:800; color:#FFF; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:260px;"></span>
              <span id="prBannerTag" style="font-size:0.7rem; font-weight:700; color:#F472B6; background:rgba(236,72,153,0.15); border:1px solid rgba(236,72,153,0.3); padding:1px 6px; border-radius:999px;"></span>
            </div>

            <!-- Controls Group -->
            <div style="display:flex; align-items:center; gap:6px; shrink:0;">
              <!-- Audio Toggle -->
              <button type="button" onclick="PlayReels.toggleAudio()" id="prAudioBtn" style="background:rgba(255,255,255,0.12); color:#FFF; border:1px solid rgba(255,255,255,0.2); font-size:0.75rem; font-weight:700; padding:4px 9px; border-radius:8px; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
                <span id="prAudioIcon">🔇</span>
                <span id="prAudioText">${isHi ? 'म्यूट' : 'Muted'}</span>
              </button>

              <!-- Fullscreen Button -->
              <button type="button" onclick="PlayReels.openFullscreen()" style="background:#9333EA; color:#FFF; border:1px solid rgba(216,180,254,0.4); font-size:0.75rem; font-weight:700; padding:4px 9px; border-radius:8px; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
                <span>⛶</span>
                <span id="prFsBtnText">${isHi ? 'फुलस्क्रीन' : 'Fullscreen'}</span>
              </button>

              <!-- Next Reel -->
              <button type="button" onclick="PlayReels.nextReel()" style="background:rgba(255,255,255,0.12); color:#FFF; border:1px solid rgba(255,255,255,0.2); font-size:0.75rem; font-weight:700; padding:4px 9px; border-radius:8px; cursor:pointer;" title="Next Reel">
                <span>⏭️</span>
              </button>
            </div>
          </div>

          <!-- Main Reel Card -->
          <div id="prVideoCard" style="position:relative; border-radius:14px; overflow:hidden; background:#000; width:100%; height:320px; display:flex; align-items:center; justify-content:center; box-shadow:0 10px 25px rgba(0,0,0,0.5); border:1px solid rgba(255,255,255,0.15);">
            <!-- Ambient blurred video background -->
            <video id="prVideoBg" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:blur(20px); opacity:0.4; transform:scale(1.1); pointer-events:none;" muted playsinline></video>

            <!-- Main Video Element -->
            <video id="prMainVideo" style="position:relative; z-index:10; height:100%; max-width:100%; object-fit:contain; cursor:pointer;" playsinline webkit-playsinline onclick="PlayReels.togglePlayPause()"></video>

            <!-- Big Center Play Button Overlay -->
            <button type="button" onclick="PlayReels.togglePlayPause()" id="prCenterPlayBtn" style="display:none; position:absolute; z-index:20; width:60px; height:60px; border-radius:50%; background:rgba(0,0,0,0.65); color:#FFF; border:2px solid rgba(255,255,255,0.5); font-size:1.8rem; cursor:pointer; align-items:center; justify-content:center;">
              ▶
            </button>

            <!-- Bottom Action Strip -->
            <div style="position:absolute; bottom:0; left:0; right:0; z-index:20; padding:10px 14px; background:linear-gradient(to top, rgba(0,0,0,0.92), rgba(0,0,0,0.5), transparent); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
              <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" onclick="PlayReels.togglePlayPause()" id="prPlayPauseBtn" style="width:32px; height:32px; border-radius:50%; background:rgba(255,255,255,0.25); color:#FFF; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:0.85rem;">
                  ⏸
                </button>
                <div style="color:#FFF;">
                  <span id="prReelDesc" style="font-size:0.75rem; font-weight:700; color:#E2E8F0; display:block; text-shadow:0 1px 3px rgba(0,0,0,0.8);"></span>
                </div>
              </div>

              <div style="display:flex; align-items:center; gap:8px;">
                <span id="prReelTimer" style="font-size:0.7rem; font-family:monospace; color:rgba(255,255,255,0.85); background:rgba(0,0,0,0.4); padding:2px 8px; border-radius:999px; border:1px solid rgba(255,255,255,0.15);">60s</span>
                <a id="prReelActionBtn" href="#" style="padding:5px 12px; border-radius:10px; background:linear-gradient(135deg, #EC4899, #F43F5E); color:#FFF; font-size:0.78rem; font-weight:800; text-decoration:none; display:inline-flex; align-items:center; gap:4px; box-shadow:0 3px 8px rgba(236,72,153,0.4);">
                  <span id="prReelBtnText"></span>
                  <span>➔</span>
                </a>
              </div>
            </div>

            <!-- Floating Tap to Unmute Overlay -->
            <button type="button" onclick="PlayReels.unmuteNow(event)" id="prTapToUnmuteBtn" style="display:none; position:absolute; top:12px; right:12px; z-index:30; padding:6px 12px; border-radius:999px; background:#DB2777; color:#FFF; font-size:0.75rem; font-weight:800; border:1px solid rgba(255,255,255,0.6); cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.5);">
              🔊 <span id="prTapSoundText">${isHi ? 'आवाज़ चालू करें' : 'Tap for Sound'}</span>
            </button>

            <!-- Top Progress Bar -->
            <div style="position:absolute; top:0; left:0; right:0; height:3px; background:rgba(255,255,255,0.25); z-index:30;">
              <div id="prProgressBar" style="height:100%; width:0%; background:linear-gradient(to right, #EC4899, #C084FC, #FDE047); transition:width 0.2s linear;"></div>
            </div>
          </div>

          <!-- Thumbnail Strip -->
          <div id="prThumbnailsTrack" style="margin-top:8px; display:flex; align-items:center; gap:8px; overflow-x:auto; padding-bottom:4px;"></div>
        </div>

        <!-- Fullscreen Modal Overlay -->
        <div id="prFullscreenModal" style="display:none; position:fixed; inset:0; z-index:999999; background:#000; flex-direction:column; align-items:center; justify-content:center;">
          <!-- Close Button -->
          <button type="button" onclick="PlayReels.closeFullscreen()" style="position:absolute; top:16px; right:16px; z-index:30; background:rgba(0,0,0,0.6); color:#FFF; border:1px solid rgba(255,255,255,0.3); border-radius:50%; width:36px; height:36px; font-size:1.2rem; cursor:pointer;">
            ✕
          </button>
          
          <video id="prFsVideo" style="width:100%; height:100%; object-fit:contain;" playsinline></video>
        </div>
      `;

      this.renderThumbnails();
      this.bindVideoEvents();
    },

    bindVideoEvents: function () {
      const vid = document.getElementById('prMainVideo');
      const bgVid = document.getElementById('prVideoBg');
      if (!vid) return;

      vid.onended = () => {
        this.nextReel();
      };

      vid.ontimeupdate = () => {
        const bar = document.getElementById('prProgressBar');
        if (bar && vid.duration) {
          const pct = (vid.currentTime / vid.duration) * 100;
          bar.style.width = pct + '%';
        }
      };

      vid.onplay = () => {
        if (bgVid) bgVid.play().catch(() => {});
        this.isPlaying = true;
        this.updatePlayPauseUI();
      };

      vid.onpause = () => {
        if (bgVid) bgVid.pause();
        this.isPlaying = false;
        this.updatePlayPauseUI();
      };
    },

    renderThumbnails: function () {
      const track = document.getElementById('prThumbnailsTrack');
      if (!track) return;
      const isHi = this.currentLang === 'hin';

      let html = '';
      this.reels.forEach((r, idx) => {
        const activeBorder = idx === this.currentIndex ? 'border:2px solid #D4AF37; background:#2C1810;' : 'border:1px solid rgba(255,255,255,0.15); background:#1A0F0A;';
        const title = isHi ? r.title_hi : r.title_en;
        html += `
          <button type="button" onclick="PlayReels.playReel(${idx}, true)" style="flex-shrink:0; padding:6px 12px; border-radius:8px; color:#FFF; font-size:0.75rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px; ${activeBorder}">
            <span>${idx === 0 ? '🪔' : '🎬'}</span>
            <span>${title}</span>
          </button>
        `;
      });
      track.innerHTML = html;
    },

    playReel: function (idx, userInitiated) {
      if (this.reels.length === 0) return;
      this.currentIndex = (idx + this.reels.length) % this.reels.length;
      const reel = this.reels[this.currentIndex];
      const isHi = this.currentLang === 'hin';

      const vid = document.getElementById('prMainVideo');
      const bgVid = document.getElementById('prVideoBg');
      const videoSrc = reel.video_src || reel.video_url;
      const posterSrc = reel.poster || reel.thumbnail_url;
      if (vid) {
        vid.src = videoSrc;
        if (posterSrc) vid.poster = posterSrc;
        vid.muted = this.isMuted;
        vid.play().catch(() => {
          // Autoplay restricted -> show tap to unmute
          const tapBtn = document.getElementById('prTapToUnmuteBtn');
          if (tapBtn) tapBtn.style.display = 'block';
        });
      }
      if (bgVid) {
        bgVid.src = videoSrc;
        bgVid.play().catch(() => {});
      }

      this.updateTexts();
      this.renderThumbnails();
    },

    updateTexts: function () {
      if (this.reels.length === 0) return;
      const reel = this.reels[this.currentIndex];
      const isHi = this.currentLang === 'hin';

      const titleEl = document.getElementById('prBannerTitle');
      if (titleEl) titleEl.innerText = isHi ? reel.title_hi : reel.title_en;

      const tagEl = document.getElementById('prBannerTag');
      if (tagEl) tagEl.innerText = isHi ? reel.tag_hi : reel.tag_en;

      const descEl = document.getElementById('prReelDesc');
      if (descEl) descEl.innerText = isHi ? reel.desc_hi : reel.desc_en;

      const actBtn = document.getElementById('prReelActionBtn');
      if (actBtn) actBtn.href = reel.url;

      const btnTextEl = document.getElementById('prReelBtnText');
      if (btnTextEl) btnTextEl.innerText = isHi ? reel.btn_text_hi : reel.btn_text_en;

      const liveBadge = document.getElementById('prLiveBadge');
      if (liveBadge) liveBadge.innerText = isHi ? '🎬 लाइव रील' : '🎬 Live Reel';

      const fsBtnText = document.getElementById('prFsBtnText');
      if (fsBtnText) fsBtnText.innerText = isHi ? 'फुलस्क्रीन' : 'Fullscreen';

      const tapSoundText = document.getElementById('prTapSoundText');
      if (tapSoundText) tapSoundText.innerText = isHi ? 'आवाज़ चालू करें' : 'Tap for Sound';

      this.updateAudioUI();
    },

    nextReel: function () {
      this.playReel(this.currentIndex + 1, true);
    },

    prevReel: function () {
      this.playReel(this.currentIndex - 1, true);
    },

    togglePlayPause: function () {
      const vid = document.getElementById('prMainVideo');
      if (!vid) return;
      if (vid.paused) {
        vid.play();
        this.isPlaying = true;
      } else {
        vid.pause();
        this.isPlaying = false;
      }
      this.updatePlayPauseUI();
    },

    updatePlayPauseUI: function () {
      const icon = document.getElementById('prPlayPauseBtn');
      const centerBtn = document.getElementById('prCenterPlayBtn');
      if (this.isPlaying) {
        if (icon) icon.innerText = '⏸';
        if (centerBtn) centerBtn.style.display = 'none';
      } else {
        if (icon) icon.innerText = '▶';
        if (centerBtn) centerBtn.style.display = 'flex';
      }
    },

    toggleAudio: function () {
      this.isMuted = !this.isMuted;
      const vid = document.getElementById('prMainVideo');
      if (vid) {
        vid.muted = this.isMuted;
        if (!this.isMuted) {
          vid.volume = 1.0;
          vid.play().catch(() => {});
          const tapBtn = document.getElementById('prTapToUnmuteBtn');
          if (tapBtn) tapBtn.style.display = 'none';
        }
      }
      this.updateAudioUI();
    },

    unmuteNow: function (e) {
      if (e) e.stopPropagation();
      this.isMuted = false;
      const vid = document.getElementById('prMainVideo');
      if (vid) {
        vid.muted = false;
        vid.volume = 1.0;
        vid.play().catch(() => {});
      }
      const tapBtn = document.getElementById('prTapToUnmuteBtn');
      if (tapBtn) tapBtn.style.display = 'none';
      this.updateAudioUI();
    },

    updateAudioUI: function () {
      const isHi = this.currentLang === 'hin';
      const icon = document.getElementById('prAudioIcon');
      const text = document.getElementById('prAudioText');
      if (this.isMuted) {
        if (icon) icon.innerText = '🔇';
        if (text) text.innerText = isHi ? 'म्यूट' : 'Muted';
      } else {
        if (icon) icon.innerText = '🔊';
        if (text) text.innerText = isHi ? 'आवाज़' : 'Sound';
      }
    },

    openFullscreen: function () {
      const modal = document.getElementById('prFullscreenModal');
      const fsVid = document.getElementById('prFsVideo');
      const mainVid = document.getElementById('prMainVideo');
      if (!modal || !fsVid) return;

      modal.style.display = 'flex';
      fsVid.src = mainVid ? mainVid.src : this.reels[this.currentIndex].video_src;
      fsVid.currentTime = mainVid ? mainVid.currentTime : 0;
      fsVid.muted = this.isMuted;
      fsVid.play().catch(() => {});

      if (modal.requestFullscreen) {
        modal.requestFullscreen().catch(() => {});
      }
    },

    closeFullscreen: function () {
      const modal = document.getElementById('prFullscreenModal');
      const fsVid = document.getElementById('prFsVideo');
      const mainVid = document.getElementById('prMainVideo');
      if (modal) modal.style.display = 'none';
      if (fsVid) {
        if (mainVid) mainVid.currentTime = fsVid.currentTime;
        fsVid.pause();
      }
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    },

    attachGlobalGestureListeners: function () {
      const onFirstGesture = (e) => {
        if (e && e.target && e.target.closest('#prAudioBtn')) {
          return;
        }
        if (this.isMuted && !this.userInteracted) {
          this.userInteracted = true;
          this.isMuted = false;
          const vid = document.getElementById('prMainVideo');
          if (vid) {
            vid.muted = false;
            vid.volume = 1.0;
          }
          this.updateAudioUI();
          const tapBtn = document.getElementById('prTapToUnmuteBtn');
          if (tapBtn) tapBtn.style.display = 'none';
        }
        ['click', 'touchstart', 'keydown'].forEach(ev => {
          window.removeEventListener(ev, onFirstGesture, true);
        });
      };
      ['click', 'touchstart', 'keydown'].forEach(ev => {
        window.addEventListener(ev, onFirstGesture, { once: true, capture: true, passive: true });
      });
    }
  };

  window.PlayReels = PlayReels;
})(window);
