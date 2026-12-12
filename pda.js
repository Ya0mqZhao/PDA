    (function () {
      'use strict';

      /* --- gate constants: only salted hashes live here --- */
      var SALT_B64 = 'SYgsXny79kG/KJE1wApPsQ==';
      var ITERATIONS = 150000;
      var HASHS = [
        'beE1DwSjVXOYu7DM5u+biJyGuw2av0JL6nWwSvWMsD4=',
        'uIMxRy3b8acXiANaB7W9oqSSTJ/yolN/SA5AS6pCThg='
      ];

      /* photo list, kept out of the DOM until unlock */
      var PHOTOS_B64 = 'WyJodHRwczovL2kuaWJiLmNvL1FqN1NGd3laL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vVzRqY1g2TGcvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9HM1FqNU15US9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL05kQnlrNlkwL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vZ2JUdnl2QzUvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8zOXQxTTQyai9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL2Q0eTZ3dncwL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vSmp0NzZxNXMvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9oRlNUbkJGMC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3RUcGpDejB5L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vVnAyTmpxeDYvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9GYjBmd2d2OS9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL0pSSEdwaDB4L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vR1F5Rm1oN1AvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9MenpuR3RGdy9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3hTc0pRZ2M4L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vZ1pCeHZCTHovaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8wUmdGMjl6VC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL1lUSzloV0M0L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28veHRZTXE3MlovaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9TWGhMRkJxcC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL0hwaHFYaGtKL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vUFpYQjZ6MjkvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9GcUNQOEJtWi9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3NwYkhZNnNML2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vMHlrZzd4enQvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8zeTEyYjNiRC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL2hSemtQTGg0L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vcVlOcU5RVksvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby82Y0trVkpReC9pbWFnZS5wbmciXQ==';

      var SESSION_KEY = 'pda_session';
      var SESSION_TTL = 12 * 60 * 60 * 1000;
      var FAIL_KEY = 'pda_fail';
      var LOCK_KEY = 'pda_lock_until';
      var FREE_TRIES = 5;
      var WAIT_STEPS = [30, 60, 300, 1800];

      var authScreen = document.getElementById('authScreen');
      var wrongScreen = document.getElementById('wrongScreen');
      var loveScreen = document.getElementById('loveScreen');
      var galleryPage = document.getElementById('galleryPage');
      var websitesPage = document.getElementById('websitesPage');
      var nameInput = document.getElementById('nameInput');
      var submitBtn = document.getElementById('submitBtn');
      var authError = document.getElementById('authError');
      var wrongLock = document.getElementById('wrongLock');
      var tryAgainBtn = document.getElementById('tryAgainBtn');
      var loveGalleryBtn = document.getElementById('loveGalleryBtn');
      var loveWebsitesBtn = document.getElementById('loveWebsitesBtn');
      var closeGalleryBtn = document.getElementById('closeGalleryBtn');
      var closeWebsitesBtn = document.getElementById('closeWebsitesBtn');
      var lockBtn = document.getElementById('lockBtn');
      var photoGrid = document.getElementById('photoGrid');

      var unlocked = false;
      var expiresAt = 0;
      var busy = false;
      var galleryBuilt = false;
      var countdown = null;

      function readNum(key) {
        try {
          var v = parseInt(localStorage.getItem(key) || '0', 10);
          return isNaN(v) ? 0 : v;
        } catch (e) { return 0; }
      }

      function writeNum(key, value) {
        try { localStorage.setItem(key, String(value)); } catch (e) {}
      }

      function failCount() { return readNum(FAIL_KEY); }
      function lockUntil() { return readNum(LOCK_KEY); }
      function remaining() { return Math.max(0, lockUntil() - Date.now()); }

      function formatWait(ms) {
        var s = Math.ceil(ms / 1000);
        if (s >= 60) {
          var m = Math.floor(s / 60);
          var r = s % 60;
          return m + ' min ' + (r < 10 ? '0' : '') + r + ' sec';
        }
        return s + ' sec';
      }

      function waitMessage(ms) {
        return 'too many tries, sweetheart \u2661 come back in ' + formatWait(ms);
      }

      function b64ToBytes(b64) {
        var bin = atob(b64);
        var out = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      }

      function bytesToB64(bytes) {
        var s = '';
        for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
        return btoa(s);
      }

      function sameHash(a, b) {
        if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
        var diff = 0;
        for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
        return diff === 0;
      }

      function derive(pass) {
        var subtle = window.crypto && window.crypto.subtle;
        if (!subtle) return Promise.reject(new Error('no webcrypto'));
        return subtle.importKey('raw', new TextEncoder().encode(pass), { name: 'PBKDF2' }, false, ['deriveBits'])
          .then(function (key) {
            return subtle.deriveBits({ name: 'PBKDF2', salt: b64ToBytes(SALT_B64), iterations: ITERATIONS, hash: 'SHA-256' }, key, 256);
          })
          .then(function (bits) { return bytesToB64(new Uint8Array(bits)); });
      }

      function verify(pass) {
        return derive(pass).then(function (hash) {
          var ok = false;
          for (var i = 0; i < HASHS.length; i++) {
            if (sameHash(hash, HASHS[i])) ok = true;
          }
          return ok;
        });
      }

      function registerFailure() {
        var n = failCount() + 1;
        writeNum(FAIL_KEY, n);
        if (n >= FREE_TRIES) {
          var step = Math.min(n - FREE_TRIES, WAIT_STEPS.length - 1);
          writeNum(LOCK_KEY, Date.now() + WAIT_STEPS[step] * 1000);
        }
        return n;
      }

      function clearFailures() {
        try {
          localStorage.removeItem(FAIL_KEY);
          localStorage.removeItem(LOCK_KEY);
        } catch (e) {}
      }

      function isUnlocked() {
        if (!unlocked) return false;
        if (Date.now() >= expiresAt) {
          lockSite();
          return false;
        }
        return true;
      }

      function stopCountdown() {
        if (countdown) {
          clearInterval(countdown);
          countdown = null;
        }
      }

      function tick() {
        var left = remaining();
        if (left <= 0) {
          stopCountdown();
          authError.textContent = '';
          wrongLock.textContent = '';
          wrongLock.classList.add('hidden');
          return;
        }
        var msg = waitMessage(left);
        if (!authScreen.classList.contains('hidden')) authError.textContent = msg;
        if (!wrongScreen.classList.contains('hidden')) {
          wrongLock.textContent = msg;
          wrongLock.classList.remove('hidden');
        }
      }

      function startCountdown() {
        stopCountdown();
        tick();
        if (remaining() > 0) countdown = setInterval(tick, 1000);
      }

      function hideAllPages() {
        galleryPage.classList.add('hidden');
        websitesPage.classList.add('hidden');
      }

      function showAuthScreen() {
        document.body.classList.add('locked');
        authScreen.classList.remove('hidden');
        wrongScreen.classList.add('hidden');
        loveScreen.classList.add('hidden');
        hideAllPages();
        nameInput.value = '';
        nameInput.focus();
        var left = remaining();
        authError.textContent = left > 0 ? waitMessage(left) : '';
        wrongLock.textContent = '';
        wrongLock.classList.add('hidden');
        if (left > 0) startCountdown();
      }

      function showWrongScreen() {
        document.body.classList.add('locked');
        authScreen.classList.add('hidden');
        wrongScreen.classList.remove('hidden');
        loveScreen.classList.add('hidden');
        hideAllPages();
        var left = remaining();
        if (left > 0) {
          wrongLock.textContent = waitMessage(left);
          wrongLock.classList.remove('hidden');
          startCountdown();
        } else {
          wrongLock.textContent = '';
          wrongLock.classList.add('hidden');
        }
      }

      function showLoveScreen() {
        document.body.classList.remove('locked');
        authScreen.classList.add('hidden');
        wrongScreen.classList.add('hidden');
        loveScreen.classList.remove('hidden');
        hideAllPages();
        authError.textContent = '';
        wrongLock.textContent = '';
        wrongLock.classList.add('hidden');
        stopCountdown();
      }

      function lockSite() {
        unlocked = false;
        expiresAt = 0;
        galleryBuilt = false;
        try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
        photoGrid.innerHTML = '';
        hideAllPages();
        showAuthScreen();
      }

      function unlock() {
        unlocked = true;
        expiresAt = Date.now() + SESSION_TTL;
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ exp: expiresAt })); } catch (e) {}
        clearFailures();
        stopCountdown();
        showLoveScreen();
      }

      function restoreSession() {
        var raw = null;
        try { raw = sessionStorage.getItem(SESSION_KEY); } catch (e) {}
        if (!raw) return false;
        try {
          var s = JSON.parse(raw);
          if (s && typeof s.exp === 'number' && Date.now() < s.exp) {
            unlocked = true;
            expiresAt = s.exp;
            showLoveScreen();
            return true;
          }
        } catch (e) {}
        try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
        return false;
      }

      function photoList() {
        return JSON.parse(new TextDecoder().decode(b64ToBytes(PHOTOS_B64)));
      }

      function makePhotoCard(url, index) {
        var card = document.createElement('div');
        card.className = 'photo-card';
        var holder = document.createElement('div');
        holder.className = 'photo-placeholder';
        var img = document.createElement('img');
        img.alt = 'image';
        img.addEventListener('error', function () {
          if (img.dataset.retried) return;
          img.dataset.retried = '1';
          setTimeout(function () { img.src = url; }, 1500);
        });
        setTimeout(function () { img.src = url; }, index * 60);
        holder.appendChild(img);
        card.appendChild(holder);
        return card;
      }

      function buildGallery() {
        if (galleryBuilt) return;
        galleryBuilt = true;
        var list = photoList();
        var frag = document.createDocumentFragment();
        for (var i = 0; i < list.length; i++) {
          frag.appendChild(makePhotoCard(list[i], i));
        }
        var note = document.createElement('div');
        note.className = 'photo-card';
        var noteHolder = document.createElement('div');
        noteHolder.className = 'photo-placeholder';
        noteHolder.textContent = 'more photo coming soon....';
        note.appendChild(noteHolder);
        frag.appendChild(note);
        photoGrid.appendChild(frag);
      }

      function openGallery() {
        if (!isUnlocked()) {
          showAuthScreen();
          return;
        }
        websitesPage.classList.add('hidden');
        galleryPage.classList.remove('hidden');
        buildGallery();
      }

      function closeGallery() {
        galleryPage.classList.add('hidden');
      }

      function openWebsites() {
        if (!isUnlocked()) {
          showAuthScreen();
          return;
        }
        websitesPage.classList.remove('hidden');
        galleryPage.classList.add('hidden');
      }

      function closeWebsites() {
        websitesPage.classList.add('hidden');
      }

      function submit() {
        if (busy) return;
        var pass = nameInput.value.trim().toLowerCase();
        if (pass === '') {
          authError.textContent = 'Fill in something';
          return;
        }

        var left = remaining();
        busy = true;
        submitBtn.disabled = true;
        authError.textContent = 'checking... \u2661';

        verify(pass).then(function (ok) {
          busy = false;
          submitBtn.disabled = false;
          if (ok) {
            unlock();
            return;
          }
          if (left > 0) {
            authError.textContent = waitMessage(left);
            startCountdown();
            return;
          }
          registerFailure();
          showWrongScreen();
        }).catch(function () {
          busy = false;
          submitBtn.disabled = false;
          authError.textContent = 'this browser cannot unlock here \u2014 please try again on the site';
        });
      }

      submitBtn.addEventListener('click', submit);

      nameInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          submit();
        }
      });

      tryAgainBtn.addEventListener('click', showAuthScreen);
      loveGalleryBtn.addEventListener('click', openGallery);
      loveWebsitesBtn.addEventListener('click', openWebsites);
      closeGalleryBtn.addEventListener('click', closeGallery);
      closeWebsitesBtn.addEventListener('click', closeWebsites);
      lockBtn.addEventListener('click', lockSite);

      document.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
          if (isUnlocked()) {
            e.preventDefault();
            lockSite();
          }
          return;
        }
        if (e.key === 'Escape') {
          if (!galleryPage.classList.contains('hidden')) closeGallery();
          if (!websitesPage.classList.contains('hidden')) closeWebsites();
        }
      });

      if (!restoreSession()) {
        showAuthScreen();
      }
    })();
