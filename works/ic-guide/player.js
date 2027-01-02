(() => {
  const get = id => document.getElementById(id);
  const video = get('v');
  const buttons = S.map(([time, title, , , color]) => {
    const button = document.createElement('button');
    button.textContent = title;
    button.style.setProperty('--k', color);
    button.onclick = () => {
      video.currentTime = time;
      video.play().catch(() => {});
    };
    get('ch').append(button);
    return button;
  });
  let current = -1;
  function update() {
    const time = video.currentTime;
    let active = 0;
    buttons.forEach((button, i) => {
      const start = S[i][0];
      const end = S[i+1]?.[0] ?? video.duration;
      if (time + .001 >= start) active = i;
      const progress = end > start ? (time - start) / (end - start) : 0;
      button.style.setProperty('--p', Math.max(0, Math.min(1, progress)));
    });
    if (current === active) return;
    current = active;
    const [, title, english, description, color] = S[current];
    get('t').textContent = title;
    get('e').textContent = english;
    get('d').textContent = description;
    document.documentElement.style.setProperty('--c', color);
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === current));
  }
  let frame;
  function tick() {
    cancelAnimationFrame(frame);
    update();
    if (!video.paused) frame = requestAnimationFrame(tick);
  }
  video.onplay = tick;
  video.onseeked = video.ontimeupdate = video.onloadedmetadata = update;
  update();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) video.play().catch(() => {});
  const sound = get('sound'), loop = get('loop');
  if (sound) {
    const sync = () => sound.textContent = video.muted || !video.volume ? '開啟配樂' : '關閉配樂';
    sound.onclick = () => {
      video.muted = !video.muted && video.volume > 0;
      if (!video.volume) video.volume = 1;
      if (!video.muted) video.play().catch(() => {});
      sync();
    };
    video.onvolumechange = sync;
    sync();
  }
  if (loop) loop.onclick = () => {
    video.loop = !video.loop;
    loop.setAttribute('aria-pressed', video.loop);
  };
})();
