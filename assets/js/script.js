// Progressive enhancement (click events are handled by first-party GoatCounter at /m/v1.js).
(function () {
    'use strict';
    var openLangMenu = null;
    document.querySelectorAll('.lang-switch-wrapper').forEach(function (wrapper) {
        var button = wrapper.querySelector('.lang-switch-btn');
        var menu = wrapper.querySelector('.lang-menu');
        if (!button || !menu) return;
        function setOpen(open) {
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
            menu.hidden = !open;
            if (open) {
                if (openLangMenu && openLangMenu.wrapper !== wrapper) openLangMenu.close();
                openLangMenu = { wrapper: wrapper, button: button, close: function () { setOpen(false); } };
            } else if (openLangMenu && openLangMenu.wrapper === wrapper) {
                openLangMenu = null;
            }
        }
        button.addEventListener('click', function (event) {
            event.stopPropagation();
            setOpen(menu.hidden);
        });
        menu.querySelectorAll('.lang-menu__item[data-lang]').forEach(function (link) {
            link.addEventListener('click', function () {
                try { localStorage.setItem('preferred_lang', link.dataset.lang); } catch (_) { /* Optional storage. */ }
            });
        });
    });
    document.addEventListener('click', function (event) {
        if (openLangMenu && !openLangMenu.wrapper.contains(event.target)) openLangMenu.close();
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && openLangMenu) {
            var btn = openLangMenu.button;
            openLangMenu.close();
            btn.focus();
        }
    });
    var filters = document.querySelectorAll('.btn-filter');
    filters.forEach(function (button) {
        button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
        button.addEventListener('click', function () {
            filters.forEach(function (other) {
                other.classList.toggle('active', other === button);
                other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
            });
            document.querySelectorAll('.news-card[data-tags]').forEach(function (card) {
                card.hidden = button.dataset.tag !== 'all' && JSON.parse(card.dataset.tags).indexOf(button.dataset.tag) < 0;
            });
        });
    });
    var dialog = document.getElementById('media-dialog');
    var items = Array.from(document.querySelectorAll('.gallery-image'));
    if (dialog && typeof dialog.showModal === 'function' && items.length > 0) {
        var picture = document.getElementById('media-image');
        var current = 0, opener;
        function show(index) {
            current = (index + items.length) % items.length;
            picture.src = items[current].href;
            var img = items[current].querySelector('img');
            picture.alt = img ? img.alt : '';
        }
        items.forEach(function (link, index) {
            link.addEventListener('click', function (event) {
                event.preventDefault(); opener = link; show(index); dialog.showModal();
                document.body.style.overflow = 'hidden'; document.getElementById('media-close').focus();
            });
        });
        document.getElementById('media-close').addEventListener('click', function () { dialog.close(); });
        document.getElementById('media-prev').addEventListener('click', function () { show(current - 1); });
        document.getElementById('media-next').addEventListener('click', function () { show(current + 1); });
        dialog.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
            if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
        });
        dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
        dialog.addEventListener('close', function () { document.body.style.overflow = ''; if (opener) opener.focus(); });
    }
    // Click-to-load video: nothing is requested from YouTube before the visitor presses play.
    document.querySelectorAll('.game-video__play[data-video-id]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            var lang = document.documentElement.lang || 'en';
            var frame = document.createElement('iframe');
            frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(link.dataset.videoId) +
                '?autoplay=1&rel=0&playsinline=1&hl=' + lang + '&cc_lang_pref=' + lang;
            frame.title = link.dataset.videoTitle;
            frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
            frame.allowFullscreen = true;
            frame.referrerPolicy = 'strict-origin-when-cross-origin';
            link.replaceWith(frame);
            frame.focus();
        });
    });
    // Live local-time hands for the hero watch dial.
    var hourHand = document.querySelector('[data-watch-hand="hour"]');
    var minuteHand = document.querySelector('[data-watch-hand="minute"]');
    var secondHand = document.querySelector('[data-watch-hand="second"]');
    if (hourHand && minuteHand && secondHand) {
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var rafId = 0;
        var onScreen = true;
        var updateWatch = function (smooth) {
            var now = new Date();
            var s = now.getSeconds() + (smooth ? now.getMilliseconds() / 1000 : 0);
            var m = now.getMinutes() + s / 60;
            var h = (now.getHours() % 12) + m / 60;
            hourHand.setAttribute('transform', 'rotate(' + (h * 30).toFixed(2) + ' 50 50)');
            minuteHand.setAttribute('transform', 'rotate(' + (m * 6).toFixed(2) + ' 50 50)');
            secondHand.setAttribute('transform', 'rotate(' + (s * 6).toFixed(2) + ' 50 50)');
        };
        // Animate only while the dial is visible: hidden tab or scrolled away = no frames.
        var tick = function () {
            if (document.hidden || !onScreen) { rafId = 0; return; }
            updateWatch(true);
            rafId = window.requestAnimationFrame(tick);
        };
        var resume = function () {
            if (!reduceMotion && !rafId && !document.hidden && onScreen) rafId = window.requestAnimationFrame(tick);
        };
        updateWatch(!reduceMotion);
        if (reduceMotion) {
            window.setInterval(function () { if (!document.hidden && onScreen) updateWatch(false); }, 1000);
        } else {
            resume();
            document.addEventListener('visibilitychange', resume);
        }
        var dial = secondHand.ownerSVGElement || secondHand;
        // Wear OS style notification: arrives a moment after the watch is first seen.
        var watchBox = dial.closest('.home-showcase__watch');
        var hasNotif = watchBox && watchBox.querySelector('.home-watch-notif');
        var notify = function () {
            if (!hasNotif || watchBox.classList.contains('is-notified')) return;
            if (reduceMotion) { watchBox.classList.add('is-notified'); return; }
            window.setTimeout(function () { watchBox.classList.add('is-notified'); }, 900);
        };
        if (hasNotif && !reduceMotion && 'IntersectionObserver' in window) watchBox.classList.add('js-watch');
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                onScreen = entries[0].isIntersecting;
                if (onScreen) notify();
                resume();
            }).observe(dial);
        } else {
            notify();
        }
    }
    // Update existing registrations to the retirement worker, without enrolling new visitors.
    if ('serviceWorker' in navigator && location.hostname === 'wristandpocket.dev') {
        navigator.serviceWorker.getRegistration('/').then(function (registration) {
            if (registration) return navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
        }).catch(function () { /* Network navigation remains usable. */ });
    }
})();
