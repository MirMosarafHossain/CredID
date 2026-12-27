    // Generic Public Demo State
    let accounts = [
      { id: 'linkedin', name: 'LinkedIn', enabled: true, url: 'https://linkedin.com/in/yourname' },
      { id: 'github', name: 'GitHub', enabled: true, url: 'https://github.com/yourusername' },
      { id: 'credly', name: 'Credly Badges', enabled: true, url: 'https://credly.com/users/yourname' },
      { id: 'unstop', name: 'Unstop', enabled: true, url: 'https://unstop.com/' },
      { id: 'coursera', name: 'Coursera', enabled: false, url: 'https://coursera.org/' },
      { id: 'leetcode', name: 'LeetCode', enabled: false, url: 'https://leetcode.com/' }
    ];

    let certificates = [
      { title: 'Full-Stack Web Development', issuer: 'Coursera', date: 'Dec 2026' },
      { title: 'Data Analytics Professional Certificate', issuer: 'Google', date: 'Aug 2026' },
      { title: 'Cloud Foundations Badge', issuer: 'AWS / Google Cloud', date: 'May 2026' }
    ];

    let qrInstance = null;

    // Escape user-provided text before placing it inside HTML templates.
    function escapeHTML(value) {
      return String(value ?? '').replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[char]);
    }

    const STORAGE_KEY = 'credid.profile.v1';
    function saveAppState() {
      try {
        const fields = ['in-name','in-role','in-college','in-status','in-email','in-location','in-bio','in-url'];
        const profile = {};
        fields.forEach((id) => profile[id] = document.getElementById(id)?.value ?? '');
        profile.emailPublic = document.getElementById('priv-email').checked;
        profile.locationPublic = document.getElementById('priv-location').checked;
        profile.photo = document.getElementById('card-photo').src.startsWith('data:') ? document.getElementById('card-photo').src : '';
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, accounts, certificates }));
      } catch (error) {
        console.warn('CredID could not save data in this browser:', error);
        showToast('Could not save locally. Your browser storage may be full.');
      }
    }

    function loadAppState() {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return;
        if (Array.isArray(saved.accounts)) accounts = saved.accounts;
        if (Array.isArray(saved.certificates)) certificates = saved.certificates;
        const profile = saved.profile || {};
        Object.entries(profile).forEach(([id, value]) => {
          const element = document.getElementById(id);
          if (element && typeof value === 'string') element.value = value;
        });
        if (typeof profile.emailPublic === 'boolean') document.getElementById('priv-email').checked = profile.emailPublic;
        if (typeof profile.locationPublic === 'boolean') document.getElementById('priv-location').checked = profile.locationPublic;
        if (typeof profile.photo === 'string' && profile.photo.startsWith('data:image/')) {
          ['form-photo-preview','card-photo','pub-photo'].forEach((id) => document.getElementById(id).src = profile.photo);
        }
      } catch (error) {
        console.warn('CredID saved data could not be loaded:', error);
      }
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toast-text').textContent = msg;
      toast.classList.remove('hidden');
      setTimeout(() => toast.classList.add('hidden'), 2400);
    }

    function toggleFlip() {
      document.getElementById('id-card-inner').classList.toggle('is-flipped');
    }

    function switchView(view) {
      const builder = document.getElementById('view-builder');
      const pub = document.getElementById('view-public');
      const btnB = document.getElementById('btn-mode-builder');
      const btnP = document.getElementById('btn-mode-public');

      if (view === 'builder') {
        builder.classList.remove('hidden');
        pub.classList.add('hidden');
        btnB.className = 'px-4 py-1.5 rounded-full text-xs font-semibold transition-all bg-blue-600 text-white shadow-sm cursor-pointer';
        btnP.className = 'px-4 py-1.5 rounded-full text-xs font-semibold transition-all text-slate-600 hover:text-slate-900 cursor-pointer';
      } else {
        builder.classList.add('hidden');
        pub.classList.remove('hidden');
        btnP.className = 'px-4 py-1.5 rounded-full text-xs font-semibold transition-all bg-blue-600 text-white shadow-sm cursor-pointer';
        btnB.className = 'px-4 py-1.5 rounded-full text-xs font-semibold transition-all text-slate-600 hover:text-slate-900 cursor-pointer';
        updateLive();
      }
    }

    function switchTab(tab) {
      ['profile', 'accounts', 'certs'].forEach((t) => {
        const panel = document.getElementById('panel-' + t);
        const btn = document.getElementById('tab-' + t);
        if (t === tab) {
          panel.classList.remove('hidden');
          btn.className = 'tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white shadow-sm transition-all cursor-pointer';
        } else {
          panel.classList.add('hidden');
          btn.className = 'tab-btn px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-600 border border-slate-200 hover:border-blue-400 hover:text-blue-600 transition-all cursor-pointer';
        }
      });
    }

    function handlePhotoUpload(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        document.getElementById('form-photo-preview').src = dataUrl;
        document.getElementById('card-photo').src = dataUrl;
        document.getElementById('pub-photo').src = dataUrl;
        saveAppState();
        showToast('Profile photo updated!');
      };
      reader.readAsDataURL(file);
    }

    function renderAccountsBuilder() {
      const list = document.getElementById('accounts-list');
      list.innerHTML = '';
      accounts.forEach((acc, i) => {
        const div = document.createElement('div');
        div.className = 'p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3';
        div.innerHTML = `
          <label class="flex items-center gap-2.5 min-w-[140px] cursor-pointer">
            <input type="checkbox" ${acc.enabled ? 'checked' : ''} onchange="toggleAccount(${i}, this.checked)" class="w-4 h-4 accent-blue-600" />
            <span class="text-xs font-bold text-slate-800">${escapeHTML(acc.name)}</span>
          </label>
          <input type="url" value="${escapeHTML(acc.url)}" oninput="updateAccountUrl(${i}, this.value)" placeholder="https://..." class="flex-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-600 focus:text-slate-900 focus:outline-none focus:border-blue-600" />
          <button onclick="removeAccount(${i})" class="px-2.5 py-1 rounded-lg text-[11px] font-mono text-red-600 border border-red-200 bg-white hover:bg-red-50 cursor-pointer shrink-0">Delete</button>
        `;
        list.appendChild(div);
      });
    }

    function addCustomAccount() {
      const nameInput = document.getElementById('new-acc-name');
      const urlInput = document.getElementById('new-acc-url');
      const name = nameInput.value.trim();
      let url = urlInput.value.trim();

      if (!name) {
        showToast('Please enter a platform or account name.');
        return;
      }
      if (!url) {
        showToast('Please enter a valid URL.');
        return;
      }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      try {
        const parsed = new URL(url);
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Unsupported URL');
        url = parsed.href;
      } catch (_) {
        showToast('Please enter a valid http(s) URL.');
        return;
      }

      accounts.push({
        id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
        name,
        enabled: true,
        url
      });

      nameInput.value = '';
      urlInput.value = '';
      renderAccountsBuilder();
      updateLive();
      showToast(`${name} added!`);
    }

    function removeAccount(idx) {
      accounts.splice(idx, 1);
      renderAccountsBuilder();
      updateLive();
      showToast('Account removed.');
    }

    function toggleAccount(idx, checked) {
      accounts[idx].enabled = checked;
      updateLive();
    }

    function updateAccountUrl(idx, val) {
      accounts[idx].url = val;
      updateLive();
    }

    function renderCertificatesBuilder() {
      const list = document.getElementById('builder-certs-list');
      list.innerHTML = '';
      certificates.forEach((c, i) => {
        const div = document.createElement('div');
        div.className = 'p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3';
        div.innerHTML = `
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-900 truncate">${escapeHTML(c.title)}</div>
            <div class="text-[11px] font-mono text-blue-600">${escapeHTML(c.issuer)} <span class="text-slate-400">• ${escapeHTML(c.date)}</span></div>
          </div>
          <button onclick="removeCertificate(${i})" class="px-2.5 py-1 rounded-lg text-[11px] font-mono text-red-600 border border-red-200 bg-white hover:bg-red-50 cursor-pointer">Delete</button>
        `;
        list.appendChild(div);
      });
      document.getElementById('cert-tab-count').textContent = certificates.length;
    }

    function addCertificate() {
      const title = document.getElementById('new-cert-title').value.trim();
      const issuer = document.getElementById('new-cert-issuer').value.trim() || 'Verified';
      const date = document.getElementById('new-cert-date').value.trim() || '2026';
      if (!title) {
        showToast('Please enter a certificate title.');
        return;
      }
      certificates.unshift({ title, issuer, date });
      document.getElementById('new-cert-title').value = '';
      document.getElementById('new-cert-issuer').value = '';
      document.getElementById('new-cert-date').value = '';
      renderCertificatesBuilder();
      updateLive();
      showToast('Certificate added!');
    }

    function removeCertificate(idx) {
      certificates.splice(idx, 1);
      renderCertificatesBuilder();
      updateLive();
      showToast('Certificate removed.');
    }

    function generateQR(text) {
      const container = document.getElementById('qrcode');
      container.innerHTML = '';
      let safeUrl = 'https://example.com/';
      try {
        const parsed = new URL(text || safeUrl);
        if (['http:', 'https:'].includes(parsed.protocol)) safeUrl = parsed.href;
      } catch (_) {
        showToast('Enter a valid http(s) profile URL to generate the QR code.');
      }
      qrInstance = new QRCode(container, {
        text: safeUrl,
        width: 156,
        height: 156,
        colorDark: '#0F172A',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.H
      });
    }

    function updateLive() {
      const name = document.getElementById('in-name').value.trim() || 'Your Name';
      const role = document.getElementById('in-role').value.trim();
      const college = document.getElementById('in-college').value.trim();
      const status = document.getElementById('in-status').value;
      const email = document.getElementById('in-email').value.trim();
      const location = document.getElementById('in-location').value.trim();
      const bio = document.getElementById('in-bio').value.trim();
      const url = document.getElementById('in-url').value.trim();

      const emailPublic = document.getElementById('priv-email').checked;
      const locPublic = document.getElementById('priv-location').checked;

      // Update Front/Back ID Card
      document.getElementById('card-name').textContent = name;
      document.getElementById('card-back-name').textContent = name;
      document.getElementById('card-role').textContent = role;
      document.getElementById('card-college').textContent = college;
      const statusEl = document.getElementById('card-status');
      statusEl.replaceChildren();
      const statusDot = document.createElement('span');
      statusDot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse';
      statusEl.append(statusDot, document.createTextNode(status));
      document.getElementById('card-location').textContent = locPublic ? location : 'Location Private';
      document.getElementById('card-back-url').textContent = url;
      document.getElementById('card-cert-count').textContent = certificates.length;
      const activeAccounts = accounts.filter((a) => a.enabled);
      document.getElementById('card-acc-count').textContent = activeAccounts.length;

      // Update Public Scan View
      document.getElementById('pub-name').textContent = name;
      document.getElementById('pub-role').textContent = role;
      document.getElementById('pub-bio').textContent = bio;
      document.getElementById('pub-college').textContent = college;
      document.getElementById('pub-location-wrap').style.display = locPublic && location ? 'inline' : 'none';
      document.getElementById('pub-location').textContent = location;
      document.getElementById('pub-email-wrap').style.display = emailPublic && email ? 'inline' : 'none';
      document.getElementById('pub-email').textContent = email;
      document.getElementById('pub-website-btn').href = url || '#';

      // Public Accounts Grid
      const pubAcc = document.getElementById('pub-accounts-grid');
      pubAcc.innerHTML = '';
      activeAccounts.forEach((acc) => {
        const a = document.createElement('a');
        a.href = /^https?:\/\//i.test(acc.url) ? acc.url : '#';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-500 hover:bg-blue-50 flex items-center justify-between text-xs font-semibold text-slate-800 transition';
        const accountName = document.createElement('span');
        accountName.textContent = acc.name;
        const externalIcon = document.createElement('span');
        externalIcon.className = 'text-blue-600 font-mono';
        externalIcon.textContent = '↗';
        a.append(accountName, externalIcon);
        pubAcc.appendChild(a);
      });

      // Public Certificates Grid
      const pubCerts = document.getElementById('pub-certs-grid');
      pubCerts.innerHTML = '';
      document.getElementById('pub-cert-total').textContent = `${certificates.length} Total`;
      certificates.forEach((c) => {
        const div = document.createElement('div');
        div.className = 'p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1';
        div.innerHTML = `
          <div class="text-xs font-bold text-slate-900">${escapeHTML(c.title)}</div>
          <div class="text-[11px] font-mono text-blue-600">${escapeHTML(c.issuer)} <span class="text-slate-400">• ${escapeHTML(c.date)}</span></div>
        `;
        pubCerts.appendChild(div);
      });

      generateQR(url);
      saveAppState();
    }

    function downloadVCard() {
      const name = document.getElementById('in-name').value.trim();
      const role = document.getElementById('in-role').value.trim();
      const email = document.getElementById('in-email').value.trim();
      const url = document.getElementById('in-url').value.trim();
      const vcf = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${name}`,
        `TITLE:${role}`,
        `EMAIL:${email}`,
        `URL:${url}`,
        'END:VCARD'
      ].join('\n');

      const blob = new Blob([vcf], { type: 'text/vcard' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${name.replace(/\s+/g, '_')}_CredID.vcf`;
      a.click();
      showToast('Contact (.vcf) downloaded!');
    }

    // Live 3D Diagonal Glass Stream Background
    function initLive3DBackground() {
      const canvas = document.getElementById('bg-3d-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      const PLATFORMS = [
        { name: 'LinkedIn', color: '#0A66C2', bg: 'rgba(255,255,255,0.92)', border: 'rgba(10,102,194,0.48)' },
        { name: 'Coursera', color: '#0056D2', bg: 'rgba(255,255,255,0.92)', border: 'rgba(0,86,210,0.45)' },
        { name: 'Unstop', color: '#1C4980', bg: 'rgba(255,255,255,0.92)', border: 'rgba(28,73,128,0.45)' },
        { name: 'Google', color: '#EA4335', bg: 'rgba(255,255,255,0.92)', border: 'rgba(234,67,53,0.45)' },
        { name: 'IBM', color: '#7C3AED', bg: 'rgba(255,255,255,0.92)', border: 'rgba(124,58,237,0.45)' },
        { name: 'Microsoft', color: '#0284C7', bg: 'rgba(255,255,255,0.92)', border: 'rgba(2,132,199,0.45)' },
        { name: 'GitHub', color: '#0F172A', bg: 'rgba(255,255,255,0.92)', border: 'rgba(15,23,42,0.40)' },
        { name: 'Credly', color: '#EA580C', bg: 'rgba(255,255,255,0.92)', border: 'rgba(234,88,12,0.45)' },
        { name: 'AWS', color: '#D97706', bg: 'rgba(255,255,255,0.92)', border: 'rgba(217,119,6,0.45)' },
        { name: 'Kaggle', color: '#059669', bg: 'rgba(255,255,255,0.92)', border: 'rgba(5,150,105,0.45)' }
      ];

      let width = window.innerWidth;
      let height = window.innerHeight;
      const resize = () => {
        const dpr = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      const drawGlassCard = (x, y, w, h, p, scale = 1, rot = -0.09) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale, scale);

        ctx.shadowColor = p.border;
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;

        ctx.fillStyle = p.bg;
        ctx.strokeStyle = p.border;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, 10);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(-w / 2 + 13, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '700 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0F172A';
        ctx.fillText(p.name, -w / 2 + 22, 0.5);
        ctx.restore();
      };

      const draw = (time) => {
        const s = time * 0.001;
        ctx.clearRect(0, 0, width, height);

        ctx.save();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.06)';
        ctx.lineWidth = 1;
        for (let g = -height; g < width + height; g += 56) {
          ctx.beginPath();
          ctx.moveTo(g, 0);
          ctx.lineTo(g - height * 0.45, height);
          ctx.stroke();
        }
        ctx.restore();

        const lanes = 4;
        PLATFORMS.forEach((p, i) => {
          const lane = i % lanes;
          const speed = 0.055 + (lane % 2) * 0.018;
          const prog = (s * speed + i / PLATFORMS.length) % 1;
          const x = -110 + prog * (width + 220);
          const y = ((lane + 0.65) / (lanes + 0.3)) * height + Math.sin(s * 1.1 + i) * 14;
          const scale = lane % 2 === 1 ? 1.05 : 0.9;

          const trail = ctx.createLinearGradient(x - 95, y + 10, x, y);
          trail.addColorStop(0, 'rgba(255,255,255,0)');
          trail.addColorStop(1, p.border);
          ctx.strokeStyle = trail;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x - 95, y + 10);
          ctx.lineTo(x, y);
          ctx.stroke();

          drawGlassCard(x, y, 96, 34, p, scale, -0.09);
        });

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(draw);
      };

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(0);
      } else {
        requestAnimationFrame(draw);
      }
    }

    window.onload = () => {
      loadAppState();
      initLive3DBackground();
      renderAccountsBuilder();
      renderCertificatesBuilder();
      updateLive();
    };
