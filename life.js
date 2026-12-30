/* ===== ASTA CITY LIFE LAYER (v2.1) — kota hidup =====
   Dynamic instanced systems: cars, buses, pedestrians (1.4 m/s human pace),
   canal boats (2.5 m/s), birds, canal foam. Injected with enhance.js,
   inside the legacy engine scope (Tn scene, Dr InstancedMesh, On material). */
(function(){
var dummy=new tn(), col=new $e();
function inst(geom,count,shadow){
  var m=new Dr(geom,new On({color:16777215}),count);
  m.frustumCulled=false; m.castShadow=!!shadow; m.receiveShadow=false;
  Tn.add(m); return m;
}
function setInst(mesh,i,x,y,z,rotY,sx,sy,sz,color,rotZ,rotX){
  dummy.position.set(x,y,z); dummy.rotation.set(rotX||0,rotY,rotZ||0);
  dummy.scale.set(sx,sy,sz); dummy.updateMatrix();
  mesh.setMatrixAt(i,dummy.matrix);
  if(color!==undefined)mesh.setColorAt(i,col.set(color));
}
function finish(mesh){mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}
var rnd=(function(s){return function(){s=(s*16807)%2147483647;return s/2147483647}})(20261229);
var CAR_COLORS=[0xd94f3d,0x2e7fb8,0xf2f2f2,0x333a42,0xf2b134,0x3da35d,0x7a5fb0,0xe8e3d8,0x1f8a8a,0xc0c6cc];
var CLOTH=[0xd94f3d,0x2e7fb8,0xf2b134,0x3da35d,0x7a5fb0,0xe8e3d8,0x1f8a8a,0xef7aa0,0x4a6fa5,0x8a5a3b];
var SKIN=[0xf2c79b,0xe0ac7e,0xc68642,0x8d5524];

/* ---------- cars: ring roads + radial avenues ---------- */
var ringR=[254,474,578,630,734,994,1254,1514], cars=[];
for(var i=0;i<64;i++){
  var dir=i%2?1:-1;
  cars.push({kind:'ring',r:ringR[i%ringR.length]+dir*3.2,theta:rnd()*Yt,dir:dir,
    speed:(7+rnd()*6)*(ringR[i%ringR.length]>900?1.25:1),color:CAR_COLORS[i%CAR_COLORS.length]});
}
for(var i=0;i<32;i++){
  var dir=i%2?1:-1;
  cars.push({kind:'radial',theta:(i%8)*Ce/4,r:180+rnd()*2000,dir:dir,
    speed:8+rnd()*5,color:CAR_COLORS[(i*3)%CAR_COLORS.length]});
}
/* shaped car body: rounded profile, tapered nose, flat underside — bukan blok.
   Local forward = -Z. Sedan 4,3 x 1,8 m, tinggi total ~1,45 m. */
function shaped(geo,fn){
  var pos=geo.attributes.position;
  for(var i=0;i<pos.count;i++){
    var v=fn(pos.getX(i),pos.getY(i),pos.getZ(i));
    pos.setXYZ(i,v[0],v[1],v[2]);
  }
  geo.computeVertexNormals(); return geo;
}
var carBodyGeo=shaped(new mi(1,20,14),function(x,y,z){
  var X=x*.9, Y=y*.36, Z=z*2.15;
  if(Y<-.16)Y=-.16-(Y+.16)*.18;                 /* flat underside */
  var nose=Math.max(0,(-Z-1.15)/1.0);            /* tapered, sloping nose */
  X*=1-nose*.16; if(Y>0)Y*=1-nose*.42;
  var tail=Math.max(0,(Z-1.55)/.6); X*=1-tail*.1;
  return [X,Y,Z];
});
var carCabGeo=shaped(new mi(1,18,12),function(x,y,z){
  var X=x*.76, Y=y*.37, Z=z*1.08+.12;
  if(Y<-.1)Y=-.1-(Y+.1)*.15;
  var front=Math.max(0,(-Z-.35)/.75);            /* raked windshield */
  if(Y>0){Y*=1-front*.55; X*=1-front*.12;}
  var back=Math.max(0,(Z-.75)/.45);              /* sloping rear glass */
  if(Y>0)Y*=1-back*.45;
  return [X,Y,Z];
});
var carBody=inst(carBodyGeo,cars.length,true);
var carCab=inst(carCabGeo,cars.length);
var carWheel=inst(new Fi(.25,.115,10,18).rotateY(Ce/2),cars.length*4);
var carHub=inst(new Nn(.15,.15,.26,10).rotateZ(Ce/2),cars.length*4);
var carLight=inst(new mi(.11,10,8),cars.length*4);
var carGrille=inst(new cn(.95,.2,.07),cars.length);
var carMirror=inst(new cn(.2,.13,.07),cars.length*2);
cars.forEach(function(c,i){c.variant=i%3;}); /* 0 sedan, 1 SUV, 2 hatch */

/* ---------- monorail train: shaped cars, straddle beam z=1000 ---------- */
var trainBodyGeo=shaped(new mi(1,20,14),function(x,y,z){
  var X=x*6.8, Y=y*1.55, Z=z*1.55;
  if(Y<-1.05)Y=-1.05-(Y+1.05)*.2;
  var nose=Math.max(0,(X-4.6)/2.2);            /* tapered aerodynamic nose +X */
  Z*=1-nose*.34; if(Y>0)Y*=1-nose*.38;
  var tail=Math.max(0,(-X-5.6)/1.2); Z*=1-tail*.12;
  return [X,Y,Z];
});
var trainGlassGeo=shaped(new mi(1,18,10),function(x,y,z){
  var X=x*6.35, Y=y*.62, Z=z*1.58;
  var nose=Math.max(0,(X-4.2)/2.1); Z*=1-nose*.3;
  return [X,Y,Z];
});
var TRAIN_CARS=4;
var trainBody=inst(trainBodyGeo,TRAIN_CARS,true);
var trainGlass=inst(trainGlassGeo,TRAIN_CARS);
var trainStripe=inst(new cn(12.6,.42,3.16),TRAIN_CARS);
var trainRoof=inst(new cn(7.5,.34,1.9),TRAIN_CARS);
var trainSkirt=inst(new cn(11.8,1.15,2.5),TRAIN_CARS);
var trainLight=inst(new mi(.17,10,8),4);
var train={x:-260,dir:1,speed:16};

/* ---------- buses on canal ring + lingkar 734 ---------- */
var buses=[];
for(var i=0;i<10;i++)buses.push({r:(i%2?734:630)+(i%4<2?3.4:-3.4),theta:i*Yt/10+rnd(),
  dir:i%4<2?1:-1,speed:6.5+rnd()*1.5,color:i%2?0x0b7a6e:0xf2f2f2});
var busBodyGeo=shaped(new mi(1,20,14),function(x,y,z){
  var X=x*1.3, Y=y*1.5, Z=z*5.5;
  if(Y<-1.15)Y=-1.15-(Y+1.15)*.18;
  var nose=Math.max(0,(-Z-4.1)/1.4); X*=1-nose*.14; if(Y>0)Y*=1-nose*.3;
  var tail=Math.max(0,(Z-4.7)/.8); X*=1-tail*.08;
  return [X,Y,Z];
});
var busGlassGeo=shaped(new mi(1,18,10),function(x,y,z){
  var X=x*1.33, Y=y*.55, Z=z*5.05-.15;
  var nose=Math.max(0,(-Z-3.9)/1.2); X*=1-nose*.16;
  return [X,Y,Z];
});
var busBody=inst(busBodyGeo,buses.length,true);
var busGlass=inst(busGlassGeo,buses.length);
var busWheel=inst(new Fi(.36,.15,10,18).rotateY(Ce/2),buses.length*4);
var busStripe=inst(new cn(2.64,.34,10.4),buses.length);

/* ---------- pedestrians: canal promenade, mosque plaza, taman ---------- */
var peds=[];
for(var i=0;i<72;i++)peds.push({kind:'canal',r:i%2?623.8:584.3,theta:rnd()*Yt,
  dir:i%3?1:-1,speed:1.15+rnd()*.5,phase:rnd()*6.28,
  cloth:CLOTH[i%CLOTH.length],skin:SKIN[i%SKIN.length]});
for(var i=0;i<28;i++)peds.push({kind:'plaza',r:21+rnd()*4,theta:rnd()*Yt,
  dir:i%2?1:-1,speed:.9+rnd()*.5,phase:rnd()*6.28,
  cloth:CLOTH[(i*3)%CLOTH.length],skin:SKIN[(i+1)%SKIN.length]});
for(var i=0;i<20;i++)peds.push({kind:'taman',r:8+rnd()*14,theta:rnd()*Yt,
  dir:i%2?1:-1,speed:.8+rnd()*.6,phase:rnd()*6.28,
  cloth:CLOTH[(i*7)%CLOTH.length],skin:SKIN[(i+2)%SKIN.length]});
var pedTorsoGeo=shaped(new mi(1,12,10),function(x,y,z){
  return [x*.215,y*.36,z*.145];
});
var pedBody=inst(pedTorsoGeo,peds.length);
var pedHead=inst(new mi(.155,12,10),peds.length);
var pedHair=inst(new mi(.16,12,8),peds.length);
var pedArm=inst(new Nn(.052,.045,.62,7).translate(0,-.31,0),peds.length*2);
var pedLeg=inst(new Nn(.068,.052,.82,7).translate(0,-.41,0),peds.length*2);
var pedShoe=inst(new cn(.11,.07,.26),peds.length*2);

/* ---------- canal boats (tour, 2.5 m/s) ---------- */
var boats=[];
for(var i=0;i<6;i++)boats.push({r:i%2?600:608,theta:i*Yt/6,dir:i%2?1:-1,speed:2.5,
  color:[0x0b7a6e,0xd94f3d,0x2e7fb8][i%3]});
var boatHullGeo=shaped(new mi(1,20,12),function(x,y,z){
  var X=x*1.5, Y=y*.42, Z=z*4.5;
  var bow=Math.max(0,(-Z-2.6)/1.9); X*=1-bow*.72; Y+=bow*.22;
  var stern=Math.max(0,(Z-3.8)/.7); X*=1-stern*.18;
  if(Y>.3)Y=.3+(Y-.3)*.35;
  return [X,Y,Z];
});
var boatCabinGeo=shaped(new mi(1,18,12),function(x,y,z){
  var X=x*1.18, Y=y*.62, Z=z*2.65+.25;
  if(Y<-.42)Y=-.42-(Y+.42)*.15;
  var front=Math.max(0,(-Z-1.5)/.95); if(Y>0)Y*=1-front*.5;
  return [X,Y,Z];
});
var boatHull=inst(boatHullGeo,boats.length);
var boatCabin=inst(boatCabinGeo,boats.length);
var boatRoof=inst(new cn(2.55,.16,5.7),boats.length);
var boatGlass=inst(new cn(2.42,.42,4.6),boats.length);

/* ---------- birds: mosque + lake flocks ---------- */
var birds=[];
for(var i=0;i<36;i++)birds.push({cx:i<20?0:1120,cz:i<20?0:-1320,r:45+rnd()*70,
  h:(i<20?34:22)+rnd()*18,theta:rnd()*Yt,speed:9+rnd()*5,phase:rnd()*6.28});
var birdBody=inst(new mi(.32,8,6),birds.length);
var birdWing=inst(new cn(1.7,.05,.5),birds.length);

/* ---------- canal foam drifting on -5 m water ---------- */
var foam=[];
for(var i=0;i<120;i++)foam.push({r:593+rnd()*22,theta:rnd()*Yt,len:1.5+rnd()*3.5});
var foamMesh=inst(new cn(1,.04,.32),foam.length);

window.__astaLife={cars:cars.length,buses:buses.length,pedestrians:peds.length,
  boats:boats.length,birds:birds.length,pedestrianSpeedMps:1.4,boatSpeedMps:2.5};

var last=performance.now();
function tick(now){
  requestAnimationFrame(tick);
  var dt=Math.min(.05,(now-last)/1000); last=now;
  if(dt<=0)return;
  var t=now/1000,i,c,x,z,rot;
  for(i=0;i<cars.length;i++){c=cars[i];
    if(c.kind==='ring'){
      c.theta+=c.dir*c.speed*dt/c.r;
      x=c.r*H(c.theta); z=c.r*W(c.theta);
      rot=c.theta+(c.dir>0?-Ce/2:Ce/2);
    }else{
      c.r+=c.dir*c.speed*dt;
      if(c.r>2380)c.r=170; if(c.r<165)c.r=2370;
      var lane=(c.dir>0?3.2:-3.2);
      x=c.r*H(c.theta)+lane*W(c.theta); z=c.r*W(c.theta)-lane*H(c.theta);
      rot=c.theta+(c.dir>0?Ce:0);
    }
    var fx=-H(rot),fz=-W(rot),rx=W(rot),rz=-H(rot);
    var tall=c.variant===1?1.32:1, len=c.variant===2?.9:1;
    setInst(carBody,i,x,.54*tall,z,rot,1,tall,len,c.color);
    setInst(carCab,i,x,(c.variant===1?1.18:1.04),z,rot,1,tall,len,0x22303a);
    for(var w=0;w<4;w++){
      var wo=(w<2?1.42:-1.42)*len,so=(w%2?.8:-.8);
      setInst(carWheel,i*4+w,x+fx*wo+rx*so,.35,z+fz*wo+rz*so,rot,1,1,1,0x1c2126);
      setInst(carHub,i*4+w,x+fx*wo+rx*so,.35,z+fz*wo+rz*so,rot,1,1,1,0xc8ccd2);
    }
    for(var li=0;li<2;li++){
      var lo=li?.58:-.58;
      setInst(carLight,i*4+li,x+fx*2.02*len+rx*lo,.62*tall,z+fz*2.02*len+rz*lo,rot,1.5,.85,.7,0xffd98a);
      setInst(carLight,i*4+2+li,x-fx*2.08*len+rx*lo,.68*tall,z-fz*2.08*len+rz*lo,rot,1.5,.7,.6,0xd93a2b);
      setInst(carMirror,i*2+li,x+fx*.72+rx*(li?.88:-.88),1.02*tall,z+fz*.72+rz*(li?.88:-.88),rot,1,1,1,c.color);
    }
    setInst(carGrille,i,x+fx*2.1*len,.48*tall,z+fz*2.1*len,rot,1,1,1,0x2a3138);
  }
  finish(carBody);finish(carCab);finish(carWheel);finish(carHub);finish(carLight);finish(carGrille);finish(carMirror);
  train.x+=train.dir*train.speed*dt;
  if(train.x>2050){train.x=2050;train.dir=-1} if(train.x<-2050){train.x=-2050;train.dir=1}
  var trot=train.dir>0?Ce/2:-Ce/2;
  for(i=0;i<TRAIN_CARS;i++){
    var tx=train.x-train.dir*i*14.1;
    setInst(trainBody,i,tx,21.35,1000,trot,1,1,1,i===0?0xf2f2f2:0xe8f0ee);
    setInst(trainGlass,i,tx,22.05,1000,trot,1,1,1,0x22303a);
    setInst(trainStripe,i,tx,20.62,1000,trot,1,1,1,0x0b7a6e);
    setInst(trainRoof,i,tx,23.02,1000,trot,1,1,1,0xc8ccd2);
    setInst(trainSkirt,i,tx,19.55,1000,trot,1,1,1,0x33424e);
  }
  setInst(trainLight,0,train.x+train.dir*6.55,21.15,1000-.72,trot,1,1,1,0xffd98a);
  setInst(trainLight,1,train.x+train.dir*6.55,21.15,1000+.72,trot,1,1,1,0xffd98a);
  setInst(trainLight,2,train.x-train.dir*(3*14.1+6.7),21.2,1000-.72,trot,1,1,1,0xd93a2b);
  setInst(trainLight,3,train.x-train.dir*(3*14.1+6.7),21.2,1000+.72,trot,1,1,1,0xd93a2b);
  finish(trainBody);finish(trainGlass);finish(trainStripe);finish(trainRoof);finish(trainSkirt);finish(trainLight);
  for(i=0;i<buses.length;i++){c=buses[i];
    c.theta+=c.dir*c.speed*dt/c.r;
    x=c.r*H(c.theta); z=c.r*W(c.theta); rot=c.theta+(c.dir>0?-Ce/2:Ce/2);
    setInst(busBody,i,x,1.72,z,rot,1,1,1,c.color);
    setInst(busGlass,i,x,2.42,z,rot,1,1,1,0x22303a);
    setInst(busStripe,i,x,1.28,z,rot,1,1,1,0xf2b134);
    var bfx=-H(rot),bfz=-W(rot),brx=W(rot),brz=-H(rot);
    for(var bw=0;bw<4;bw++){
      var bwo=(bw<2?3.7:-3.7),bso=(bw%2?1.18:-1.18);
      setInst(busWheel,i*4+bw,x+bfx*bwo+brx*bso,.5,z+bfz*bwo+brz*bso,rot,1,1,1,0x1c2126);
    }
  }
  finish(busBody);finish(busGlass);finish(busWheel);finish(busStripe);
  for(i=0;i<peds.length;i++){c=peds[i];
    c.theta+=c.dir*c.speed*dt/c.r; c.phase+=c.speed*dt*8.38;
    var bob=Math.abs(Math.sin(c.phase))*.045;
    if(c.kind==='taman'){x=41+c.r*H(c.theta);z=41+c.r*W(c.theta);}
    else{x=c.r*H(c.theta);z=c.r*W(c.theta);}
    rot=c.theta+(c.dir>0?-Ce/2:Ce/2);
    var sw=Math.sin(c.phase)*.55, rx2=W(rot), rz2=-H(rot), fx2=-H(rot), fz2=-W(rot);
    setInst(pedBody,i,x,1.1+bob,z,rot,1,1,1,c.cloth);
    setInst(pedHead,i,x,1.6+bob,z,rot,1,1.08,1,c.skin);
    setInst(pedHair,i,x-fx2*.02,1.66+bob,z-fz2*.02,rot,1,.72,1,0x2e2620);
    for(var s2=0;s2<2;s2++){
      var side=s2?.24:-.24, legSw=s2?sw:-sw;
      setInst(pedArm,i*2+s2,x+rx2*side,1.34+bob,z+rz2*side,rot,1,1,1,c.cloth,0,-legSw*.8);
      setInst(pedLeg,i*2+s2,x+rx2*side*.45,.82+bob,z+rz2*side*.45,rot,1,1,1,0x33404e,0,legSw);
      var footF=Math.sin(legSw)*.82;
      setInst(pedShoe,i*2+s2,x+rx2*side*.45+fx2*(footF+.05),.045,z+rz2*side*.45+fz2*(footF+.05),rot,1,1,1,0xf2f2f2);
    }
  }
  finish(pedBody);finish(pedHead);finish(pedHair);finish(pedArm);finish(pedLeg);finish(pedShoe);
  for(i=0;i<boats.length;i++){c=boats[i];
    c.theta+=c.dir*c.speed*dt/c.r;
    x=c.r*H(c.theta); z=c.r*W(c.theta); rot=c.theta+(c.dir>0?-Ce/2:Ce/2);
    var bob2=Math.sin(t*1.4+i*2.1)*.06;
    setInst(boatHull,i,x,-4.66+bob2,z,rot,1,1,1,c.color);
    setInst(boatCabin,i,x,-3.86+bob2,z,rot,1,1,1,0xf5efe2);
    setInst(boatGlass,i,x,-3.72+bob2,z,rot,1,1,1,0x22303a);
    setInst(boatRoof,i,x,-3.18+bob2,z,rot,1,1,1,c.color);
  }
  finish(boatHull);finish(boatCabin);finish(boatRoof);finish(boatGlass);
  for(i=0;i<birds.length;i++){c=birds[i];
    c.theta+=c.speed*dt/c.r;
    x=c.cx+c.r*H(c.theta); z=c.cz+c.r*W(c.theta);
    var y=c.h+Math.sin(t*.9+c.phase)*2.2;
    rot=c.theta-Ce/2;
    setInst(birdBody,i,x,y,z,rot,1,.75,1.7,0x33424e);
    setInst(birdWing,i,x,y+.08,z,rot,1,1,1,0x46586a,Math.sin(t*9+c.phase)*.55);
  }
  finish(birdBody);finish(birdWing);
  for(i=0;i<foam.length;i++){c=foam[i];
    c.theta+=.32*dt/c.r;
    setInst(foamMesh,i,c.r*H(c.theta),-4.94,c.r*W(c.theta),c.theta-Ce/2,c.len,1,1,0xeaf7f5);
  }
  finish(foamMesh);
}
requestAnimationFrame(tick);
})();
