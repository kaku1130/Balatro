const catalog = document.querySelector('#catalog')
const menu = document.querySelector('header .core')
const links = new Map([...document.querySelectorAll('nav.pages a')].map(link => [link.hash.slice(1), link]))
const frames = new Map()
let active

function showPage() {
  const [page, anchor] = location.hash.slice(1).split('/')
  const key = links.has(page) ? page : 'Jokers'
  const link = links.get(key)
  menu.open = false
  for (const item of links.values()) item.removeAttribute('aria-current')
  link.setAttribute('aria-current', 'page')
  document.title = 'Balatro · ' + link.textContent
  if (active) active.hidden = true
  if (!frames.has(key)) {
    const frame = document.createElement('iframe')
    frame.title = link.textContent
    frame.src = link.dataset.file + '?embedded=1'
    frame.addEventListener('load', () => { frame.dataset.loaded = '1' })
    frames.set(key, frame)
    catalog.append(frame)
  }
  active = frames.get(key)
  active.hidden = false
  if (anchor) {
    const frame = active
    const jump = () => frame.contentWindow.postMessage({type:'section', anchor}, '*')
    if (frame.dataset.loaded) jump()
    else frame.addEventListener('load', jump, {once:true})
  }
}

window.addEventListener('hashchange', showPage)
window.addEventListener('message', event => {
  if (!active || event.source !== active.contentWindow) return
  if (event.data?.type === 'close-menu') menu.open = false
  if (event.data?.type === 'navigate' && links.has(event.data.page)) {
    const dest = event.data.page + (event.data.anchor ? '/' + event.data.anchor : '')
    if (location.hash.slice(1) === dest) showPage()
    else location.hash = dest
  }
})
menu.addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false
})
showPage()
