const $ = selector => document.querySelector(selector)
const cases = JSON.parse($('#cases').textContent)
const pick = $('#pick')
const form = $('form')
const outputs = [...document.querySelectorAll('pre')]
const labels = {
  CLOTHING:'服裝', POSE:'姿勢', OUTFIT:'服裝', COLOR:'吉他顏色',
  SFX1:'音效字 1', SFX2:'音效字 2'
}
const template = cases.length - 1
for (const [token,key] of cases[template][1].matchAll(/\[([^\]]+)\]/g)) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  label.textContent = labels[key] || key.replace('COMMENT','日文評語')
  input.name = key
  input.placeholder = token
  label.append(input)
  $('#fields').append(label)
}
function render(){
  const i = Number(pick.value)
  form.hidden = i !== template
  outputs.forEach((el,j)=>{
    const prompt = cases[i][j+1]
    el.textContent = i !== template ? prompt : prompt.replace(/\[([^\]]+)\]/g,
      (token,key)=>form.elements.namedItem(key)?.value.trim() || token)
  })
}
function choose(i){
  pick.value = String(i)
  history.replaceState(null,'','#case-'+(i+1))
  render()
}
function fromHash(){
  const match = /^#case-([1-5])$/.exec(location.hash)
  pick.value = String(match ? Number(match[1])-1 : 0)
  render()
}
window.addEventListener('hashchange',fromHash)
fromHash()
pick.onchange = ()=>choose(Number(pick.value))
$('#prev').onclick = ()=>choose((+pick.value+template)%cases.length)
$('#next').onclick = ()=>choose((+pick.value+1)%cases.length)
form.oninput = render
form.onreset = ()=>requestAnimationFrame(render)
form.onsubmit = e=>e.preventDefault()
let timer
function notify(message){
  clearTimeout(timer)
  $('#status').textContent = message
  timer = setTimeout(()=>$('#status').textContent='',3000)
}
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.onclick = async()=>{
    const el = outputs[button.dataset.copy]
    const value = el.textContent
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const selection = getSelection()
      const range = document.createRange()
      range.selectNodeContents(el)
      selection.removeAllRanges()
      selection.addRange(range)
      let copied = false
      try { copied = document.execCommand('copy') } catch {}
      if(!copied) {
        el.scrollIntoView({block:'nearest'})
        return notify('已選取文字，請長按或按 Ctrl／⌘ + C 複製')
      }
      selection.removeAllRanges()
    }
    notify(button.dataset.copy==='0'?'已複製圖片提示詞':'已複製影片提示詞')
  }
})
$('#download').href = URL.createObjectURL(new Blob(
  [JSON.parse($('#original').textContent)],{type:'text/markdown;charset=utf-8'}))
