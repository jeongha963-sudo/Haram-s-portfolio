(() => {
  const video = document.querySelector('#hero-video');
  const control = document.querySelector('#motion-control');
  if (!video || !control) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => { control.setAttribute('aria-label', video.paused ? '배경 영상 재생' : '배경 영상 일시정지'); control.firstElementChild.textContent = video.paused ? '▶' : 'Ⅱ'; };
  const play = () => { video.muted = true; video.play().catch(sync); };
  control.hidden = false;
  control.addEventListener('click', () => video.paused ? play() : video.pause());
  video.addEventListener('play',sync); video.addEventListener('pause',sync);
  if (!reduced.matches) play();
  if (reduced.addEventListener) reduced.addEventListener('change', e => { if(e.matches) video.pause(); });
  sync();
})();
