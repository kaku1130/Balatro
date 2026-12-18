const search = document.querySelector('.lookup input')
const cards = [...document.querySelectorAll('article')]
const clearButton = document.querySelector('#clear')

function filterCards() {
  const term = search.value.trim().toLowerCase()
  for (const card of cards) {
    card.hidden = !card.textContent.toLowerCase().includes(term)
  }
}

search.addEventListener('input', filterCards)
clearButton.addEventListener('click', () => {
  search.value = ''
  filterCards()
  search.focus()
})
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') clearButton.click()
})
