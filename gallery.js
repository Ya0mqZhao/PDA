    (function () {
      'use strict';

      /* photo list, kept out of the DOM until unlock */
      var PHOTOS_B64 = 'WyJodHRwczovL2kuaWJiLmNvL1FqN1NGd3laL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vVzRqY1g2TGcvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9HM1FqNU15US9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL05kQnlrNlkwL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vZ2JUdnl2QzUvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8zOXQxTTQyai9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL2Q0eTZ3dncwL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vSmp0NzZxNXMvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9oRlNUbkJGMC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3RUcGpDejB5L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vVnAyTmpxeDYvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9GYjBmd2d2OS9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL0pSSEdwaDB4L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vR1F5Rm1oN1AvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9MenpuR3RGdy9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3hTc0pRZ2M4L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vZ1pCeHZCTHovaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8wUmdGMjl6VC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL1lUSzloV0M0L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28veHRZTXE3MlovaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9TWGhMRkJxcC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL0hwaHFYaGtKL2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vUFpYQjZ6MjkvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby9GcUNQOEJtWi9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL3NwYkhZNnNML2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vMHlrZzd4enQvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby8zeTEyYjNiRC9pbWFnZS5wbmciLCJodHRwczovL2kuaWJiLmNvL2hSemtQTGg0L2ltYWdlLnBuZyIsImh0dHBzOi8vaS5pYmIuY28vcVlOcU5RVksvaW1hZ2UucG5nIiwiaHR0cHM6Ly9pLmliYi5jby82Y0trVkpReC9pbWFnZS5wbmciXQ==';

      var galleryPage = document.getElementById('galleryPage');
      var photoGrid = document.getElementById('photoGrid');
      var photoViewer = document.getElementById('photoViewer');
      var viewerImg = document.getElementById('viewerImg');
      var viewerCount = document.getElementById('viewerCount');
      var viewerHint = document.getElementById('viewerHint');
      var prevPhotoBtn = document.getElementById('prevPhotoBtn');
      var nextPhotoBtn = document.getElementById('nextPhotoBtn');
      var viewToggleBtn = document.getElementById('viewToggleBtn');
      var closeGalleryBtn = document.getElementById('closeGalleryBtn');
      var loveGalleryBtn = document.getElementById('loveGalleryBtn');

      var PHOTO_KEY = 'pda_photo';

      var photos = null;
      var photoIndex = 0;
      var viewMode = 'single';
      var galleryBuilt = false;
      var touchStartX = 0;
      var touchStartY = 0;

      function savedIndex() {
        var n = 0;
        try { n = parseInt(localStorage.getItem(PHOTO_KEY) || '0', 10); } catch (e) { n = 0; }
        if (isNaN(n) || n < 0) n = 0;
        return n;
      }

      function saveIndex(index) {
        try { localStorage.setItem(PHOTO_KEY, String(index)); } catch (e) {}
      }

      function photoList() {
        if (!photos) {
          var bin = atob(PHOTOS_B64);
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          photos = JSON.parse(new TextDecoder().decode(bytes));
        }
        return photos;
      }

      function showPhoto(index, dir) {
        var list = photoList();
        if (!list.length) return;
        photoIndex = (index + list.length) % list.length;
        viewerImg.src = list[photoIndex];
        viewerCount.textContent = (photoIndex + 1) + ' / ' + list.length;
        saveIndex(photoIndex);
        if (dir) {
          viewerImg.classList.remove('slide-next', 'slide-prev');
          void viewerImg.offsetWidth;
          viewerImg.classList.add(dir === 'next' ? 'slide-next' : 'slide-prev');
        }
        var ahead = new Image();
        ahead.src = list[(photoIndex + 1) % list.length];
        var behind = new Image();
        behind.src = list[(photoIndex - 1 + list.length) % list.length];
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
        card.addEventListener('click', function () {
          photoIndex = index;
          setView('single');
        });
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

      function setView(mode) {
        viewMode = mode;
        if (mode === 'grid') {
          buildGallery();
          photoViewer.classList.add('hidden');
          viewerCount.classList.add('hidden');
          viewerHint.classList.add('hidden');
          photoGrid.classList.remove('hidden');
          viewToggleBtn.textContent = '👆 one by one';
        } else {
          photoGrid.classList.add('hidden');
          photoViewer.classList.remove('hidden');
          viewerCount.classList.remove('hidden');
          viewerHint.classList.remove('hidden');
          viewToggleBtn.textContent = '🖼 see whole album';
          showPhoto(photoIndex);
        }
      }

      function openGallery() {
        if (!window.PDA || !window.PDA.isUnlocked()) {
          if (window.PDA) window.PDA.showGate();
          return;
        }
        galleryPage.classList.remove('hidden');
        photoIndex = savedIndex();
        setView('single');
      }

      function closeGallery() {
        galleryPage.classList.add('hidden');
      }

      function reset() {
        galleryBuilt = false;
        photoIndex = 0;
        viewMode = 'single';
        photoGrid.innerHTML = '';
        viewerImg.removeAttribute('src');
        viewerCount.textContent = '';
        galleryPage.classList.add('hidden');
      }

      loveGalleryBtn.addEventListener('click', openGallery);
      closeGalleryBtn.addEventListener('click', closeGallery);
      prevPhotoBtn.addEventListener('click', function () { showPhoto(photoIndex - 1, 'prev'); });
      nextPhotoBtn.addEventListener('click', function () { showPhoto(photoIndex + 1, 'next'); });
      viewToggleBtn.addEventListener('click', function () {
        setView(viewMode === 'grid' ? 'single' : 'grid');
      });

      galleryPage.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      galleryPage.addEventListener('touchend', function (e) {
        if (viewMode !== 'single' || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          showPhoto(photoIndex + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev');
        }
      }, { passive: true });

      document.addEventListener('keydown', function (e) {
        if (galleryPage.classList.contains('hidden')) return;
        if (e.key === 'Escape') {
          closeGallery();
          return;
        }
        if (viewMode !== 'single') return;
        if (e.key === 'ArrowLeft') showPhoto(photoIndex - 1, 'prev');
        if (e.key === 'ArrowRight') showPhoto(photoIndex + 1, 'next');
      });

      window.PDA_GALLERY = { reset: reset };
    })();
