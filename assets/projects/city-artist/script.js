const player = document.querySelector('#project-video');
const film = document.querySelector('#film');
const status = document.querySelector('#scene-status');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const videoURL = player.querySelector('source').src;
let downloaded = null;
let selected = 0;
let objectURL = null;
function message(text) {
  status.textContent = text;
  status.hidden = !text;
}
function isSeekable(time) {
  for (let i = 0; i < player.seekable.length; i++) {
    if (player.seekable.start(i) <= time && player.seekable.end(i) >= time) return true;
  }
  return false;
}
function readyForMetadata() {
  if (player.readyState > 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    player.addEventListener('loadedmetadata', resolve, { once: true });
    player.addEventListener('error', reject, { once: true });
  });
}
function playAt(time) {
  player.currentTime = Math.min(time, Number.isFinite(player.duration) ? Math.max(0, player.duration - .1) : time);
  message('');
  player.play().catch(() => message('재생 버튼을 눌러 선택한 장면을 확인하세요.'));
}
async function loadSeekableVideo() {
  // Some static hosts stream files without HTTP range support. Use the
  // unchanged MP4 as a seekable local Blob only when a scene is requested.
  if (!downloaded) {
    downloaded = fetch(videoURL, { cache: 'force-cache' }).then(async response => {
      if (!response.ok) throw new Error('Video download failed');
      const blob = await response.blob();
      if (!blob.size) throw new Error('Empty video');
      objectURL = URL.createObjectURL(blob);
      player.src = objectURL;
      player.load();
      await readyForMetadata();
    }).catch(error => {
      downloaded = null;
      if (objectURL) URL.revokeObjectURL(objectURL);
      objectURL = null;
      player.src = videoURL;
      throw error;
    });
  }
  return downloaded;
}
document.querySelectorAll('.frame-button').forEach(button => {
  button.addEventListener('click', async () => {
    const seconds = Number(button.dataset.time);
    if (!Number.isFinite(seconds)) return;
    const request = ++selected;
    film.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    if (isSeekable(seconds) && !downloaded) {
      playAt(seconds);
      return;
    }
    if (objectURL && player.readyState > 0 && isSeekable(seconds)) {
      playAt(seconds);
      return;
    }
    player.pause();
    message('선택한 장면을 준비하는 중…');
    try {
      await readyForMetadata();
      if (!objectURL && !isSeekable(seconds)) await loadSeekableVideo();
      else if (downloaded) await downloaded;
      if (request === selected) playAt(seconds);
    } catch (_) {
      if (request === selected) message('장면 이동이 지연됩니다. 영상 재생 버튼을 눌러주세요.');
    }
  });
});
window.addEventListener('pagehide', event => {
  if (!event.persisted && objectURL) URL.revokeObjectURL(objectURL);
});
