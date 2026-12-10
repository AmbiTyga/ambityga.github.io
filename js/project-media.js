const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stacks = [...document.querySelectorAll('.media-stack')].map((element) => {
  const panels = [...element.querySelectorAll('.media-panel')];
  const button = element.querySelector('.video-toggle');
  const video = button?.querySelector('video');
  const stack = { element, panels, button, video, front: 0, playback: false, manualPlayback: null };

  if (video) {
    video.defaultPlaybackRate = 0.75;
    video.playbackRate = 0.75;
    button.addEventListener('click', () => {
      stack.manualPlayback = video.paused;
      queueUpdate();
    });
  }
  return stack;
});

let frameQueued = false;

function queueUpdate() {
  if (frameQueued) return;
  frameQueued = true;
  window.requestAnimationFrame(updateStacks);
}

function updateStacks() {
  frameQueued = false;
  for (const stack of stacks) {
    const { top, bottom, height } = stack.element.getBoundingClientRect();
    const viewport = window.innerHeight;
    const firstReveal = Math.min(height, viewport * 0.8) + 80;
    const next = 1 + Math.floor((viewport - top - firstReveal) / 140);
    const front = Math.max(0, Math.min(stack.panels.length - 1, next));

    if (front !== stack.front) {
      stack.panels[stack.front].classList.remove('is-front');
      stack.panels[front].classList.add('is-front');
      stack.front = front;
    }

    if (!stack.video) continue;
    const videoInFront = stack.panels[front] === stack.button;
    stack.button.disabled = !videoInFront;
    const playback = videoInFront && top < viewport && bottom > 0 && !document.hidden &&
      (stack.manualPlayback ?? !reduceMotion.matches);
    if (playback === stack.playback) continue;
    stack.playback = playback;
    if (playback) {
      stack.video.play().catch(() => {
        if (stack.video.paused) stack.playback = false;
      });
    } else {
      stack.video.pause();
    }
  }
}

window.addEventListener('scroll', queueUpdate, { passive: true });
window.addEventListener('resize', queueUpdate);
document.addEventListener('visibilitychange', queueUpdate);
reduceMotion.addEventListener('change', queueUpdate);
queueUpdate();
