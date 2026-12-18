const search=document.querySelector('input')
search.oninput=()=>document.querySelectorAll('output').forEach((out,i)=>{
const cards=document.querySelectorAll(i?'.demo article':'#cards article')
let n=0
for(const card of cards){card.hidden=!card.textContent.toLowerCase().includes(search.value.trim().toLowerCase());if(!card.hidden)n++}
out.textContent=n+' / '+cards.length+' 組'
})

const clearSearch=document.querySelector('#clear')
clearSearch.onclick=()=>{search.value='';search.oninput();search.focus()}
search.onkeydown=e=>{if(e.key==='Escape')clearSearch.click()}
