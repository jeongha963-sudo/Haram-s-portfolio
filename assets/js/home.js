(() => {
  const hero = document.querySelector('.home-hero');
  const header = document.querySelector('#header');
  if (hero && header) {
    const updateHeight = () => hero.style.setProperty(
      '--home-header-height', header.getBoundingClientRect().height + 'px'
    );
    updateHeight();
    if ('ResizeObserver' in window) {
      new ResizeObserver(updateHeight).observe(header);
    } else {
      window.addEventListener('resize', updateHeight);
    }
  }

  const video = document.querySelector('#hero-video');
  const control = document.querySelector('#motion-control');
  if (!video || !control) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let failed = false;

  function sync() {
    control.setAttribute('aria-label', video.paused ? '배경 영상 재생' : '배경 영상 일시정지');
    control.firstElementChild.textContent = video.paused ? '▶' : 'Ⅱ';
  }

  function showPoster() {
    failed = true;
    video.pause();
    video.hidden = true; // home.css already paints the same poster underneath.
    control.hidden = true;
  }

  async function play() {
    if (failed) return;
    video.muted = true;
    try {
      await video.play();
    } catch (error) {
      // A policy block can be retried with a click. A pause can abort play().
      if (error.name === 'NotSupportedError' || video.error) showPoster();
    }
    sync();
  }

  video.addEventListener('error', showPoster);
  video.querySelector('source')?.addEventListener('error', showPoster);
  if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
    showPoster();
    return;
  }

  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  control.addEventListener('click', () => {
    userPaused = !video.paused;
    if (userPaused) video.pause();
    else play();
  });

  const onMotionChange = event => {
    if (event.matches) video.pause();
    else if (!userPaused) play();
  };
  if (reduced.addEventListener) reduced.addEventListener('change', onMotionChange);
  else reduced.addListener(onMotionChange);

  control.hidden = false;
  sync();
  if (!reduced.matches) play();
})();
