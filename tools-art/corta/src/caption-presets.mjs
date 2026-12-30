import {activeWordAt,animationMode,resolveWordTiming} from './word-timing.mjs';
// Existing presets retain their typography and safe areas. The ten numbered
// review styles use the same proportions and palette as the approved 720p renders.
const old=(weight,size,fill,outline,stroke,box,line,padding,margin,highlight='#ffe792',auto=false)=>({font:'Noto Sans',weight,size,fill,outline,stroke,box,line,padding,margin,highlight,auto});
const skin=(number,weight,size,fill,box,{font='Noto Sans',padding=30,align='center',...rest}={})=>({number,font,weight,size,fill,box,padding,align,...rest});
export const captionPresets=Object.freeze(Object.fromEntries(Object.entries({
 vulcao:old(900,65,'#ffffff','#19352c',0,'#214234',1.13,22,.155,'#ffe187',true),
 documentary:old(600,59,'#ffffff','#111315',6,null,1.19,10,.13),
 contrast:old(800,63,'#ffffff','#000000',0,'#090a0b',1.17,22,.13),
 reels:old(900,78,'#ffe099','#201b17',10,null,1.08,12,.22,'#fff2c4'),
 'linha-de-campo':skin(1,700,53,'#f6f7ef','#161f1ff6',{align:'left',padding:31,radius:12,step:59,highlight:'#a5ebc0'}),
 'serifa-editorial':skin(2,700,58,'#fff2d5','#221c19f6',{font:'Noto Serif Display',radius:9,padding:36,step:61,border:'#e8ca9f',highlight:'#ffdc9f'}),
 'cartao-gelo':skin(3,900,50,'#13272a','#eef4f4',{radius:16,step:55,border:'#9ebfc2',shadow:'#041013c8',highlight:'#c5e9dd',ink:'#13272a'}),
 'sinal-verde':skin(4,700,55,'#a5ebc0','#0a221bf7',{radius:15,step:59,other:'#f4f6ec',highlight:'#e1ff9d'}),
 arquivo:skin(5,500,41,'#ffe0aa','#16181bf8',{font:'Noto Sans Mono',align:'left',radius:5,padding:28,step:48,border:'#c29360',highlight:'#ffdfac'}),
 'faixa-urbana':skin(6,800,58,'#221b15','#ffdb6e',{align:'left',radius:2,padding:19,step:58,squeeze:.78,highlight:'#fdf0d0',ink:'#221b15'}),
 'voz-baixa':skin(7,600,42,'#f0f0e9','#171d1ff4',{radius:22,padding:25,step:46,border:'#919f94b4',highlight:'#fff0c5'}),
 'dois-planos':skin(8,900,54,'#fcfbf7','#0e1b2af8',{align:'left',radius:12,step:61,padding:27,other:'#9fe6ee',otherSize:43,otherWeight:600,border:'#77b4c2f0',highlight:'#abedf4'}),
 'pulso-de-leitura':skin(9,700,50,'#f3f1fd','#16182bfa',{radius:17,padding:28,step:56,highlight:'#ffe792',ink:'#251c20',auto:true}),
 'cartela-violeta':skin(10,700,50,'#2b1f38','#eee4fa',{radius:18,padding:34,step:55,border:'#9f71ba',shadow:'#523170f0',highlight:'#d2b3ee',ink:'#261633'}),
}).map(([id,style])=>[id,Object.freeze(style)])));
export const knownCaptionPreset=id=>typeof id==='string'&&Object.hasOwn(captionPresets,id);
export const wordAnimationEnabled=(preset,mode)=>animationMode(mode)==='word'||(animationMode(mode)==='auto'&&!!captionPresets[preset]?.auto);
export function simpleCaption(text){return String(text||'').replace(/<\/?(?:i|b|u|c(?:\.[^>\s]*)?)(?:\s[^>]*)?>|<v [^>]*>|<\/v>|<\d[\d:.]*>|\{\\[^}]*\}/gi,'').replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g,s=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':'\u00a0'})[s]);}
export const normalizedCaption=text=>simpleCaption(text).replace(/\r\n?/gu,'\n').split('\n').map(line=>line.trim().replace(/[^\S\n]+/gu,' ')).filter(Boolean).join('\n');
const round=(ctx,x,y,w,h,r,color,border,line=1)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,Math.max(0,r));ctx.fillStyle=color;ctx.fill();if(border){ctx.strokeStyle=border;ctx.lineWidth=line;ctx.stroke();}};
const rule=(ctx,x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
function rowsFor(clean,measure,max){
 const rows=[];let index=0;
 for(const paragraph of clean.split('\n')){
  let pos=0;
  while(pos<paragraph.length&&rows.length<4){
   let end=paragraph.length;
   if(measure(paragraph.slice(pos),rows.length)>max){
    const points=[...paragraph.slice(pos).matchAll(/ /gu)].map(x=>pos+x.index);
    end=points.findLast(x=>measure(paragraph.slice(pos,x),rows.length)<=max)??pos;
    if(end===pos){for(const ch of paragraph.slice(pos)){if(end>pos&&measure(paragraph.slice(pos,end+ch.length),rows.length)>max)break;end+=ch.length;}}
   }
   rows.push({text:paragraph.slice(pos,end),index:index+pos});pos=end+(paragraph[end]===' '?1:0);
   if(rows.length===4&&index+pos<clean.length){const last=rows[3];while(last.text&&measure(last.text+'…',3)>max)last.text=Array.from(last.text).slice(0,-1).join('');last.text+='…';}
  }
  index+=paragraph.length+1;if(rows.length===4)break;
 }
 return rows;
}
// The full shaped row is painted twice through a clip for the active word. A
// timing change never reflows a line, shifts adjacent words, or hides context.
export function paintWordRow(ctx,{row,x,y,size,fill,outline,stroke=0,active,highlight,ink='#201915',underline=false}){
 const {text,index}=row;
 const rtl=/^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text);
 ctx.textAlign='left';ctx.direction=rtl?'rtl':'ltr';
 const draw=(color,edge)=>{if(stroke){ctx.strokeStyle=edge;ctx.strokeText(text,x,y)}ctx.fillStyle=color;ctx.fillText(text,x,y);};
 draw(fill,outline);if(!active)return;
 const a=Math.max(0,active.index-index),b=Math.min(text.length,active.index+active.text.length-index);
 if(b<=a)return;
 const leftWidth=ctx.measureText(text.slice(0,a)).width,rightWidth=ctx.measureText(text.slice(0,b)).width;
 const left=x+(rtl?ctx.measureText(text).width-rightWidth:leftWidth),w=rightWidth-leftWidth;
 if(!(w>0))return;
 if(underline){rule(ctx,left,y+size*.39,w,Math.max(1,size*.06),highlight);return;}
 const space=ctx.measureText(' ').width,pad=Math.min(space*.25,size*.115),radius=size*.13;
 round(ctx,left-pad,y-size*.46,w+pad*2,size*.92,radius,highlight);
 ctx.save();ctx.beginPath();ctx.rect(left-pad,y-size*.67,w+pad*2,size*1.3);ctx.clip();
 ctx.fillStyle=ink;ctx.fillText(text,x,y);ctx.restore();
}
function font(s,size,i,italic){return `${italic?'italic ':''}${i>0&&s.otherWeight?s.otherWeight:s.weight} ${size}px "${s.font}", ${s.font==='Noto Serif Display'?'Georgia, serif':s.font==='Noto Sans Mono'?'monospace':'system-ui, sans-serif'}`;}
export function paintCaption(ctx,{text,cue,time,animation='auto',width,height,preset='vulcao',bottom}={}){
 const s=knownCaptionPreset(preset)?captionPresets[preset]:captionPresets.vulcao;
 const raw=text??cue?.text,clean=normalizedCaption(raw);if(!clean||!width||!height)return [];
 const active=Number.isFinite(time)&&wordAnimationEnabled(preset,animation)?activeWordAt(resolveWordTiming(cue,clean),time):null;
 const italic=/^(<i>|\{\\i1\})[\s\S]*(<\/i>|\{\\i0\})$/i.test(String(raw));
 const scale=width/(s.number?720:1080),size=s.size*scale,sq=s.squeeze||1;
 const sizeAt=i=>(i>0&&s.otherSize?s.otherSize:s.size)*scale;
 const measure=(line,i)=>{ctx.font=font(s,sizeAt(i),i,italic);return ctx.measureText(line).width*sq;};
 const max=width*(s.number?.74:preset==='reels'?.77:.86),pad=s.padding*scale;
 ctx.save();ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineCap='round';
 const rows=rowsFor(clean,measure,max),lengths=rows.map((r,i)=>measure(r.text,i)),lane=Math.max(...lengths),portrait=height/width>=1.25;
 const step=s.number?s.step*scale:size*s.line;
 const edge=bottom??height*(1-(s.number?(portrait?(s.number===7?.234:.232):.105):portrait?s.margin:Math.min(.12,s.margin*.68)));
 const top=Math.max(step*.1,edge-rows.length*step);
 const plateW=lane+pad*2,plateH=rows.length*step+pad*(s.number?1.1:.72);
 const x0=s.align==='left'?Math.min(67*scale,(width-plateW)/2):((width-plateW)/2),y0=top-pad*(s.number?.55:.36);
 if(s.box&&s.number!==6){
  if(s.shadow)round(ctx,x0+5*scale,y0+5*scale,plateW,plateH,(s.radius||12)*scale,s.shadow);
  round(ctx,x0,y0,plateW,plateH,(s.radius??s.padding*.45)*scale,s.box,s.border,Math.max(1,(s.number===10?3:1.6)*scale));
 }
 if(s.number===1)round(ctx,x0+14*scale,top-2*scale,6*scale,rows.length*step-5*scale,3*scale,'#96d6ae');
 if(s.number===2)rule(ctx,width*.5-38*scale,y0+plateH-17*scale,76*scale,3*scale,'#dba76c');
 if(s.number===4)rule(ctx,x0+25*scale,y0+plateH-16*scale,plateW-50*scale,2*scale,'#71bc97');
 if(s.number===5){rule(ctx,x0+17*scale,y0+13*scale,10*scale,9*scale,'#eab576');rule(ctx,x0+35*scale,y0+17*scale,Math.max(0,plateW-53*scale),scale,'#775d48');}
 if(s.number===10)for(const x of [x0+17*scale,x0+plateW-17*scale])round(ctx,x-2*scale,y0+plateH-13*scale,5*scale,5*scale,3*scale,'#8a559f');
 rows.forEach((row,i)=>{
  const shift=s.number===6?Math.min(i,2)*19*scale:0;
  const x=s.align==='left'?x0+pad+shift:(width-lengths[i])/2,y=top+(i+.54)*step,sz=sizeAt(i);
  if(s.number===6){const pillW=lengths[i]+pad*2;round(ctx,x-pad+6*scale,y-step*.56+5*scale,pillW,step+4*scale,2*scale,'#241c10c8');round(ctx,x-pad,y-step*.56,pillW,step+4*scale,2*scale,s.box);}
  ctx.save();if(sq!==1){ctx.translate(x,0);ctx.scale(sq,1);}
  ctx.font=font(s,sz,i,italic);ctx.lineWidth=Math.max(1,(s.stroke||0)*scale);
  paintWordRow(ctx,{row,x:sq===1?x:0,y,size:sz,fill:i&&s.other?s.other:s.fill,outline:s.outline,stroke:s.stroke,active,highlight:s.highlight,ink:s.ink,underline:preset==='reels'});
  ctx.restore();
 });
 ctx.restore();return rows.map(r=>r.text);
}
