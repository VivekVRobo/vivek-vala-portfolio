const find = selector => document.querySelector(selector)
const menu=find('.menu')
const setMenu=open=>{
  menu.setAttribute('aria-expanded',String(open))
  menu.textContent=open?'Close':'Menu'
  find('#menu').classList.toggle('open',open)
  if(open) find("#menu a").focus()
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)})
matchMedia('(max-width:840px)').addEventListener('change',()=>setMenu(false))
const demo=find('#demo')
if(demo && typeof demo.showModal==='function'){
  const video=demo.querySelector('video')
  find('.watch').addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    demo.showModal()
    // Native controls stay available if the browser requires a second tap.
    video.play().catch(()=>{})
  })
  demo.addEventListener('click',event=>{
    if(event.target===demo)demo.close()
  })
  demo.addEventListener('close',()=>video.pause())
  window.addEventListener('pagehide',()=>{if(demo.open)demo.close()})
}
const copyAddress=find('#copyAddress')
if(copyAddress && navigator.clipboard?.writeText){
  const status=find('#copyStatus')
  let clearStatus
  copyAddress.hidden=false
  copyAddress.onclick=async()=>{
    clearTimeout(clearStatus)
    try {
      await navigator.clipboard.writeText(find('.address a').textContent)
      status.textContent='Email copied'
    } catch {
      status.textContent='Select the email address to copy it.'
    }
    clearStatus=setTimeout(()=>{status.textContent=''},3000)
  }
}
if(find('#query')){
  const query=find('#query'),layout=find('#layout')
  const tabs=[...document.querySelectorAll('[data-filter]')]
  const rows=[...document.querySelectorAll('.project')]
  const params=new URLSearchParams(location.search)
  let group=tabs.find(t=>t.dataset.filter===params.get('area'))?.dataset.filter||''
  query.value=params.get('q')||''
  let list=params.get('view')==='list'
  function filter(){
    const term=query.value.toLowerCase().trim()
    let count=0
    for(const row of rows){
      row.hidden=(group!=='' && group!==row.dataset.group)||!row.dataset.search.includes(term)
      if(!row.hidden)count++
    }
    for(const t of tabs)t.setAttribute('aria-pressed',String(t.dataset.filter===group))
    find('#results').classList.toggle('list',list)
    layout.setAttribute('aria-pressed',String(list))
    layout.querySelector('path').setAttribute('d',list?'M3 6h7M14 6h7M3 18h7M14 18h7':'M3 5h18M3 12h18M3 19h18')
    layout.title=list?'Show gallery':'Show list'
    find('#count').textContent=count+' project'+(count===1?'':'s')
    find('#empty').hidden=count>0
    const url=new URL(location.href)
    for(const [key,val] of [['q',query.value],['area',group],['view',list?'list':'']]){
      if(val)url.searchParams.set(key,val)
      else url.searchParams.delete(key)
    }
    if(location.href!==url.href)history.replaceState(null,'',url)
  }
  for(const tab of tabs)tab.onclick=()=>{group=tab.dataset.filter;filter()}
  layout.hidden=false
  layout.onclick=()=>{list=!list;filter()}
  query.oninput=filter
  find('#clear').onclick=()=>{query.value=group='';filter();query.focus()}
  window.addEventListener('pageshow',filter)
  filter()
}
if(find('#print'))find('#print').onclick=()=>window.print()
if(find('#mail')){
  const address=find('main [href^="mailto:"]').getAttribute('href')
  find('#copy').onclick=async e=>{
    try{await navigator.clipboard.writeText(address.slice(7));e.target.textContent='Email copied'}
    catch{e.target.textContent='Copy the address above'}
  }
  find('#mail').onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(e.target)
    location.href=address+'?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(data.get('message'))
  }
}
if(find('#draft')){
  const key='vivek.drafts.1',form=find('#draft'),item=find('#item'),status=find('#saved')
  const fields=[...form.querySelectorAll('textarea')]
  let data=JSON.parse(find('#records').textContent)
  const valid=arr=>Array.isArray(arr)&&arr.length===data.length&&arr.every((p,i)=>p?.id===data[i].id&&fields.every(f=>typeof p[f.name]==='string'))
  try{
    const local=JSON.parse(localStorage.getItem(key))
    if(valid(local))data=local
  }catch{status.textContent='Could not open browser storage.'}
  function render(){fields.forEach(f=>f.value=data[item.value][f.name])}
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));status.textContent='Saved in this browser.'}
    catch{status.textContent='Storage unavailable. Export a copy.'}
  }
  render()
  item.onchange=render
  fields.forEach(f=>f.oninput=()=>{data[item.value][f.name]=f.value;status.textContent='Unsaved changes'})
  form.onsubmit=e=>{e.preventDefault();save()}
  find('#export').onclick=()=>{
    const a=document.createElement('a')
    a.download='project-drafts.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  find('#import').onchange=async e=>{
    if(!e.target.files[0])return
    try{
      const incoming=JSON.parse(await e.target.files[0].text())
      if(!valid(incoming))throw Error()
      if(confirm('Replace all current project drafts with this file?')){data=incoming;render();save()}
    }catch{status.textContent='Choose a JSON file from this editor.'}
    e.target.value=''
  }
}

// Illustrative traces, independent of recordings and hardware.
if(find('#example')){
  const range=find('#example'),readout=find('#readout')
  function updateExample(){
    const value=Number(range.value)
    if(find('#part')){
      find('#part').style.left=value+'%'
      readout.textContent=value<45?'Approaching':value===45?'Send one command':value<=55?'Already triggered':'Clear of zone'
    }else{
      let total=0,weighted=0
      document.querySelectorAll('.detector').forEach((lamp,i)=>{
        const strength=Math.exp(-(((value-20-i*15)/10)**2))
        total+=strength
        weighted+=strength*(i-2)
        lamp.style.setProperty('--strength',strength)
      })
      find('#stripe').style.left=value+'%'
      const pos=weighted/total
      readout.textContent=total<.2?'Line lost':Math.abs(pos)<.06?'Centred':(pos<0?'Left ':'Right ')+Math.abs(pos).toFixed(2)
    }
  }
  range.oninput=updateExample
  updateExample()
}
