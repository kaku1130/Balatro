const search = document.querySelector('.lookup input')
const pairs = [...document.querySelectorAll('#cards article')]
const clearSearch = document.querySelector('#clear')

function filterVouchers() {
  const term = search.value.trim().toLowerCase()
  for (const pair of pairs) pair.hidden = !pair.textContent.toLowerCase().includes(term)
}
search.addEventListener('input', filterVouchers)
clearSearch.addEventListener('click', () => {
  search.value = ''
  filterVouchers()
  search.focus()
})
search.addEventListener('keydown', event => {
  if (event.key === 'Escape') clearSearch.click()
})
