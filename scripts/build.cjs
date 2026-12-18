const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')
const pages = JSON.parse(read('data/shared/pages.json'))
const navigation = JSON.parse(read('data/shared/navigation.json'))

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
    : `<h2 class="card-title"><a class="card-wiki" ${href}>${names}</a></h2>`
  const effectTag = joker ? 'h3' : 'div'
  return `
<div class="card-heading">
  ${joker ? '<span class="number">#' + card.number + '</span>' : ''}
  ${title}
  ${joker ? card.typeHtml : ''}
</div>
<a class="card-image" ${href}><img src="${card.image}" alt="${card.name}"></a>
<${effectTag} class="effect" lang="en">${card.effect}</${effectTag}>`
}

function content(slug) {
  const dir = 'data/' + slug + '/'
  const template = read(dir + 'content.html')
  if (!template.includes('{{')) return template
  const cards = JSON.parse(read(dir + 'catalog.json'))
  if (slug === 'jokers') {
    const notes = JSON.parse(read(dir + "contents.json"))
    const entries = cards.map(card =>
      `<article class="joker" data-rarity="${card.rarity}" data-type="${card.type}">${cardView(card, slug)}
<details class="joker-contents">
  <summary>📋 Contents</summary>
  <div class="wiki-copy" lang="en">${notes[card.url]}</div>
</details>
</article>`)
    return template.replace('{{jokers}}', () => entries.join('\n'))
  }
  return template.replace(/{{card:(\d+)}}/g, (_, i) => {
    const card = cards[i]
    if (slug === 'vouchers') {
      const pair = card.items.map(item =>
        `<div class="voucher" id="${item.id}">${cardView(item, slug)}</div>`)
      return '<article>' + pair.join('\n') + card.details + '</article>'
    }
    return `<article id="${card.id}">${cardView(card, slug)}</article>`
  })
}

function render(page) {
  return [
    '<!doctype html>', '<html lang="zh-Hant">', '<head>',
    '<meta charset="utf-8">',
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
