var ready = (callback) => {
  if (document.readyState !== 'loading') callback();
  else document.addEventListener('DOMContentLoaded', callback);
}

// On Ready
ready(() => {
  initPopup();
  initVideoPopup();
  initStoryVideos();
  initTestimonials();
  initPartners();
  initTags();
  initScroll();
  initOS();
  initReveal();
  initRedirect();
});

function initPopup() {
  function preventDefault(e) {
    e.preventDefault();
  }

  // left: 37, up: 38, right: 39, down: 40, spacebar: 32, pageup: 33, pagedown: 34, end: 35, home: 36
  var keys = {37: 1, 38: 1, 39: 1, 40: 1};

  function preventDefaultForScrollKeys(e) {
    if (keys[e.keyCode]) {
      preventDefault(e);
      return false;
    }
  }

  // modern Chrome requires { passive: false } when adding event
  var supportsPassive = false;
  try {
    window.addEventListener('test', null, Object.defineProperty({}, 'passive', {
      get: function () {
        supportsPassive = true;
      }
    }));
  } catch (e) {
  }
  var wheelOpt = supportsPassive ? {passive: false} : false;
  var wheelEvent = 'onwheel' in document.createElement('div') ? 'wheel' : 'mousewheel';

  function disableScroll() {
    if (window.innerHeight > 600) {
      window.addEventListener('DOMMouseScroll', preventDefault, false); // older FF
      window.addEventListener(wheelEvent, preventDefault, wheelOpt); // modern desktop
      window.addEventListener('touchmove', preventDefault, wheelOpt); // mobile
      window.addEventListener('keydown', preventDefaultForScrollKeys, false);
    }
  }

  function enableScroll() {
    if (window.innerHeight > 600) {
      window.removeEventListener('DOMMouseScroll', preventDefault, false);
      window.removeEventListener(wheelEvent, preventDefault, wheelOpt);
      window.removeEventListener('touchmove', preventDefault, wheelOpt);
      window.removeEventListener('keydown', preventDefaultForScrollKeys, false);
    }
  }

  function togglePopup(event) {
    var target = event.currentTarget.area, isNavbar = event.currentTarget.navbar;
    if (target) {
      if (target.classList.contains('visible')) {
        setTimeout(function () {
          target.classList.remove('open');
          if (isNavbar) {
            document.body.classList.remove('menu-open');
            //enableScroll();
          }
          setTimeout(function () {
            target.classList.remove('visible');
          }, 250);
        }, 25);
      } else {
        target.classList.add('visible');
        setTimeout(function () {
          target.classList.add('open');
        }, 25);
        setTimeout(function () {
          if (isNavbar) {
            document.body.classList.add('menu-open');
            //disableScroll();
          }
        }, 300);
      }
    }
    return false;
  }

  function showPopup(target) {
    target.classList.add('visible');
    setTimeout(function () {
      target.classList.add('open');
    }, 25);
    setTimeout(function () {
      if (isNavbar) {
        document.body.classList.add('menu-open');
      }
    }, 300);
    return false;
  }

  function closePopups(event) {
    var target = event.target.closest('.popup');
    setTimeout(function () {
      target.classList.remove('open');
      setTimeout(function () {
        target.classList.remove('visible');
      }, 250);
    }, 25);
    return false;
  }

  function setCookie(cname, cvalue, exdays) {
    const d = new Date();
    d.setTime(d.getTime() + (exdays * 24 * 60 * 60 * 1000));
    let expires = "expires=" + d.toUTCString();
    document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/";
  }

  function getCookie(cname) {
    let name = cname + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') {
        c = c.substring(1);
      }
      if (c.indexOf(name) === 0) {
        return c.substring(name.length, c.length);
      }
    }
    return "";
  }

  function acceptConsent(event) {
    setCookie('Consent_Status', 'granted', 90);
    closePopups.call(this, event);
  }

  function rejectConsent(event) {
    setCookie('Consent_Status', 'denied', 90);
    closePopups.call(this, event);
  }

  var navbar = document.querySelector('.header__nav'),
    toggle = document.querySelector('.header__toggle'),
    close = navbar.querySelector('.header__close');

  toggle.area = navbar;
  toggle.navbar = true;
  toggle.addEventListener('click', togglePopup, false);

  close.area = navbar;
  close.navbar = true;
  close.addEventListener('click', togglePopup, false);

  document.querySelectorAll('.close-nav').forEach((link) => {
    link.area = navbar;
    link.addEventListener('click', togglePopup, false);
    link.navbar = true;
  });

  document.querySelectorAll('.popup-open').forEach((link) => {
    var target = link.getAttribute('href');
    if (!target) return;
    // If href is a path with a hash (e.g. /#download-app from relative_url), use the hash as the popup selector
    if (target.indexOf('#') !== -1) {
      target = target.slice(target.indexOf('#'));
    } else if (target.startsWith('/') || target.startsWith('http://') || target.startsWith('https://')) {
      return; // Skip: full URL with no hash, not a popup trigger
    }
    var popup = document.querySelector(target);
    if (popup) {
      link.area = popup;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        togglePopup(e);
      }, false);
    }
  });

  document.querySelectorAll('.popup').forEach((popup) => {
    let link = popup.querySelector('.popup__close');
    if (link) {
      link.area = popup;
      link.addEventListener('click', closePopups, false);
    }
  });

  let c = getCookie('Consent_Status');
  if (!c) {
    document.querySelectorAll('.cookies-consent').forEach((consent) => {
      consent.querySelector('.cookie-accept').addEventListener('click', acceptConsent, false);
      consent.querySelector('.cookie-reject').addEventListener('click', rejectConsent, false);
    });

    let t = document.querySelector('#cookies-consent');
    showPopup(t);
  }
}

function initVideoPopup() {
  // Create video popup element if it doesn't exist
  let videoPopup = document.querySelector('.popup--video');
  if (!videoPopup) {
    videoPopup = document.createElement('div');
    videoPopup.className = 'popup popup--video';
    videoPopup.innerHTML = `
      <div class="popup--video__container">
        <video class="popup--video__video" controls autoplay muted></video>
        <div class="popup--video__close"></div>
      </div>
      <div class="popup--video__background"></div>
    `;
    document.body.appendChild(videoPopup);
  }

  const videoElement = videoPopup.querySelector('.popup--video__video');
  const closeButton = videoPopup.querySelector('.popup--video__close');
  const background = videoPopup.querySelector('.popup--video__background');

  // Handle video popup triggers
  document.querySelectorAll('.popup-video-trigger').forEach((trigger) => {
    trigger.addEventListener('click', function(e) {
      e.preventDefault();
      const videoSource = this.getAttribute('data-video-source');
      if (videoSource) {
        // Reset video
        videoElement.pause();
        videoElement.currentTime = 0;
        videoElement.src = videoSource;
        videoElement.load(); // Force reload
        
        // Add error handling
        videoElement.addEventListener('error', function(e) {
          console.error('Video error:', e);
          console.error('Video error details:', videoElement.error);
        }, { once: true });
        
        videoPopup.classList.add('visible');
        setTimeout(function() {
          videoPopup.classList.add('open');
          // Wait for video to have enough data before playing
          const tryPlay = () => {
            if (videoElement.readyState >= 2) {
              videoElement.play().catch(function(error) {
                console.log('Autoplay prevented or play failed:', error);
                // User can click play manually
              });
            }
          };
          
          // Try immediately if ready
          tryPlay();
          
          // Also wait for canplay event (video has enough data to start)
          videoElement.addEventListener('canplay', tryPlay, { once: true });
          
          // And wait for loadeddata (metadata loaded)
          videoElement.addEventListener('loadeddata', function() {
            if (videoElement.paused) {
              tryPlay();
            }
          }, { once: true });
        }, 25);
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
      }
    });
  });

  // Close popup handlers
  function closeVideoPopup() {
    videoPopup.classList.remove('open');
    setTimeout(function() {
      videoPopup.classList.remove('visible');
      videoElement.pause();
      videoElement.src = '';
      document.body.style.overflow = '';
    }, 250);
  }

  closeButton.addEventListener('click', closeVideoPopup);
  background.addEventListener('click', closeVideoPopup);

  // Close on escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && videoPopup.classList.contains('visible')) {
      closeVideoPopup();
    }
  });
}

function initStoryVideos() {
  // Preserve playback position and prevent unexpected resets
  document.querySelectorAll('.story__image video').forEach((video) => {
    let savedTime = 0;
    let wasPlaying = false;
    
    // Save current time periodically
    setInterval(() => {
      if (!video.ended && video.currentTime > 0) {
        savedTime = video.currentTime;
      }
    }, 1000);
    
    // If video gets reset to beginning unexpectedly, restore position
    video.addEventListener('loadeddata', function() {
      // If we have a saved time and video is at the beginning, restore it
      if (savedTime > 1 && this.currentTime < 1 && this.duration > savedTime) {
        this.currentTime = savedTime;
        if (wasPlaying) {
          this.play().catch(() => {});
        }
      }
    });
    
    // Track playing state
    video.addEventListener('play', function() {
      wasPlaying = true;
    });
    
    video.addEventListener('pause', function() {
      wasPlaying = false;
      // Save time when paused
      if (this.currentTime > 0) {
        savedTime = this.currentTime;
      }
    });
    
    // If video time jumps to 0 unexpectedly, restore
    let lastKnownTime = 0;
    video.addEventListener('timeupdate', function() {
      if (this.currentTime > 0) {
        lastKnownTime = this.currentTime;
      } else if (lastKnownTime > 1 && this.duration > lastKnownTime) {
        // Time jumped to 0 unexpectedly, restore
        this.currentTime = lastKnownTime;
      }
    });
  });
}

function initTestimonials() {
  const testimonials = document.querySelectorAll('.box__testimonials');
  testimonials.forEach((entry, index) => {
    entry.classList.add('init');
    entry.querySelector('.swiper').classList.add('testimonials-swiper-' + (index + 1));
    new Swiper('.testimonials-swiper-' + (index + 1), {
      slidesPerView: 1,
      centeredSlides: true,
      loop: true,
      autoplay: {
        delay: 5000,
      },
      pagination: {
        el: '.swiper-pagination',
        dynamicBullets: true,
        clickable: true
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      }
    });
  });
}

function initPartners() {
  const partners = document.querySelectorAll('.partners');
  partners.forEach((partner, index) => {
    partner.querySelector('.partners__logos').classList.add('init');
    partner.querySelector('.swiper').classList.add('partners-swiper-' + (index + 1));
    new Swiper('.partners-swiper-' + (index + 1), {
      slidesPerView: 3,
      spaceBetween: 15,
      centeredSlides: true,
      loop: true,
      pagination: {
        el: '.swiper-pagination',
        dynamicBullets: true,
        clickable: true
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      breakpoints: {
        576: {
          spaceBetween: 5
        },
        768: {
          spaceBetween: 15
        },
        1200: {
          slidesPerView: 4,
          centeredSlides: false
        },
      }
    });
  });
}

function initTags() {
  if (document.querySelector('.blog__tags')) {

    const tags = document.querySelector('.blog__tags');
    const space = document.querySelector('.blog__space');

    const fixedClass = 'blog__tags-fixed';
    const fixedClassBottom = 'blog__tags-fixed-bottom';

    let offsetTop = 526;
    let offsetbottom = 1130;

    const initOffset = () => {
      offsetTop = 526;
      offsetbottom = 1130;
      if (window.innerWidth >= 1200) {
        offsetTop = 735;
        offsetbottom = 870;
      }
    }

    let allHeight = space.getBoundingClientRect().height + tags.getBoundingClientRect().height - offsetbottom;
    setTimeout(function () {
      allHeight = space.getBoundingClientRect().height + tags.getBoundingClientRect().height - offsetbottom;
    }, 1000);

    let updating = false
    const handleScroll = () => {
      if (window.scrollY >= offsetTop || window.pageYOffset >= offsetTop) {
        tags.classList.add(fixedClass);
        if (window.scrollY >= allHeight || window.pageYOffset >= allHeight) {
          tags.classList.add(fixedClassBottom);
        } else {
          tags.classList.remove(fixedClassBottom);
        }
      } else {
        tags.classList.remove(fixedClass);
      }
      updating = false;
    }

    tags.querySelectorAll('.blog__tags-list a').forEach((link) => {
      var target = link.getAttribute('href');
      target = target.replaceAll('#', '');
      target = document.getElementById(target);
      link.addEventListener('click', function (event) {
        event.preventDefault();
        scrollToView(target);
      }, false);
    });

    window.onscroll = () => {
      if (updating) {
        return;
      } else {
        updating = true;
        requestAnimationFrame(handleScroll);
      }
    }

    window.onresize = () => {
      initOffset();
      handleScroll();
    }
    initOffset();
    handleScroll();
  }
}

function initScroll() {
  const supportsNativeSmoothScroll = 'scrollBehavior' in document.documentElement.style;

  window.scrollToView = (elem) => {
    if (supportsNativeSmoothScroll) {
      window.scrollTo({
        behavior: 'smooth',
        left: 0,
        top: elem.getBoundingClientRect().top + window.pageYOffset
      });
    } else {
      elem.scrollIntoView({behavior: "smooth", block: "end", inline: "nearest"});
    }
  }

  document.querySelectorAll('.scrollto').forEach((link) => {
    var target = link.getAttribute('href');
    target = target.replaceAll('#', '');
    target = document.getElementById(target);
    link.addEventListener('click', function (event) {
      event.preventDefault();
      scrollToView(target);
    }, false);
  });
}

function versionGreaterThan(versionA, versionB) {
  var a = (versionA || '0').toString().split('.').map(function (n) { return parseInt(n, 10) || 0; });
  var b = (versionB || '0').toString().split('.').map(function (n) { return parseInt(n, 10) || 0; });
  for (var i = 0; i < Math.max(a.length, b.length); i++) {
    var na = a[i] || 0;
    var nb = b[i] || 0;
    if (na > nb) return true;
    if (na < nb) return false;
  }
  return false;
}

function detectMacArchFromWebGL() {
  try {
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return 'unknown';

    var renderer = '';
    var debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
    }
    if (!renderer) {
      renderer = String(gl.getParameter(gl.RENDERER) || '');
    }

    var hasArmTextureExt = false;
    var hasDesktopS3tc = false;
    if (typeof gl.getSupportedExtensions === 'function') {
      var exts = gl.getSupportedExtensions() || [];
      hasArmTextureExt =
        exts.indexOf('WEBGL_compressed_texture_astc') !== -1 ||
        exts.indexOf('WEBGL_compressed_texture_etc') !== -1 ||
        exts.indexOf('WEBGL_compressed_texture_etc1') !== -1 ||
        exts.indexOf('WEBGL_compressed_texture_pvrtc') !== -1;
      hasDesktopS3tc = exts.indexOf('WEBGL_compressed_texture_s3tc') !== -1;
    } else if (typeof gl.getExtension === 'function') {
      hasArmTextureExt = !!(
        gl.getExtension('WEBGL_compressed_texture_astc') ||
        gl.getExtension('WEBGL_compressed_texture_etc') ||
        gl.getExtension('WEBGL_compressed_texture_etc1') ||
        gl.getExtension('WEBGL_compressed_texture_pvrtc')
      );
      hasDesktopS3tc = !!gl.getExtension('WEBGL_compressed_texture_s3tc');
    }

    var loseCtx = gl.getExtension('WEBGL_lose_context');
    if (loseCtx && typeof loseCtx.loseContext === 'function') {
      loseCtx.loseContext();
    }

    if (/apple\s*m\d/i.test(renderer)) {
      return 'arm';
    }
    if (/\b(intel|amd|ati|radeon|nvidia|geforce)\b/i.test(renderer)) {
      return 'x86';
    }
    // Safari masks UNMASKED_RENDERER_WEBGL to generic "Apple GPU" on both Apple Silicon and modern Intel Macs.
    // Apple Silicon GPUs natively expose ASTC/ETC/PVRTC extensions; Intel/AMD Macs expose desktop S3TC without them.
    if (/apple\s+gpu/i.test(renderer)) {
      if (hasArmTextureExt) return 'arm';
      if (hasDesktopS3tc) return 'x86';
      return 'unknown';
    }
    if (hasArmTextureExt) {
      return 'arm';
    }
    return 'unknown';
  } catch (e) {
    return 'unknown';
  }
}

function initOS() {
  let OSName = 'Unknown OS';
  var ua = navigator.userAgent;
  var platform = (navigator.platform || '').toLowerCase();
  var macWebglArch = null;

  if (ua.indexOf('Mac') === -1 && /armv[67]l|aarch64/.test(platform)) {
    OSName = /aarch64/.test(platform) ? 'Raspberry Pi 64' : 'Raspberry Pi';
  }
  if (ua.indexOf('Raspberry') !== -1 || ua.indexOf('Raspbian') !== -1) {
    OSName = (/aarch64|arm64/i.test(ua) || /aarch64/.test(platform)) ? 'Raspberry Pi 64' : 'Raspberry Pi';
  }

  if (OSName !== 'Unknown OS') {
    // Already identified as Raspberry Pi
  } else if (ua.indexOf('Win') !== -1) {
    OSName = 'Windows';
  } else if (ua.indexOf('Mac') !== -1 && ua.indexOf('iPhone') === -1 && ua.indexOf('iPad') === -1) {
    if (/arm64|aarch64/i.test(ua) || /arm64|aarch64/i.test(platform)) {
      macWebglArch = 'arm';
      OSName = 'MacOS ARM';
    } else {
      macWebglArch = detectMacArchFromWebGL();
      OSName = (macWebglArch === 'x86') ? 'MacOS Legacy' : 'MacOS ARM';
    }
  } else if (ua.indexOf('iPod') !== -1 || ua.indexOf('iPad') !== -1 || ua.indexOf('iPhone') !== -1) {
    OSName = "iOS";
  } else if (ua.indexOf('Android') !== -1) {
    OSName = 'Android';
  } else if (ua.indexOf('Linux') !== -1) {
    var isArm = ua.indexOf('arm') !== -1 || ua.indexOf('aarch64') !== -1 || /aarch64|armv[67]l|arm64/i.test(ua);
    OSName = (/aarch64|arm64/i.test(ua)) ? 'Raspberry Pi 64' : (isArm ? 'Raspberry Pi' : 'Linux');
  }

  let os = OSName.toLowerCase().replace(/\s+/g, '-');

  function applyDetectedOS(selectedOs) {
    document.querySelectorAll('.detect-os').forEach((entry) => {
      var target = entry.querySelector('.' + selectedOs);
      if (target) {
        var all = entry.querySelectorAll('.os');
        all.forEach((one) => {
          one.classList.add('hide');
        });
        target.classList.remove('hide');
      }
    });
  }
  applyDetectedOS(os);

  if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
    navigator.userAgentData.getHighEntropyValues(['architecture', 'bitness', 'platform', 'platformVersion']).then(function (hints) {
      var plat = String(hints.platform || '').toLowerCase();
      var arch = String(hints.architecture || '').toLowerCase();
      var pv = String(hints.platformVersion || '0');
      if (plat === 'linux' && arch === 'arm') {
        applyDetectedOS('raspberry-pi');
      } else if ((plat === 'mac' || plat === 'macos') && /^arm/i.test(arch)) {
        applyDetectedOS('macos-arm');
      } else if ((plat === 'mac' || plat === 'macos') && /^x86/i.test(arch) && macWebglArch !== 'arm') {
        if (versionGreaterThan(pv, '30.0.0')) {
          applyDetectedOS('macos-intel');
        } else {
          applyDetectedOS('macos-legacy');
        }
      }
    }).catch(function () {});
  }

  return os;
}

function initReveal() {
  AOS.init();
}

function initRedirect() {
  window.DoTheRedirect = (url) => {
    window.location = url;
  }
  window.ThankYouRedirect = (redirect_link) => {
    var RedirectURL = redirect_link;
    var RedirectPauseSeconds = 5;
    setTimeout("DoTheRedirect('" + RedirectURL + "')", parseInt(RedirectPauseSeconds * 1000));
  }
}
