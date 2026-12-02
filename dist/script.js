AOS.init();


window.onload = function() {
  var links = document.querySelectorAll('a[href^="#"]');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', function(event) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        event.preventDefault();
        var targetPos = target.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
      }
    });
  }

  initGlide();
}

//#region carousel (Glide + video)
function initGlide() {
  const glideEl = document.querySelector('.glide');
  if (!glideEl || typeof Glide === 'undefined') return;

  const DEFAULT_AUTOPLAY = 2000;
  const originalSlides = () => glideEl.querySelectorAll('.glide__slide:not(.glide__slide--clone)');
  const videos = Array.from(glideEl.querySelectorAll('.glide__slide video'));

  const glide = new Glide(glideEl, {
    type: 'carousel',
    perView: 3,
    focusAt: 'center',
    gap: 10,
    autoplay: DEFAULT_AUTOPLAY,
    hoverpause: false,
    breakpoints: {
      768: {
        perView: 1
      }
    }
  });

  // Reproduce el video solo cuando su slide está activo; pausa el resto (incluidos clones)
  const syncVideos = () => {
    const active = originalSlides()[glide.index];
    glideEl.querySelectorAll('.glide__slide video').forEach((v) => {
      if (active && active.contains(v)) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  };

  glide.on(['mount.after', 'run'], syncVideos);

  // Cuando termina el video, pasar al siguiente slide
  videos.forEach((v) => {
    v.addEventListener('ended', () => {
      const active = originalSlides()[glide.index];
      if (active && active.contains(v)) glide.go('>');
    });
  });

  // El slide con video dura lo que dura el video (+ margen; 'ended' avanza antes)
  const setVideoDurations = () => {
    videos.forEach((v) => {
      const slide = v.closest('.glide__slide');
      if (slide && isFinite(v.duration) && v.duration > 0) {
        slide.setAttribute('data-glide-autoplay', Math.ceil(v.duration * 1000) + 1500);
      }
    });
  };

  // Esperar la metadata de los videos para conocer su duración antes de montar
  let mounted = false;
  const mount = () => {
    if (mounted) return;
    mounted = true;
    setVideoDurations();
    glide.mount();
  };

  const pending = videos.filter((v) => v.readyState < 1);
  videos.forEach((v) => v.addEventListener('loadedmetadata', setVideoDurations));
  if (pending.length === 0) {
    mount();
  } else {
    let remaining = pending.length;
    pending.forEach((v) => {
      const done = () => { if (--remaining === 0) mount(); };
      v.addEventListener('loadedmetadata', done, { once: true });
      v.addEventListener('error', done, { once: true });
    });
    setTimeout(mount, 4000); // fallback
  }
}
//#endregion

//#region navbar
const navbar = document.getElementById('navbar');
const navlogo = document.getElementById('navlogo');
const navbarText = document.querySelector('#navbar ul');
const scrollPosition = () => window.scrollY;

const navbarSmall = () => {
  navlogo.classList.add("h-[50px]");
  navlogo.classList.remove("h-[100px]");

  navbarText.classList.add("text-sm");
  navbarText.classList.remove("text-xl");
}

const navbarNormal = () => {
  navlogo.classList.add("h-[100px]");
  navlogo.classList.remove("h-[50px]");

  navbarText.classList.remove("text-sm");
  navbarText.classList.add("text-xl");
}

const handleScroll = () => {
  if (scrollPosition() > 0) {
    navbarSmall();
  } else {
    navbarNormal();
  }
};

window.addEventListener('scroll', handleScroll);
//#endregion

//#region mobile navbar

//mobile navbar
const mobileNavButton = document.getElementById('mobile-nav-button');
const navbarMobile = document.getElementById('navbar-mobile');
const drawerNav = document.getElementById('drawer-nav');
const drawerItems = document.querySelectorAll('.drawer-item');
const closeDrawer = document.getElementById('close-drawer');

const hideNavbarMobile = () => {
  navbarMobile.classList.add('opacity-0');
  navbarMobile.classList.remove('z-40');
  navbarMobile.classList.add('-z-50');
}

const showNavbarMobile = () => {
  navbarMobile.classList.remove('opacity-0');
  navbarMobile.classList.add('z-40');
  navbarMobile.classList.remove('-z-50');
}

const showDrawer = () => {
  drawerNav.classList.remove('opacity-0');
  drawerNav.classList.add('z-50');
  drawerNav.classList.remove('-z-50');
  setTimeout(() => {
    drawerNav.style.transform = 'translateX(0)';
  }, 50);
}

const hideDrawer = () => {
  setTimeout(() => {
    drawerNav.style.transform = 'translateX(-100%)';
  }, 50);
  drawerNav.classList.add('opacity-0');
  drawerNav.classList.remove('z-50');
  drawerNav.classList.add('-z-50');
}

mobileNavButton.addEventListener('click', () => {
  showDrawer();
  hideNavbarMobile();
});
closeDrawer.addEventListener('click', () => {
  hideDrawer();
  showNavbarMobile();
});
drawerItems.forEach((item) => {
  item.addEventListener('click', () => {
    hideDrawer();
    showNavbarMobile();
  })
});
//#endregion

//#region background images
const backgroundImageSecondary = document.getElementById('background-image-secondary');
const imagesSecondary = ['img/bg/bg-02.jpeg', 'img/bg/bg-03.png', 'img/bg/bg-01.png'];
let indexSecondary = 0;

const backgroundImage = document.getElementById('background-image');
const images = ['img/bg/bg-01.png', 'img/bg/bg-02.jpeg', 'img/bg/bg-03.png'];
let index = 0;

setInterval(() => {
  index = (index + 1) % images.length;
  backgroundImage.style.opacity = '0';
  setTimeout(() => {
    backgroundImage.src = images[index];
    backgroundImage.style.opacity = '1';

    setTimeout(() => {
      indexSecondary = (indexSecondary + 1) % imagesSecondary.length;
      backgroundImageSecondary.src = imagesSecondary[indexSecondary];
    }, 1000)
  }, 1000);
}, 6000);
//#endregion

const productsModal = document.getElementById('products-modal');
const closeModal = document.getElementById('close-products-modal');
const openProductsModal = document.getElementById('open-products-modal');

openProductsModal.addEventListener('click', () => {
    window.setTimeout(() => {
    productsModal.classList.remove('opacity-0');
    productsModal.classList.add('opacity-100');
  }, 1);
});

closeModal.addEventListener('click', () => {
  window.setTimeout(() => {
    productsModal.classList.remove('opacity-100');
    productsModal.classList.add('opacity-0');
  }, 1);
});