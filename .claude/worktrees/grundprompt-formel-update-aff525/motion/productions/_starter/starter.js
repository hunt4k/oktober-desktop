// HyperFrames' WAAPI adapter seeks paused animations in document time.
// The final held state is the default, including reduced-motion previews.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const style = getComputedStyle(document.documentElement);
  const milliseconds = name => parseFloat(style.getPropertyValue(name));
  const ease = name => style.getPropertyValue(name).trim();
  const create = (element, frames, duration, delay, easing) => {
    const animation = element.animate(frames, { duration, delay, easing, fill: 'both', iterations: 1 });
    animation.pause();
    animation.currentTime = 0;
    return animation;
  };
  create(document.querySelector('.lt'), [
    { clipPath: 'polygon(0 100%, 0 100%, 0 100%)' },
    { clipPath: 'polygon(0 100%, 0 -100%, 200% 100%)' },
  ], milliseconds('--wied-dur-slow'), 500, ease('--wied-ease-emphasis'));
  document.querySelectorAll('.claim-line').forEach((line, index) => {
    create(line, [
      { transform: 'translateY(16px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 },
    ], milliseconds('--wied-dur-base'), 1000 + index * 80, ease('--wied-ease-standard'));
  });
}
