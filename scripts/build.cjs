const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')
const pages = JSON.parse(read('data/shared/pages.json'))
const navigation = JSON.parse(read('data/shared/navigation.json'))

const icons = [
  '<link rel="icon" type="image/png" sizes="220x220" href="assets/shared/images/favicon.png">',
  '<link rel="apple-touch-icon" href="assets/shared/images/favicon.png">'
]

function header(file) {
  return read('data/shared/header.html').replace(/{{(bar|menu)}}/g, (_, group) =>
    navigation[group].map(item => {
      const active = item.file === file ? ' aria-current="page"' : ''
      return '<a href="' + item.file + '"' + active + '>' + item.label.replaceAll('&', '&amp;') + '</a>'
    }).join(''))
}

function cardView(card, slug) {
  const joker = slug === 'jokers'
  const href = 'href="' + card.url + '" target="_blank" rel="noopener noreferrer"'
  const names = `<span lang="en">${card.name}</span> <span lang="zh-Hant">${card.nameZh}</span>`
  const title = joker
    ? `<h1 class="rarity ${card.rarity.toLowerCase()}">${names}</h1>`
    : `<h1 class="card-title">${names}</h1>`
  const effect = card.effect.replace(/<(?:div|p)>/g, '<span class="effect-line">')
    .replace(/<\/(?:div|p)>/g, '</span>')
  return `
<div class="card-heading">
  ${card.number != null ? '<span class="number">#' + card.number + '</span>' : ''}
  ${title}
  ${joker ? card.typeHtml : ''}
</div>
<a class="card-image" ${href}><img src="${card.image}" alt="${card.name}"></a>
<h3 class="effect" lang="en">${effect}</h3>`
}

// Keep the source's tables, section anchors and nested lists intact.
function formatNotes(html) {
  return html
    .replace(/<(\/?)h[345]\b/g, '<$1h2')
    .replace(/<p\b([^>]*)>(.*?)<\/p>/gs, (match, attrs, text) =>
      text.replace(/<br\s*\/?>/g, '').trim() ? '<h3' + attrs + '>' + text + '</h3>' : '')
    .replace(/(<li\b[^>]*>)(.*?)(?=<\/?(?:li|ul|ol|h[23]|div|table|figure|pre)\b)/gs,
      (_, start, text) => start + (text.trim() ? '<h3>' + text.trim() + '</h3>' : ''))
}

function jokerNotes(html) {
  const notes = formatNotes(html)
  return notes.replace(/^([^]*?)(?=<(?:h[23]|ul|ol|div|table|figure)\b)/,
    intro => intro.trim() ? '<h3>' + intro.trim() + '</h3>\n' : '')
}

function content(slug) {
  const dir = 'data/' + slug + '/'
  const template = read(dir + 'content.html')
  if (!template.includes('{{')) return formatNotes(template)
  const cards = JSON.parse(read(dir + 'catalog.json'))
  if (slug === 'jokers') {
    const notes = JSON.parse(read(dir + "contents.json"))
    const entries = cards.map(card =>
      `<article class="joker" data-rarity="${card.rarity}" data-type="${card.type}">${cardView(card, slug)}
<details class="joker-contents">
  <summary><h2>📋 Contents</h2></summary>
  <div class="wiki-copy" lang="en">${jokerNotes(notes[card.url])}</div>
</details>
</article>`)
    return template.replace('{{jokers}}', () => entries.join('\n'))
  }
  return template.replace(/{{card:(\d+)}}/g, (_, i) => {
    const card = cards[i]
    if (slug === 'vouchers') {
      const pair = card.items.map(item =>
        `<div class="voucher" id="${item.id}">${cardView(item, slug)}</div>`)
      return '<article>' + pair.join('\n') + card.details.replace(
        /<div class="info"><strong>(.*?)<\/strong>(.*?)<\/div>/gs,
        '<div class="info"><h2>$1</h2><h3>$2</h3></div>') + '</article>'
    }
    return `<article id="${card.id}">${cardView(card, slug)}</article>`
  })
}

function render(page) {
  return [
    '<!doctype html>', '<html lang="zh-Hant">', '<head>',
    '<meta charset="utf-8">',
    ...icons,
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>' + page.title + '</title>',
    ...page.styles.map(file => '<link rel="stylesheet" href="' + file + '">'),
    '</head>', '<body>', header(page.file), content(page.slug).trimEnd(),
    ...page.scripts.map(file => '<script src="' + file + '"></script>'),
    '</body>', '</html>', ''
  ].join('\n')
}

function renderIndex() {
  const nav = header('Jokers.html').replace(/href="([A-Za-z_]+)\.html"/g,
    (_, key) => 'href="#' + key + '" data-file="' + key + '.html"')
  const styles = ['index/index', 'shared/navigation', 'shared/mobile', 'shared/scroll', 'shared/menu']
  return [
    '<!doctype html>', '<html lang="zh-Hant">', '<head>',
    '<meta charset="utf-8">',
    ...icons,
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>Balatro</title>',
    ...styles.map(name => '<link rel="stylesheet" href="assets/' + name + '.css">'),
    '</head>', '<body>', nav,
    '<main id="catalog"></main>',
    '<noscript>請開啟 JavaScript 或直接瀏覽 <a href="Jokers.html">Jokers</a>。</noscript>',
    '<script src="assets/shared/menu.js"></script>',
    '<script src="assets/index/index.js"></script>',
    '</body>', '</html>', ''
  ].join('\n')
}

if (require.main === module) {
  fs.writeFileSync(path.join(root, 'index.html'), renderIndex())
  for (const page of pages) fs.writeFileSync(path.join(root, page.file), render(page))
  console.log('Built index.html and ' + pages.length + ' pages.')
}
module.exports = { pages, render, renderIndex, read, root }
