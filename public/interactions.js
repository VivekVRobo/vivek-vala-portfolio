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
if(find('#query')){
  const query=find('#query'), group=find('#group')
  function filter(){
    let count=0
    for(const row of document.querySelectorAll('.project')){
      row.hidden=(group.value!=='' && group.value!==row.dataset.group)||!row.dataset.search.includes(query.value.toLowerCase().trim())
      if(!row.hidden)count++
    }
    find('#count').textContent=count+' project'+(count===1?'':'s')
    find('#empty').hidden=count>0
  }
  query.oninput=group.onchange=filter
  find('#clear').onclick=()=>{query.value=group.value='';filter();query.focus()}
  window.addEventListener('pageshow',filter)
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
if(find('#angles')){
  const form=find('#angles')
  function updateArm(){
    let x=0,y=0,angle=0,lines='',joints=''
    form.querySelectorAll('input').forEach((range,i)=>{
      const length=[100,80,50][i]
      angle+=Number(range.value)*Math.PI/180
      range.previousElementSibling.textContent=range.value+'°'
      const nx=x+length*Math.cos(angle),ny=y-length*Math.sin(angle)
      lines+=`<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" stroke="#d5e5cc" stroke-width="17"/>`
      joints+=`<circle cx="${x}" cy="${y}" r="12" stroke="#d5e5cc" stroke-width="4" fill="#191e1a"/>`
      x=nx;y=ny
    })
    find('#links').innerHTML=lines+joints+`<circle cx="${x}" cy="${y}" r="11" fill="#ff601e"/>`
    find('#coords').textContent=`Tip   X ${x.toFixed(1)}  /  Y ${(-y).toFixed(1)} mm`
  }
  form.oninput=updateArm
  form.onreset=e=>{e.preventDefault();form.querySelectorAll('input').forEach(r=>r.value=r.defaultValue);updateArm()}
  updateArm()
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
