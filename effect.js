// A compact logical screen, with responsive scaling handled by input.js.
const white='#fafafa',muted='#99999f',paper='#19191b',green='#51bb89',red='#f06b62';
function label(s,x,y,size=14,color=white,weight=500,align='left'){
  c.font=weight+' '+size+'px -apple-system,system-ui,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
}
function line(x,y,X,Y,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function pill(x,y,w,h,title,bg=paper,fg=white){
  box(x,y,w,h,h/2,bg);text(title,x+w/2,y+h/2,14,fg);
}
function header(title){
  text(title,190,54,16,white);line(18,85,362,85,1,'#222');
}
function noise(w,h,opacity){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d'),pixels=ctx.createImageData(w,h);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.random()*255;
    pixels.data.set([n,n,n,opacity],i);
  }
  ctx.putImageData(pixels,0,0);return el;
}
function stage(draw,input){
  let sx,sy,at;
  run(380,760,draw,(type,x,y)=>{
    if(type==='start'){sx=x;sy=y;at=performance.now()}
    input(type,x,y,x-sx,y-sy,(performance.now()-at)/1000);
  });
}
let items=['Your weekly summary is ready','Your transfer has arrived','Your statement is available','Your watchlist has changed','A new device was added','Your deposit was processed','Your monthly report is ready','Your savings goal is on track'];
const bits=[];
let pos=items.map((_,i)=>i),row=-1,dx=0,light=false;
stage(dt=>{
  const fg=light?'#111':white,bg=light?'#f7f7f7':'#080808';
  box(0,0,380,760,0,bg);
  pill(308,24,48,44,light?'☾':'☀',light?'#eee':paper,fg);label('Inbox',22,55,26,fg,660);
  if(!items.length)text('Tap to restore',190,390,18,fg);
  items.forEach((s,i)=>{
    pos[i]=mix(pos[i],i,1-exp(-16*dt));
    const y=130+pos[i]*73;
    c.save();
    if(i===row&&dx<0){
      box(380+dx,y-34,-dx,68,0,'#e34748');text('Delete',380+dx/2,y,13,white);c.translate(dx,0);
    }
    box(19,y-18,36,36,11,light?'#e0e0e0':paper);text('✦',37,y,15,'#ac8af6');
    label(s,68,y-7,14,fg);label((9+i)+':15',68,y+15,12,muted);dot(349,y,4,'#8b65ff');
    c.restore();
  });
  for(const b of bits){
    b.vy+=dt*860;b.y+=b.vy*dt;b.x+=b.vx*dt;b.r+=dt*b.vx*.04;
    if(b.y>749){b.y=749;b.vy*=-.38;b.vx*=.74}
    if(b.x<6||b.x>374)b.vx*=-1;
    c.save();c.translate(b.x,b.y);c.rotate(b.r);text(b.s,0,0,12,fg);c.restore();
  }
},(event,x,y,X)=>{
  if(event==='start'){if(y<90){light=!light;return}row=round((y-130)/73)}
  if(event==='move')dx=clamp(X,-130,0);
  if(event==='end'){
    if(!items.length){location.reload();return}
    if(dx< -62&&items[row]){
      Array.from(items[row]).forEach((s,i)=>bits.push({s,x:35+i*8,y:130+row*73,vx:Math.random()*280-140,vy:Math.random()*-360,r:0}));
      items.splice(row,1);pos.splice(row,1);
    }row=-1;dx=0;
  }
});
