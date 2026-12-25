// Keep the supplied audio. Only play on a direct gesture.
const videos = document.querySelectorAll('video')
for (const video of videos) {
  const wrap = document.createElement('div')
  wrap.className = 'player'
  const button = document.createElement('button')
  button.setAttribute('aria-label','播放原音影片・'+video.getAttribute('aria-label'))
  video.before(wrap)
  wrap.append(video,button)
  video.controls = false
  button.onclick = async()=>{
    button.remove()
    video.controls = true
    try { await video.play() } catch { /* native controls remain available */ }
  }
  video.onplay = ()=>{
    for (const other of videos) if (other!==video) other.pause()
  }
}
