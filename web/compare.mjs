import {regions, seasons, validDay, scene} from './canada.mjs';

const el = id => document.getElementById(id);
const params = new URL(location.href).searchParams;
const today = new Date().toISOString().slice(0,10);
const dates = ['first','second'];
const slider = el('divider'), frame = el('photos');
const dayLabel = day => new Date(day).toLocaleDateString('en-CA',
  {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
for (const [id,label] of regions) el('region').add(new Option(id.toUpperCase()+' · '+label.split(',')[0],id));
if (regions.some(([id])=>id===params.get('region'))) el('region').value=params.get('region');
dates.forEach((key,i)=>{
  const input=el(key), day=params.get(key);
  input.min='2000-02-24';
  input.max=today;
  input.value=validDay(day,today)?day:seasons[i];
});
el('picker').hidden=el('date-controls').hidden=el('viewer').hidden=false;

function divide(percent) {
  slider.value=Math.round(percent);
  frame.style.setProperty('--split',slider.value+'%');
  slider.setAttribute('aria-valuetext',slider.value+'% left image, '+(100-slider.value)+'% right image');
}
slider.oninput=()=>divide(slider.value);
el('left-only').onclick=()=>divide(100);
el('right-only').onclick=()=>divide(0);
function drag(e) {
  const bounds=frame.getBoundingClientRect();
  divide(100*(e.clientX-bounds.left)/bounds.width);
}
frame.onpointerdown=e=>{
  frame.setPointerCapture(e.pointerId);
  drag(e);
};
frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId)) drag(e);};

// GIBS can return a successful, entirely black JPEG when there is no usable view.
function blank(img) {
  try {
    const canvas=document.createElement('canvas');
    canvas.width=96;
    canvas.height=72;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(img,0,0,96,72);
    return ctx.getImageData(0,0,96,72).data.every((value,i)=>i%4===3 || value===0);
  } catch {
    return false; // Keep the original image when browser privacy controls prevent sampling.
  }
}

function show(update) {
  if (!el('scene-form').reportValidity()) return;
  const region=regions.find(([id])=>id===el('region').value);
  const url=new URL(location.href);
  url.searchParams.set('region',region[0]);
  el('landmark').textContent=region[5];
  el('view-heading').textContent=region[1];
  frame.replaceChildren();
  divide(50);
  const links=[], states=['Loading','Loading'];
  const status=()=>{
    const line=el('scene-status');
    line.replaceChildren('NASA Worldview · ');
    links.forEach((link,i)=>{
      if(i) line.append(' · ');
      line.append(link);
      if(states[i]) line.append(' ('+states[i]+')');
    });
  };
  dates.forEach((key,i)=>{
    const day=el(key).value, side=i?'Right':'Left';
    url.searchParams.set(key,day);
    const {image,map}=scene(region,day);
    const link=document.createElement('a');
    link.href=map;
    link.textContent=side+' · '+dayLabel(day);
    links.push(link);
    const panel=document.createElement('div'), img=new Image(), label=document.createElement('span');
    label.textContent=dayLabel(day);
    img.alt='Terra MODIS view of '+region[1]+' on '+dayLabel(day);
    img.draggable=false;
    img.referrerPolicy='no-referrer';
    panel.append(img,label);
    frame.append(panel);
    function done(message) {
      if(!panel.isConnected) return;
      states[i]=message;
      status();
    }
    img.crossOrigin='anonymous';
    img.onload=()=>done(blank(img)?'The image is black. Try another day.':'');
    img.onerror=()=>{
      img.remove();
      panel.append('Image unavailable');
      done('Image unavailable here. Try the map or another day.');
    };
    img.src=image;
  });
  status();
  url.hash='canada';
  if(update) history.replaceState(history.state,'',url);
  url.searchParams.delete('capture');
  el('share-view').href=url;
  if(update && el('view-heading').getBoundingClientRect().top<0) {
    el('view-heading').scrollIntoView({block:'start'});
  }
}
el('region').onchange=()=>show(true);
el('scene-form').onsubmit=e=>{e.preventDefault();show(true);};
el('seasons').onclick=()=>{
  dates.forEach((key,i)=>{el(key).value=seasons[i];});
  show(true);
};
show(false);
