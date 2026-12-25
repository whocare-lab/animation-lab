// 每次只解碼一張原圖。移除相片中繼資料，保留透明貼紙。
export async function readImage(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const ratio = Math.min(1, 1280 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * ratio))
    canvas.height = Math.max(1, Math.round(image.height * ratio))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/webp', 0.9)
    canvas.width = 0
    return data
  } finally { URL.revokeObjectURL(url) }
}

export async function exportBook(pages, render, flatten, Zip) {
  const zip = new Zip()
  const dialog = document.querySelector('dialog')
  const results = dialog.querySelector('section')
  const urls = []
  const release = () => {
    results.replaceChildren()
    urls.forEach(url => URL.revokeObjectURL(url))
  }
  function download(blob, name) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    urls.push(link.href)
    link.download = name
    results.append(link)
    return link
  }
  await document.fonts.ready
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  try {
    for (const [index, page] of pages.entries()) {
      await Promise.all(Array.from(page.querySelectorAll('img'), image => image.decode()))
      const canvas = await render(page, {
        scale: 2, backgroundColor: '#FDFBF7', logging: false,
        onclone(doc, node) {
          for (let el = node; el; el = el.parentElement) {
            el.style.opacity = '1'
            el.style.transition = 'none'
            el.removeAttribute('inert')
          }
          node.querySelectorAll('button').forEach(el => el.remove())
          const note = node.querySelector('textarea[maxlength="500"]') || node.querySelectorAll('textarea')[1]
          if (note) {
            // 長篇隨筆也要完整印在紙上，避免超出文字區。
            let size = parseFloat(doc.defaultView.getComputedStyle(note).fontSize)
            const area = note.clientHeight
            while (note.scrollHeight > area + 1 && size > 6) {
              note.style.fontSize = (--size) + 'px'
              note.style.lineHeight = '1.32'
            }
          }
          flatten(doc, node)
        }
      })
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      canvas.width = 0
      if (!blob) throw Error('無法產生手札圖片')
      const name = '一日遊手札-' + (index + 1) + '.png'
      zip.file(name, blob)
      const link = download(blob, name)
      const image = new Image()
      image.src = link.href
      image.alt = '第 ' + (index + 1) + ' 頁預覽'
      link.append(image, '下載第 ' + (index + 1) + ' 頁')
    }
    const pack = download(await zip.generateAsync({type:'blob'}), '一日遊手札-'+new Date().toISOString().slice(0,10)+'.zip')
    pack.textContent = '下載全部圖片（ZIP）'
    results.prepend(pack)
    dialog.onclose = release
    dialog.showModal()
  } catch (error) { release(); throw error }
}
