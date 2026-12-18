(() => {
  const menu = document.querySelector('header .core')
  const embedded = window !== parent && new URLSearchParams(location.search).get('embedded') === '1'
  const panel = document.querySelector('.page-scroll')
  function resetPage() {
    const input = panel.querySelector('.lookup input')
    if (input) {
      panel.querySelectorAll('#tools .group button[aria-pressed="true"]').forEach(button => {
        button.setAttribute('aria-pressed', 'false')
      })
      input.value = ''
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    panel.scrollTo({top:0, left:0, behavior:'instant'})
  }
  if (panel && !embedded) {
    document.querySelector('nav.pages').addEventListener('click', event => {
      if (!event.target.closest('a[aria-current="page"]') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      menu.open = false
      resetPage()
    })
  }
  if (embedded) {
    document.querySelector('body > header').hidden = true
    window.addEventListener('message', event => {
      if (event.source !== parent) return
      if (event.data?.type === 'reset-page') return resetPage()
      if (event.data?.type !== 'section') return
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
