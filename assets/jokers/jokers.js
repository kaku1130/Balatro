const types={'+c':'Chips Jokers','+m':'Additive Mult Jokers','Xm':'Multiplicative Mult Jokers','++':'Chips & Additive Mult Jokers','!!':'Effect Jokers','...':'Retrigger Jokers','+$':'Economy Jokers'}
const q=s=>document.querySelector(s),rows=[...document.querySelectorAll('.joker')],search=q('input'),tip=q('#tip')

// Keep mentions in another Joker's notes out of the catalog search.
const searchIndex = new Map(rows.map(row => [
  row, ['.card-heading', '.effect'].map(selector => row.querySelector(selector).textContent)
    .join(' ').toLowerCase().replace(/\s+/g, ' ')
]))
let timer
function hide(){clearTimeout(timer);tip.hidden=true}
for(let b of document.querySelectorAll('.code')){
let label=b.textContent+'  '+types[b.textContent]
b.setAttribute('aria-label',label)
function show(){hide();timer=setTimeout(()=>{
tip.textContent=label;tip.hidden=false
let r=b.getBoundingClientRect()
tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,r.left+(r.width-tip.offsetWidth)/2))+'px'
tip.style.top=(r.top>tip.offsetHeight+10?r.top-tip.offsetHeight-8:r.bottom+8)+'px'
},380)}
b.onmouseenter=b.onfocus=b.onclick=show;b.onmouseleave=b.onblur=hide
}
q('.page-scroll').onscroll=window.onscroll=window.onresize=hide
document.onkeydown=e=>{if(e.key==='Escape')hide()}

const groups=[[q('#type'),'type'],[q('#rarity'),'rarity']]
const buttons=[...document.querySelectorAll('.group button')]
q('#clear').onclick=()=>{search.value='';filter();search.focus()}
search.onkeydown=e=>{if(e.key==='Escape')q('#clear').click()}
function filter(){


 hide()
 const active=groups.map(([g,i])=>[Array.from(g.querySelectorAll('[aria-pressed=true]'),b=>b.textContent),i])
 const term=search.value.trim().toLowerCase()
 let count=0
 for(const r of rows){
  r.hidden=active.some(([values,i])=>values.length&&!values.includes(r.dataset[i]))||!searchIndex.get(r).includes(term)
  if(!r.hidden)count++
 }
 q('output').textContent=count+' / '+rows.length
 q('.page-scroll').scrollTop=0
}
for(const b of buttons){
 b.setAttribute('aria-pressed','false')
 b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');filter()})
}
search.oninput=filter

filter()
