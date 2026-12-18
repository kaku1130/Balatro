const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { pages, read, render, renderIndex, root } = require('./build.cjs')
const files = new Set(pages.map(page => page.file))
const index = read('index.html')
assert.equal(index, renderIndex())
assert.deepEqual(new Set([...index.matchAll(/data-file="([^"]+)"/g)].map(m => m[1])), files)
for (const [, file] of index.matchAll(/(?:href|src)="(assets\/[^"]+)"/g)) {
  assert(fs.existsSync(path.join(root, file)), file)
  if (file.endsWith('.js')) new Function(read(file))
}
for (const file of ['index.html', ...files]) {
  const html = read(file)
  for (const rel of ['icon', 'apple-touch-icon']) {
    assert(html.includes('<link rel="' + rel + '"') && html.includes('href="assets/shared/images/favicon.png"'), file)
  }
}
const images = new Set()
for (const page of pages) {
  const html = read(page.file)
  assert.equal(html === render(page), true, page.file + ' is stale. Run node scripts/build.cjs')
  assert(!html.includes('{{') && !html.includes('data:image'), page.file)
  const nav = html.match(/<nav class="pages">.*?<\/nav>/s)[0]
  assert.deepEqual(new Set([...nav.matchAll(/href="([^"]+)"/g)].map(m => m[1])), files)
  assert(nav.includes('href="' + page.file + '" aria-current="page"'))
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(https?:|#)/.test(url)) continue
    const local = url.split('#')[0]
    assert(fs.existsSync(path.join(root, local)), page.file + ' missing ' + local)
    if (local.includes('/images/')) images.add(local)
  }
  for (const script of page.scripts) new Function(read(script))
  if (html.includes('id="cards"') || page.slug === 'jokers') {
    const entries = JSON.parse(read('data/' + page.slug + '/catalog.json'))
    if (page.slug === 'jokers') {
      const notes = JSON.parse(read('data/jokers/contents.json'))
      assert.equal(html.match(/<details class="joker-contents">/g).length, entries.length)
      for (const entry of entries) assert(notes[entry.url]?.includes('Synergies'), entry.name)
    }
    const cards = entries.flatMap(entry => entry.items || [entry])
    assert.equal(html.match(/<article\b/g).length, entries.length, page.file)
    assert.equal(html.match(/class="card-image"/g).length, cards.length, page.file)
    assert.equal(html.match(/<h1 class="(?:rarity [a-z]+|card-title)">/g).length, cards.length)
    assert.equal(html.match(/<h3 class="effect" lang="en">/g).length, cards.length)
    assert(!html.includes('class="card-wiki"'))
    for (const card of cards) {
      assert(card.nameZh && html.includes('<span lang="zh-Hant">' + card.nameZh + '</span>'))
      assert(html.includes('src="' + card.image + '"'))
    }
  }
}
console.log('Verified index.html and ' + pages.length + ' pages and ' + images.size + ' local images.')
