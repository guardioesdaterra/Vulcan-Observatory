// Browser port of visual template 1: forest/paper, serif credit, photo strip, glass captions and torn-paper insert.
import {captionPresets, knownCaptionPreset, paintCaption} from './caption-presets.mjs';
const C={earth:'#183529',ink:'#10271c',dark:'#102b21',panel:'#234435',paper:'#f0e7c9',light:'#fdf7e5',gold:'#ffe187',muted:'#d3e2c4',edge:'#78917b'};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const sans='"Noto Sans", system-ui, sans-serif',serif='"Noto Serif Display", Georgia, serif';
const box=(ctx,x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};
const poly=(ctx,p)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();};
function write(ctx,s,x,y,size,face,color,{weight=700,align='left'}={}){
 ctx.font=`${weight} ${size}px ${face}`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.fillText(s,x,y);
}
function fit(ctx,text,width,size,face,max=2,weight=700){
 const chunks=String(text||'').trim().split(/\s+/u),measure=t=>ctx.measureText(t).width;
 for(let n=size;n>=Math.min(40,size);n-=2){
  ctx.font=`${weight} ${n}px ${face}`;const lines=[];let current='';
  for(const word of chunks){const next=current?`${current} ${word}`:word;if(current&&measure(next)>width){lines.push(current);current=word;}else current=next;}
  if(current)lines.push(current);
  if(lines.length<=max&&lines.every(x=>measure(x)<=width))return {lines,n};
 }
 const n=Math.min(40,size);ctx.font=`${weight} ${n}px ${face}`;const lines=[];let cur='';
 for(const ch of Array.from(chunks.join(' '))){if(measure(cur+ch)>width){lines.push(cur.trim());cur='';if(lines.length===max)break;}cur+=ch;}
 if(cur&&lines.length<max)lines.push(cur.trim());
 const hasMore=lines.join('').replace(/\s/g,'').length<chunks.join('').length;
 if(hasMore&&lines.length){while(measure(lines.at(-1)+'…')>width&&lines.at(-1).length)lines[lines.length-1]=lines.at(-1).slice(0,-1);lines[lines.length-1]+='…';}
 return {lines,n};
}
function leaf(ctx,x,y,s){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#9cb190';ctx.fillStyle='#9cb190';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,54);ctx.lineTo(51,0);ctx.stroke();
 for(let j=0;j<4;j++){const a=7+j*10,b=47-j*11;poly(ctx,[[a,b],[a-13,b-7],[a-11,b-15],[a-2,b-11]]);ctx.fill();poly(ctx,[[a,b],[a+13,b-1],[a+17,b-11],[a+6,b-8]]);ctx.fill();}ctx.restore();
}
function cover(ctx,img,x,y,w,h){const iw=img.width,ih=img.height,r=Math.max(w/iw,h/ih);ctx.drawImage(img,(iw-w/r)/2,(ih-h/r)/2,w/r,h/r,x,y,w,h);}
function photos(ctx,items,time,by){
 if(!items?.length)return;
 ctx.fillStyle=C.dark;ctx.fillRect(0,0,1080,386);
 const pos=Math.min(items.length-1,time/3.1),i=Math.floor(pos),x=i+smooth((pos-i-.75)/.25);
 for(let j=Math.max(0,i-1);j<=Math.min(items.length-1,i+2);j++){
  const px=293+(j-x)*510;ctx.save();box(ctx,px,59,494,308,23);ctx.clip();cover(ctx,items[j],px,59,494,308);ctx.restore();
  box(ctx,px,59,494,308,23);ctx.strokeStyle='#d4e0b2';ctx.lineWidth=2;ctx.stroke();
 }
 const credit=fit(ctx,by||'Imagens',700,34,sans,1);write(ctx,credit.lines.join(' '),64,44,credit.n,sans,C.light);
 write(ctx,`${String(Math.round(x)+1).padStart(2,'0')} / ${items.length}`,1016,44,27,sans,C.muted,{align:'right'});
 ctx.fillStyle='#345647';ctx.fillRect(64,375,952,4);ctx.fillStyle='#daca91';ctx.fillRect(64,375,952*(x+1)/items.length,4);
 ctx.fillStyle='#739381';ctx.fillRect(0,384,1080,2);
}
function title(ctx,clip,t){
 const d=smooth((t+.12)/.32)*smooth((5.1-t)/.45);if(d<=0||!clip.title?.trim())return;
 ctx.save();ctx.globalAlpha=d;ctx.translate(85,1035+(1-d)*28);
 const headline=fit(ctx,clip.title,688,76,serif,2,600),credit=fit(ctx,clip.credit,704,36,sans,1,600);
 const bottom=54+headline.lines.length*(headline.n*1.05)+ (credit.lines.length?59:29);
 const shape=[[0,21],[617,10],[703,13],[765,5],[858,20],[903,29],[901,bottom-24],[854,bottom-9],[624,bottom-7],[511,bottom],[24,bottom],[8,bottom-17]];
 ctx.fillStyle='rgba(10,27,18,.78)';poly(ctx,shape.map(([x,y])=>[x,y+7]));ctx.fill();
 ctx.fillStyle=C.panel;poly(ctx,shape);ctx.fill();
 ctx.strokeStyle=C.edge;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(28,34);ctx.lineTo(840,27);ctx.stroke();
 box(ctx,29,58,9,bottom-91,4);ctx.fillStyle=C.gold;ctx.fill();leaf(ctx,776,bottom-105,1.6);
 headline.lines.forEach((line,j)=>write(ctx,line,66,55+headline.n*.87+j*headline.n*1.05,headline.n,serif,C.light,{weight:600}));
 if(credit.lines.length)write(ctx,credit.lines[0],69,bottom-26,credit.n,sans,C.muted,{weight:600});ctx.restore();
}
function insert(ctx,clip,t){
 if(!clip.call?.trim())return 0;
 const length=clip.renderDuration||30,enter=Math.min(20.2,Math.max(2.1,length*.47),Math.max(0,length-1.4)),timing=t-enter,leave=Math.min(5.2,Math.max(.5,length-enter-.12));
 const alpha=smooth(timing/.5)*smooth((leave-timing)/.42);
 if(alpha<=0)return 0;
 const jitter=x=>12*Math.sin(x*.019)+4*Math.sin(x*.12);
 const y=1920-920*alpha;let points=[];
 for(let x=0;x<=1080;x+=12)points.push([x,y+jitter(x)]);
 ctx.save();poly(ctx,[...points,[1080,1920],[0,1920]]);ctx.clip();
 const grad=ctx.createLinearGradient(0,1000,1000,1920);grad.addColorStop(0,'#254636');grad.addColorStop(.52,'#183529');grad.addColorStop(1,'#2d5140');ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1920);
 ctx.fillStyle='rgba(231,231,177,.09)';for(let i=0;i<215;i++){const x=(i*827)%1080,z=y+(i*349)%920;ctx.fillRect(x,z,(i%5)+1,1);}
 ctx.restore();ctx.strokeStyle='#afc69b';ctx.lineWidth=5;ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.stroke();
 const content=smooth((alpha-.83)/.17);
 ctx.globalAlpha=content;
 ctx.save();ctx.translate(0,11*(1-alpha));
 const hasPoster=!!clip.poster,labelWidth=hasPoster?450:823;
 ctx.fillStyle='#133429';poly(ctx,[[62,1058],[117,1048],[222,1056],[58+labelWidth,1043],[72+labelWidth,1069],[70+labelWidth,1410],[89,1418]]);ctx.fill();
 ctx.strokeStyle='#6b8970';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(88,1088);ctx.lineTo(58+labelWidth,1077);ctx.stroke();
 box(ctx,91,1111,169,53,26);ctx.fillStyle=C.gold;ctx.fill();write(ctx,clip.callLabel||'CHAMADA',175,1146,26,sans,C.ink,{align:'center',weight:900});
 const f=fit(ctx,clip.call,labelWidth-70,hasPoster?62:74,serif,3,600);
 f.lines.forEach((line,j)=>write(ctx,line,93,1225+j*f.n*1.08,f.n,serif,C.light,{weight:600}));
 if(hasPoster){ctx.save();ctx.translate(768,1234);ctx.rotate(.035);ctx.fillStyle='#daceab';ctx.fillRect(-172,-174,351,346);ctx.rotate(-.071);ctx.fillStyle=C.paper;ctx.fillRect(-177,-173,350,342);cover(ctx,clip.poster,-163,-159,323,313);ctx.restore();}
 leaf(ctx,69,1641,2.4);leaf(ctx,863,1647,2.08);ctx.restore();ctx.globalAlpha=1;
 return alpha;
}
function subtitle(ctx,cue,y,ref,t,clip){
 if(!cue?.text)return;
 // Um estilo explícito desenha com o renderizador compartilhado das predefinições
 // (o mesmo da prévia e do export); 'template' mantém o tratamento histórico do reel.
 const preset=clip?.captionStyle;
 if(preset&&preset!=='template'&&knownCaptionPreset(preset)){
  paintCaption(ctx,{text:cue.text,cue,time:t,animation:clip?.captionAnimation||'auto',width:1080,height:1920,preset,bottom:y});
  return;
 }
 const {lines,n}=fit(ctx,cue.text,906,90,sans,3,900);if(!lines.length)return;
 const height=Math.ceil(lines.length*n*1.13)+43;
 ctx.font=`900 ${n}px ${sans}`;const width=Math.ceil(Math.max(...lines.map(s=>ctx.measureText(s).width)))+65,left=(1080-width)/2,top=y-height;
 ctx.save();box(ctx,left,top,width,height,44);ctx.clip();const iw=ref.width,ih=ref.height;
 if('filter' in ctx){ctx.filter='blur(12px)';ctx.drawImage(ref,0,0,iw,ih,0,0,1080,1920);ctx.filter='none';}
 ctx.fillStyle='rgba(30,57,45,.87)';ctx.fillRect(left,top,width,height);ctx.restore();
 box(ctx,left,top,width,height,44);ctx.strokeStyle='rgba(232,249,224,.62)';ctx.lineWidth=2;ctx.stroke();
 const active=cue.words?.findIndex(w=>w.start<=t&&w.end>t)??-1;
 const useTokenColors=active>=0&&cue.words?.map(w=>w.text).join(' ').replace(/\s+([,.;:!?])/gu,'$1').trim()===cue.text;
 let index=0;
 for(const [j,line] of lines.entries()){
  const yy=top+23+n*.87+j*n*1.13;
  if(!useTokenColors){write(ctx,line,540,yy,n,sans,'#ffffff',{align:'center',weight:900});continue;}
  let x=540-ctx.measureText(line).width/2;
  for(const w of line.split(' ')){write(ctx,w,x,yy,n,sans,index===active?C.gold:'#ffffff',{weight:900});x+=ctx.measureText(w+' ').width;index++;}
 }
}
export function drawReel(ctx,src,t,clip,cue){
 ctx.save();ctx.scale(ctx.canvas.width/1080,ctx.canvas.height/1920);
 ctx.fillStyle=C.earth;ctx.fillRect(0,0,1080,1920);ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,1080,1920);
 const a=insert(ctx,clip,t);photos(ctx,clip.photos,t,clip.photoCredit);if(a<.12)title(ctx,clip,t);subtitle(ctx,cue,1584+208*a,src,t,clip);
 ctx.restore();
}
