/**
 * Sadahaq Short Reel Player & Unified Content Service
 * Features:
 * - Content organization by category (Festivals, Citizen Rights, Marketing Anthems, Merchant Stories, Forces Tribute, NGO)
 * - Modern 9:16 Shorts/Reels vertical player
 * - Touch finger swipe: top-to-bottom (previous) & bottom-to-top (next)
 * - Desktop mousewheel scroll & keyboard navigation (Up/Down arrows, Space)
 * - Systems playing all automatically (seamless continuous autoplay loop onended)
 * - Admin Reel Management: Add & Remove reels with live PostgreSQL persistence
 * - Strict Sadahaq UI Palette: Warm Cream, Gold, Warm Brown, Terracotta, Forest Green
 */

(function(window) {
  'use strict';

  const SadahaqReels = {
    reels: [],
    filteredReels: [],
    categories: [],
    categoryMeta: {},
    availableVideos: [],
    currentIndex: 0,
    currentCategory: 'all',
    searchQuery: '',
    isMuted: true,
    isPlaying: true,
    isAutoplay: true,
    lastScrollTime: 0,
    touchStartY: 0,
    touchEndY: 0,
    minSwipeDistance: 45,

    async init() {
      await Promise.all([
        this.fetchCategories(),
        this.fetchReels(),
        this.fetchAvailableVideos()
      ]);

      this.renderCategoryTabs();
      this.bindGestureListeners();
      this.bindVideoEvents();
      this.loadReel(0, true);
      this.renderReelShelf();
    },

    async fetchCategories() {
      try {
        const res = await fetch('/api/reels/categories');
        const data = await res.json();
        if (data.status === 'success') {
          this.categories = data.categories || [];
          this.categoryMeta = data.meta || {};
        }
      } catch (err) {
        console.warn('Error fetching categories:', err);
      }
    },

    async fetchReels() {
      try {
        const res = await fetch('/api/reels');
        const data = await res.json();
        if (data.status === 'success' && data.reels) {
          this.reels = data.reels;
          this.filterReels();
        }
      } catch (err) {
        console.warn('Error fetching reels:', err);
      }
    },

    async fetchAvailableVideos() {
      try {
        const res = await fetch('/api/reels/available-videos');
        const data = await res.json();
        if (data.status === 'success') {
          this.availableVideos = data.videos || [];
          this.populateServerVideosDropdown();
        }
      } catch (err) {
        console.warn('Error fetching available videos:', err);
      }
    },

    filterReels() {
      let list = [...this.reels];

      if (this.currentCategory !== 'all') {
        if (this.currentCategory === 'festivals') {
          const festKeys = ['saathi_festivals', 'diwali_festival', 'diwali_reels', 'diwali_chhath', 'diwali26', 'diwali26_user', 'festival_promo', 'festive_celebrations'];
          list = list.filter(r => festKeys.includes(r.category));
        } else if (this.currentCategory === 'citizen_anthems') {
          const citKeys = ['citizen_anthems', 'anthem', 'state_govt', 'pm_crpf_forces'];
          list = list.filter(r => citKeys.includes(r.category));
        } else if (this.currentCategory === 'marketing_anthems') {
          list = list.filter(r => r.category === 'marketing_anthems' || r.category === 'corporate');
        } else if (this.currentCategory === 'merchant_stories') {
          list = list.filter(r => r.category === 'merchant_stories' || r.category === 'food' || r.category === 'corporate');
        } else {
          list = list.filter(r => r.category === this.currentCategory);
        }
      }

      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        list = list.filter(r => 
          (r.title_en && r.title_en.toLowerCase().includes(q)) ||
          (r.title_hi && r.title_hi.toLowerCase().includes(q)) ||
          (r.desc_en && r.desc_en.toLowerCase().includes(q)) ||
          (r.desc_hi && r.desc_hi.toLowerCase().includes(q)) ||
          (r.tag_en && r.tag_en.toLowerCase().includes(q)) ||
          (r.tag_hi && r.tag_hi.toLowerCase().includes(q))
        );
      }

      this.filteredReels = list;
      if (this.currentIndex >= this.filteredReels.length) {
        this.currentIndex = 0;
      }
    },

    setCategory(catKey) {
      this.currentCategory = catKey;
      this.filterReels();
      this.renderCategoryTabs();
      this.loadReel(0, true);
      this.renderReelShelf();
    },

    onSearch(event) {
      this.searchQuery = (event.target.value || '').trim();
      this.filterReels();
      this.loadReel(0, true);
      this.renderReelShelf();
    },

    renderCategoryTabs() {
      const container = document.getElementById('reelCategoryTabs');
      if (!container) return;

      const tabs = [
        { id: 'all', label: 'All Content', icon: '🎬', count: this.reels.length },
        { id: 'festivals', label: 'Festivals & Saathi', icon: '🪔', count: this.getCategoryCount('festivals') },
        { id: 'citizen_anthems', label: 'Citizen Rights', icon: '🦁', count: this.getCategoryCount('citizen_anthems') },
        { id: 'marketing_anthems', label: 'Rock Anthems', icon: '🎸', count: this.getCategoryCount('marketing_anthems') },
        { id: 'merchant_stories', label: 'Merchant Stories', icon: '🏪', count: this.getCategoryCount('merchant_stories') },
        { id: 'pm_crpf_forces', label: 'Forces Tribute', icon: '🛡️', count: this.getCategoryCount('pm_crpf_forces') },
        { id: 'ngo_celebrations', label: 'Social & NGO', icon: '🤝', count: this.getCategoryCount('ngo_celebrations') }
      ];

      container.innerHTML = tabs.map(tab => {
        const isActive = this.currentCategory === tab.id;
        const activeClass = isActive 
          ? 'bg-gradient-to-r from-[#D4AF37] to-[#C85A32] text-[#2C1810] font-black border-[#D4AF37] shadow-lg shadow-[#D4AF37]/20 scale-[1.02]' 
          : 'bg-[#1F120B] text-[#FFF8F0]/80 border-[#D4AF37]/30 hover:border-[#D4AF37] hover:text-[#FFF8F0]';
        const badgeBg = isActive ? 'bg-[#2C1810] text-[#D4AF37]' : 'bg-[#D4AF37]/20 text-[#D4AF37]';

        return `
          <button type="button" onclick="SadahaqReels.setCategory('${tab.id}')" class="px-3.5 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeClass}">
            <span>${tab.icon}</span>
            <span>${tab.label}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${badgeBg}">${tab.count}</span>
          </button>
        `;
      }).join('');
    },

    getCategoryCount(catKey) {
      if (catKey === 'festivals') {
        const festKeys = ['saathi_festivals', 'diwali_festival', 'diwali_reels', 'diwali_chhath', 'diwali26', 'diwali26_user', 'festival_promo', 'festive_celebrations'];
        return this.reels.filter(r => festKeys.includes(r.category)).length;
      }
      if (catKey === 'citizen_anthems') {
        const citKeys = ['citizen_anthems', 'anthem', 'state_govt', 'pm_crpf_forces'];
        return this.reels.filter(r => citKeys.includes(r.category)).length;
      }
      if (catKey === 'marketing_anthems') {
        return this.reels.filter(r => r.category === 'marketing_anthems' || r.category === 'corporate').length;
      }
      if (catKey === 'merchant_stories') {
        return this.reels.filter(r => r.category === 'merchant_stories' || r.category === 'food' || r.category === 'corporate').length;
      }
      return this.reels.filter(r => r.category === catKey).length;
    },

    loadReel(index, shouldAutoplay = true) {
      if (this.filteredReels.length === 0) {
        this.displayEmptyState();
        return;
      }

      if (index < 0) {
        this.currentIndex = this.filteredReels.length - 1;
      } else if (index >= this.filteredReels.length) {
        this.currentIndex = 0;
      } else {
        this.currentIndex = index;
      }

      const reel = this.filteredReels[this.currentIndex];
      const videoEl = document.getElementById('reelVideoPlayer');
      if (!videoEl) return;

      // Update text details
      const titleEl = document.getElementById('reelTitle');
      if (titleEl) titleEl.textContent = reel.title_hi || reel.title_en;

      const descEl = document.getElementById('reelDesc');
      if (descEl) descEl.textContent = reel.desc_hi || reel.desc_en || '';

      const tagEl = document.getElementById('reelTag');
      if (tagEl) tagEl.textContent = reel.tag_hi || reel.tag_en || 'Reel';

      const catBadge = document.getElementById('reelCategoryBadge');
      if (catBadge) catBadge.textContent = this.formatCategoryName(reel.category);

      const counterBadge = document.getElementById('reelCounterBadge');
      if (counterBadge) counterBadge.textContent = `${this.currentIndex + 1} / ${this.filteredReels.length}`;

      const likeCountEl = document.getElementById('reelLikeCount');
      if (likeCountEl) likeCountEl.textContent = reel.likes_count || 0;

      const ctaBtn = document.getElementById('reelCtaBtn');
      if (ctaBtn) {
        ctaBtn.href = reel.cta_url || '#';
        ctaBtn.textContent = reel.cta_text_hi || reel.cta_text_en || 'Explore';
      }

      const downloadBtn = document.getElementById('reelDownloadBtn');
      if (downloadBtn) {
        downloadBtn.href = reel.video_url;
      }

      // Update video source
      videoEl.pause();
      videoEl.src = reel.video_url;
      videoEl.muted = this.isMuted;
      videoEl.currentTime = 0;

      if (shouldAutoplay && this.isPlaying) {
        videoEl.play().catch(err => {
          // Auto-play was prevented (browser policy), ensure muted
          videoEl.muted = true;
          this.isMuted = true;
          this.updateAudioButtonUI();
          videoEl.play().catch(() => {});
        });
      }

      this.highlightActiveShelfCard();
      this.trackReelImpression(reel.id);
    },

    formatCategoryName(cat) {
      const map = {
        'saathi_festivals': '🪔 साथी महापर्व',
        'diwali_festival': '🪔 दीपोत्सव विशेष',
        'diwali_chhath': '🌾 छठ महापर्व',
        'festive_celebrations': '✨ उत्सव विशेष',
        'citizen_anthems': '🦁 साद्दाहक एंथम',
        'marketing_anthems': '🎸 रॉक एंथम',
        'merchant_stories': '🏪 व्यापारी गाथा',
        'pm_crpf_forces': '🛡️ जवान सम्मान',
        'ngo_celebrations': '🤝 सामाजिक उत्सव',
        'food': '🍕 फूड व कैफे',
        'general': '🎬 विशेष रील'
      };
      return map[cat] || `🎬 ${cat}`;
    },

    playNext() {
      this.showSwipeTransitionIndicator('up');
      const nextIndex = (this.currentIndex + 1) % this.filteredReels.length;
      this.loadReel(nextIndex, true);
    },

    playPrev() {
      this.showSwipeTransitionIndicator('down');
      const prevIndex = (this.currentIndex - 1 + this.filteredReels.length) % this.filteredReels.length;
      this.loadReel(prevIndex, true);
    },

    togglePlayPause() {
      const videoEl = document.getElementById('reelVideoPlayer');
      if (!videoEl) return;

      const playIcon = document.getElementById('reelCenterPlayIcon');

      if (videoEl.paused) {
        videoEl.play().then(() => {
          this.isPlaying = true;
          if (playIcon) this.flashIcon(playIcon, 'fa-play');
        }).catch(() => {});
      } else {
        videoEl.pause();
        this.isPlaying = false;
        if (playIcon) this.flashIcon(playIcon, 'fa-pause');
      }
      this.updatePlayPauseUI();
    },

    flashIcon(el, iconClass) {
      el.className = `fa-solid ${iconClass} text-4xl text-[#FFF8F0] drop-shadow-lg`;
      const wrapper = document.getElementById('reelCenterOverlay');
      if (wrapper) {
        wrapper.classList.remove('opacity-0');
        wrapper.classList.add('opacity-100');
        setTimeout(() => {
          wrapper.classList.remove('opacity-100');
          wrapper.classList.add('opacity-0');
        }, 500);
      }
    },

    toggleAudio() {
      this.isMuted = !this.isMuted;
      const videoEl = document.getElementById('reelVideoPlayer');
      if (videoEl) videoEl.muted = this.isMuted;
      this.updateAudioButtonUI();
    },

    updateAudioButtonUI() {
      const audioIcon = document.getElementById('reelAudioIcon');
      const audioText = document.getElementById('reelAudioText');
      if (audioIcon) {
        audioIcon.className = this.isMuted ? 'fa-solid fa-volume-xmark text-sm' : 'fa-solid fa-volume-high text-sm';
      }
      if (audioText) {
        audioText.textContent = this.isMuted ? 'Muted' : 'Sound ON';
      }
      const soundBanner = document.getElementById('reelUnmuteBanner');
      if (soundBanner) {
        soundBanner.style.display = this.isMuted ? 'flex' : 'none';
      }
    },

    toggleAutoplay() {
      this.isAutoplay = !this.isAutoplay;
      const autoBadge = document.getElementById('reelAutoplayBadge');
      if (autoBadge) {
        if (this.isAutoplay) {
          autoBadge.className = 'px-2.5 py-1 rounded-full bg-[#197D09]/30 border border-[#197D09]/60 text-[#FFF8F0] text-[10px] font-bold flex items-center gap-1.5 cursor-pointer';
          autoBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-[#197D09] animate-ping"></span><span>Autoplay: ON</span>';
        } else {
          autoBadge.className = 'px-2.5 py-1 rounded-full bg-[#2C1810]/70 border border-[#D4AF37]/30 text-[#FFF8F0]/70 text-[10px] font-bold flex items-center gap-1.5 cursor-pointer';
          autoBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-[#C85A32]"></span><span>Autoplay: OFF</span>';
        }
      }
    },

    updatePlayPauseUI() {
      const btn = document.getElementById('reelBottomPlayBtn');
      if (btn) {
        btn.innerHTML = this.isPlaying ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
      }
    },

    bindGestureListeners() {
      const viewport = document.getElementById('reelSwipeViewport');
      if (!viewport) return;

      // 1. Touch gestures for finger swipe up & down
      viewport.addEventListener('touchstart', (e) => {
        this.touchStartY = e.touches[0].clientY;
        this.touchEndY = e.touches[0].clientY;
      }, { passive: true });

      viewport.addEventListener('touchmove', (e) => {
        this.touchEndY = e.touches[0].clientY;
      }, { passive: true });

      viewport.addEventListener('touchend', () => {
        const diff = this.touchStartY - this.touchEndY;
        if (Math.abs(diff) > this.minSwipeDistance) {
          if (diff > 0) {
            // Swipe UP -> Next reel
            this.playNext();
          } else {
            // Swipe DOWN -> Previous reel
            this.playPrev();
          }
        }
      }, { passive: true });

      // 2. Mousewheel scrolling with debounce
      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        const now = Date.now();
        if (now - this.lastScrollTime < 450) return; // debounce to avoid rapid flipping
        this.lastScrollTime = now;

        if (e.deltaY > 15) {
          this.playNext();
        } else if (e.deltaY < -15) {
          this.playPrev();
        }
      }, { passive: false });

      // 3. Keyboard navigation
      window.addEventListener('keydown', (e) => {
        // Do not intercept if user is typing in form inputs
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

        if (e.key === 'ArrowDown' || e.key === 'j') {
          e.preventDefault();
          this.playNext();
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          e.preventDefault();
          this.playPrev();
        } else if (e.key === ' ' && e.target === document.body) {
          e.preventDefault();
          this.togglePlayPause();
        } else if (e.key === 'm' || e.key === 'M') {
          this.toggleAudio();
        }
      });
    },

    bindVideoEvents() {
      const videoEl = document.getElementById('reelVideoPlayer');
      if (!videoEl) return;

      // Automatic playback advance when reel ends
      videoEl.onended = () => {
        if (this.isAutoplay) {
          this.playNext();
        }
      };

      // Progress bar updates
      videoEl.ontimeupdate = () => {
        const bar = document.getElementById('reelProgressFill');
        if (bar && videoEl.duration) {
          const pct = (videoEl.currentTime / videoEl.duration) * 100;
          bar.style.width = pct + '%';
        }
      };
    },

    showSwipeTransitionIndicator(direction) {
      const indicator = document.getElementById('reelSwipeIndicator');
      if (!indicator) return;

      indicator.innerHTML = direction === 'up' 
        ? '<i class="fa-solid fa-arrow-up text-[#D4AF37] animate-bounce"></i>'
        : '<i class="fa-solid fa-arrow-down text-[#D4AF37] animate-bounce"></i>';

      indicator.classList.remove('opacity-0');
      indicator.classList.add('opacity-100');
      setTimeout(() => {
        indicator.classList.remove('opacity-100');
        indicator.classList.add('opacity-0');
      }, 350);
    },

    renderReelShelf() {
      const container = document.getElementById('reelShelfTrack');
      if (!container) return;

      if (this.filteredReels.length === 0) {
        container.innerHTML = `
          <div class="col-span-full p-8 text-center bg-[#1F120B] rounded-2xl border border-[#D4AF37]/20 text-[#FFF8F0]/70 text-xs">
            इस श्रेणी में कोई रील उपलब्ध नहीं है।
          </div>
        `;
        return;
      }

      container.innerHTML = this.filteredReels.map((reel, idx) => {
        const isCurrent = idx === this.currentIndex;
        const activeBorder = isCurrent 
          ? 'border-[#D4AF37] ring-2 ring-[#D4AF37] bg-[#2C1810]' 
          : 'border-[#D4AF37]/30 hover:border-[#D4AF37]/70 bg-[#1F120B]';

        return `
          <div id="shelfCard_${idx}" onclick="SadahaqReels.loadReel(${idx}, true)" class="shelf-card cursor-pointer p-3 rounded-2xl border ${activeBorder} transition-all flex items-center gap-3 group">
            <div class="w-12 h-16 rounded-xl bg-black/60 overflow-hidden flex-shrink-0 relative border border-[#D4AF37]/20 flex items-center justify-center">
              <span class="text-[#D4AF37] text-lg font-black">${isCurrent ? '▶' : (idx + 1)}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-1 mb-0.5">
                <span class="text-[10px] font-bold text-[#D4AF37] truncate">${this.formatCategoryName(reel.category)}</span>
                <span class="text-[9px] font-mono text-[#F5EDE0]/60">${reel.duration_seconds || 60}s</span>
              </div>
              <h5 class="text-xs font-bold text-[#FFF8F0] truncate group-hover:text-[#D4AF37] transition">
                ${reel.title_hi || reel.title_en}
              </h5>
              <p class="text-[10px] text-[#F5EDE0]/70 truncate mt-0.5">
                ${reel.desc_hi || reel.desc_en || ''}
              </p>
            </div>
          </div>
        `;
      }).join('');
    },

    highlightActiveShelfCard() {
      document.querySelectorAll('.shelf-card').forEach((c, idx) => {
        if (idx === this.currentIndex) {
          c.classList.remove('border-[#D4AF37]/30', 'bg-[#1F120B]');
          c.classList.add('border-[#D4AF37]', 'ring-2', 'ring-[#D4AF37]', 'bg-[#2C1810]');
          c.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        } else {
          c.classList.remove('border-[#D4AF37]', 'ring-2', 'ring-[#D4AF37]', 'bg-[#2C1810]');
          c.classList.add('border-[#D4AF37]/30', 'bg-[#1F120B]');
        }
      });
    },

    async likeCurrentReel() {
      if (this.filteredReels.length === 0) return;
      const reel = this.filteredReels[this.currentIndex];
      try {
        const res = await fetch(`/api/reels/${reel.id}/like`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') {
          reel.likes_count = data.likes_count;
          const countEl = document.getElementById('reelLikeCount');
          if (countEl) countEl.textContent = data.likes_count;
        }
      } catch (err) {
        reel.likes_count = (reel.likes_count || 0) + 1;
        const countEl = document.getElementById('reelLikeCount');
        if (countEl) countEl.textContent = reel.likes_count;
      }
    },

    shareOnWhatsApp() {
      if (this.filteredReels.length === 0) return;
      const reel = this.filteredReels[this.currentIndex];
      const title = reel.title_hi || reel.title_en;
      const text = `🦁 *साद्दाहक विज्ञापन एवं रील्स मंच*\n🎬 *${title}*\n\n▶️ रील देखें: https://reels.sadahaq.org/#sadahaq-reel-player`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    },

    async trackReelImpression(reelId) {
      try {
        await fetch('/api/reels/track-view', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reel_id: reelId,
            app_origin: 'reels.sadahaq.org',
            action_type: 'view'
          })
        });
      } catch (err) {}
    },

    // =========================================================================
    // ADMIN REELS MANAGEMENT MODAL (ADD & REMOVE REELS)
    // =========================================================================

    openAdminModal() {
      const modal = document.getElementById('reelAdminModal');
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        this.renderAdminReelsList();
        this.populateServerVideosDropdown();
      }
    },

    closeAdminModal() {
      const modal = document.getElementById('reelAdminModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    },

    switchAdminTab(tab) {
      const btnList = document.getElementById('adminTabBtnList');
      const btnAdd = document.getElementById('adminTabBtnAdd');
      const paneList = document.getElementById('adminPaneList');
      const paneAdd = document.getElementById('adminPaneAdd');

      if (tab === 'list') {
        btnList.className = 'px-4 py-2 rounded-xl bg-[#D4AF37] text-[#2C1810] font-black text-xs shadow';
        btnAdd.className = 'px-4 py-2 rounded-xl bg-[#2C1810] text-[#FFF8F0]/70 hover:text-[#FFF8F0] font-bold text-xs border border-[#D4AF37]/30';
        paneList.classList.remove('hidden');
        paneAdd.classList.add('hidden');
        this.renderAdminReelsList();
      } else {
        btnAdd.className = 'px-4 py-2 rounded-xl bg-[#D4AF37] text-[#2C1810] font-black text-xs shadow';
        btnList.className = 'px-4 py-2 rounded-xl bg-[#2C1810] text-[#FFF8F0]/70 hover:text-[#FFF8F0] font-bold text-xs border border-[#D4AF37]/30';
        paneAdd.classList.remove('hidden');
        paneList.classList.add('hidden');
      }
    },

    populateServerVideosDropdown() {
      const select = document.getElementById('adminVideoSelect');
      if (!select) return;

      select.innerHTML = '<option value="">-- सर्वर पर उपलब्ध MP4 वीडियो चुनें --</option>' +
        this.availableVideos.map(v => `
          <option value="${v.url}" data-label="${v.label}">
            ${v.label} (${v.size_mb} MB) - ${v.rel_path}
          </option>
        `).join('');
    },

    onAdminVideoSelectChange() {
      const select = document.getElementById('adminVideoSelect');
      const urlInput = document.getElementById('adminVideoUrl');
      const titleEnInput = document.getElementById('adminTitleEn');
      const titleHiInput = document.getElementById('adminTitleHi');

      if (select && select.value) {
        if (urlInput) urlInput.value = select.value;
        const selectedOpt = select.options[select.selectedIndex];
        const label = selectedOpt.dataset.label || '';
        if (titleEnInput && !titleEnInput.value) titleEnInput.value = label;
        if (titleHiInput && !titleHiInput.value) titleHiInput.value = label;
      }
    },

    async renderAdminReelsList() {
      const listContainer = document.getElementById('adminReelsContainer');
      const countEl = document.getElementById('adminTotalReelsCount');
      if (!listContainer) return;

      listContainer.innerHTML = '<div class="p-6 text-center text-xs text-[#D4AF37]"><i class="fa-solid fa-spinner fa-spin mr-2"></i>रील्स लोड हो रही हैं...</div>';

      try {
        const res = await fetch('/api/reels?all_status=true');
        const data = await res.json();
        const allReels = data.reels || [];

        if (countEl) countEl.textContent = allReels.length;

        if (allReels.length === 0) {
          listContainer.innerHTML = '<div class="p-6 text-center text-xs text-[#FFF8F0]/70">लाइब्रेरी में कोई रील उपलब्ध नहीं है।</div>';
          return;
        }

        listContainer.innerHTML = allReels.map(r => `
          <div class="p-3 rounded-2xl bg-[#1F120B] border border-[#D4AF37]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <div class="w-10 h-14 rounded-lg bg-black/80 flex items-center justify-center text-[#D4AF37] font-bold text-xs flex-shrink-0">
                🎬
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] text-[9px] font-black uppercase">
                    ${r.category}
                  </span>
                  <span class="text-[9px] text-[#F5EDE0]/60 font-mono">ID: ${r.id}</span>
                  ${r.is_active ? '<span class="text-[9px] text-[#197D09] font-bold">● Active</span>' : '<span class="text-[9px] text-[#C85A32] font-bold">● Inactive</span>'}
                </div>
                <h5 class="text-xs font-bold text-[#FFF8F0] truncate">${r.title_hi || r.title_en}</h5>
                <p class="text-[10px] text-[#D4AF37] truncate">${r.video_url}</p>
              </div>
            </div>

            <div class="flex items-center gap-2 self-end sm:self-center">
              <button type="button" onclick="SadahaqReels.toggleReelActive('${r.id}')" class="px-2.5 py-1.5 rounded-xl border border-[#D4AF37]/40 text-[10px] font-bold text-[#FFF8F0] hover:bg-[#D4AF37]/20 transition" title="Toggle status">
                ${r.is_active ? 'निष्क्रिय करें' : 'सक्रिय करें'}
              </button>
              <button type="button" onclick="SadahaqReels.deleteReel('${r.id}')" class="px-2.5 py-1.5 rounded-xl bg-[#C85A32]/20 hover:bg-[#C85A32]/40 border border-[#C85A32]/50 text-[10px] font-bold text-rose-300 transition flex items-center gap-1" title="Delete from Database">
                <i class="fa-solid fa-trash-can text-rose-400"></i>
                <span>हटाएँ (Delete)</span>
              </button>
            </div>
          </div>
        `).join('');
      } catch (err) {
        listContainer.innerHTML = '<div class="p-4 text-center text-xs text-rose-400">डेटा लोड करने में विफल।</div>';
      }
    },

    async handleCreateReelForm(e) {
      if (e && e.preventDefault) e.preventDefault();
      const statusAlert = document.getElementById('adminFormAlert');
      const submitBtn = document.getElementById('adminSubmitBtn');

      const payload = {
        title_hi: document.getElementById('adminTitleHi').value.trim(),
        title_en: document.getElementById('adminTitleEn').value.trim(),
        video_url: document.getElementById('adminVideoUrl').value.trim(),
        category: document.getElementById('adminCategory').value,
        tag_hi: document.getElementById('adminTagHi').value.trim() || 'विशेष',
        tag_en: document.getElementById('adminTagEn').value.trim() || 'Special',
        desc_hi: document.getElementById('adminDescHi').value.trim() || '',
        desc_en: document.getElementById('adminDescEn').value.trim() || '',
        cta_text_hi: document.getElementById('adminCtaTextHi').value.trim() || 'देखें',
        cta_text_en: document.getElementById('adminCtaTextEn').value.trim() || 'Explore',
        cta_url: document.getElementById('adminCtaUrl').value.trim() || 'http://reels.sadahaq.org/',
        duration_seconds: parseFloat(document.getElementById('adminDuration').value) || 60.0
      };

      if (!payload.video_url || !payload.title_en) {
        alert('कृपया वीडियो URL और शीर्षक अवश्य भरें।');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i> जोड़ा जा रहा है...';
      }

      try {
        const res = await fetch('/api/reels/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.status === 'success') {
          if (statusAlert) {
            statusAlert.classList.remove('hidden');
            statusAlert.className = 'p-3 rounded-xl bg-[#197D09]/30 border border-[#197D09]/60 text-[#FFF8F0] text-xs font-bold block mb-4';
            statusAlert.textContent = '✓ नई रील सफलतापूर्वक डेटाबेस में जोड़ दी गई है!';
          }
          document.getElementById('adminNewReelForm').reset();
          await this.fetchReels();
          await this.fetchCategories();
          this.renderCategoryTabs();
          this.renderReelShelf();
          this.renderAdminReelsList();
        } else {
          throw new Error(data.detail || 'Failed');
        }
      } catch (err) {
        if (statusAlert) {
          statusAlert.classList.remove('hidden');
          statusAlert.className = 'p-3 rounded-xl bg-[#C85A32]/30 border border-[#C85A32]/60 text-[#FFF8F0] text-xs font-bold block mb-4';
          statusAlert.textContent = '❌ रील जोड़ने में त्रुटि हुई: ' + err.message;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up mr-1.5"></i> रील सुरक्षित करें व लाइब्रेरी में जोड़ें';
        }
      }
    },

    async deleteReel(reelId) {
      if (!confirm(`क्या आप वाकई रील "${reelId}" को डेटाबेस से स्थायी रूप से हटाना चाहते हैं?`)) {
        return;
      }

      try {
        const res = await fetch(`/api/reels/${reelId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.status === 'success') {
          await this.fetchReels();
          await this.fetchCategories();
          this.renderCategoryTabs();
          this.renderReelShelf();
          this.renderAdminReelsList();
          this.loadReel(0, true);
        } else {
          alert('हटाने में समस्या आई: ' + (data.detail || 'त्रुटि'));
        }
      } catch (err) {
        alert('त्रुटि: ' + err.message);
      }
    },

    async toggleReelActive(reelId) {
      try {
        const res = await fetch(`/api/reels/${reelId}/toggle`, { method: 'POST' });
        const data = await res.json();
        if (data.status === 'success') {
          await this.fetchReels();
          await this.fetchCategories();
          this.renderCategoryTabs();
          this.renderReelShelf();
          this.renderAdminReelsList();
        }
      } catch (err) {
        alert('त्रुटि: ' + err.message);
      }
    },

    displayEmptyState() {
      const titleEl = document.getElementById('reelTitle');
      if (titleEl) titleEl.textContent = 'कोई रील उपलब्ध नहीं है';
      const descEl = document.getElementById('reelDesc');
      if (descEl) descEl.textContent = 'कृपया अन्य श्रेणी चुनें अथवा एडमिन पैनल से नई रील जोड़ें।';
    }
  };

  window.SadahaqReels = SadahaqReels;

  document.addEventListener('DOMContentLoaded', () => {
    SadahaqReels.init();
  });

})(window);