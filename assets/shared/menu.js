(() => {
  const menu = document.querySelector('header .core')
  const embedded = window !== parent && new URLSearchParams(location.search).get('embedded') === '1'
  if (embedded) {
    document.querySelector('body > header').hidden = true
    window.addEventListener('message', event => {
      if (event.source !== parent || event.data?.type !== 'section') return
      document.getElementById(event.data.anchor)?.scrollIntoView()
    })
    document.addEventListener('pointerdown', () => parent.postMessage({type:'close-menu'}, '*'))
    document.addEventListener('click', event => {
      const link = event.target.closest('a')
      if (!link || link.target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const match = link.getAttribute('href')?.match(/^([A-Za-z_]+)\.html(?:#(.*))?$/)
      if (!match) return
      event.preventDefault()
      parent.postMessage({type:'navigate', page:match[1], anchor:match[2]}, '*')
    })
  }
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false
  })
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    if (embedded) parent.postMessage({type:'close-menu'}, '*')
    if (menu.open) {
      menu.open = false
      menu.querySelector('summary').focus()
    }
  })
})()
