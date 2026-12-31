/* ===== ASTA CITY enhancement layer (injected before instancing flush) =====
   Gubernur kota: kanal -5 m, jembatan datar, masjid detail, utilitas warga.
   Helpers in scope: ne(box) je(cylinder) ze(geom) xs(ring) En(sign) dn(pin)
   ps(building) nl(tree) DS(lamp) mf(dome) Ce=PI H=sin W=cos Yt=2PI dA/nr dermaga */
(function(){
var GOLD=14001223,TEAL=1475960,DEEP=1266253,STONE=9080173,STONE2=8223859,CREAM=16774363,
    AMBER=16768931,ORANGE=15434708,GREEN=3623001,BLUE=1212315,RED=14038052,WHITE=16777215;
function nearBridge(i,seg){
  /* celah railing selebar jembatan + margin, bukan 1 segmen (P1-A) */
  var a=i*Yt/seg, bi=Math.round(a/(Yt/32))%32, ba=bi*Yt/32;
  var d=Math.abs(a-ba); d=Math.min(d,Yt-d);
  var halfW=(bi%8===0?22:12)/2+1.2;
  return d*604<halfW;
}
function boxAt(color,r,y,ang,sx,sy,sz){ne(color,r*H(ang),y,r*W(ang),sx,sy,sz,ang)}

/* ---------- 1. KANAL ASTA: dinding penahan, coping, railing, promenade ---------- */
var SEG=256;
for(var i=0;i<SEG;i++){
  var e=i*Yt/SEG, bridge=nearBridge(i,SEG), dermaga=(i%64===4);
  /* retaining walls: tanah 0 -> dasar kanal -5.4 (permukaan air tepat -5.0) */
  boxAt(i%2?STONE:STONE2,586.4,-2.7,e,15,5.4,1.2);
  boxAt(i%2?STONE2:STONE,621.6,-2.7,e,15,5.4,1.2);
  /* waterline stain band + gauge marks on walls */
  boxAt(DEEP,587.05,-4.55,e,15,.9,.12);
  boxAt(DEEP,620.95,-4.55,e,15,.9,.12);
  if(!bridge){
    boxAt(CREAM,585.6,.12,e,15,.24,1.7);           /* coping inner */
    if(!dermaga)boxAt(CREAM,622.4,.12,e,15,.24,1.7);/* coping outer */
    /* railing: top+mid rail + posts, gap at every bridge & dermaga */
    boxAt(Dt,585.15,1.06,e,15,.09,.09); boxAt(Dt,585.15,.58,e,15,.06,.06);
    ne(Dt,585.15*H(e),.55,585.15*W(e),.12,1.1,.12,e);
    if(!dermaga){
      boxAt(Dt,622.85,1.06,e,15,.09,.09); boxAt(Dt,622.85,.58,e,15,.06,.06);
      ne(Dt,622.85*H(e),.55,622.85*W(e),.12,1.1,.12,e);
    }
  }
}
/* promenade furniture: lamps, benches, trees, life rings, bins (offset from bridges) */
for(var i=0;i<64;i++){
  var e=(i+.5)*Yt/64;
  if(i%2===0){DS(584.6*H(e),584.6*W(e));DS(623.6*H(e),623.6*W(e));}
  else{
    /* bench facing canal, both banks */
    boxAt(TEAL,584.4,.45,e,2.4,.12,.7); boxAt(TEAL,584.85,.85,e,2.4,.7,.12);
    boxAt(TEAL,623.7,.45,e,2.4,.12,.7); boxAt(TEAL,623.25,.85,e,2.4,.7,.12);
    nl(583.9*H(e+.012),583.9*W(e+.012),5.5);
    nl(624.3*H(e-.012),624.3*W(e-.012),5.5);
  }
  if(i%4===1){ /* life ring + waste bin */
    ze(new Fi(.48,.14,6,20),ORANGE,585.0*H(e),1.35,585.0*W(e),1,1,1,e);
    je(GREEN,623.4*H(e),.45,623.4*W(e),.42,.9);
  }
  if(i%8===3){ /* water-quality sensor buoy in canal */
    je(ORANGE,596*H(e),-4.72,596*W(e),.55,.55);
    ne(Dt,596*H(e),-4.25,596*W(e),1.1,.08,.8,e);
    je(AMBER,596*H(e),-4.05,596*W(e),.12,.3);
  }
}
/* bike lane ring + zebra crossings at main bridge approaches */
xs(638.5,3,2395827,.03); xs(569.5,3,2395827,.03);
for(var i=0;i<4;i++){var e=i*Ce/2;
  for(var r of[564,644])for(var o=-6;o<=6;o+=2)
    ne(WHITE,r*H(e)+o*W(e),.1,r*W(e)-o*H(e),1.1,.03,5.5,e);
  /* bridge lamps on main bridges */
  for(var s of[-1,1])for(var r of[592,616])
    DS(r*H(e)+s*10.4*W(e),r*W(e)-s*10.4*H(e));
}
/* dermaga: pontoon at water level + stairs from quay (0) down to pontoon (-4.6) */
for(var i=0;i<4;i++){var e=dA(i);
  boxAt(Ms,616,-4.62,e,11,.35,12);                 /* floating pontoon */
  boxAt(TEAL,616,-4.38,e,11,.12,12);
  for(var s=0;s<10;s++)                              /* stair flight */
    boxAt(CREAM,619.5-s*.62,-.42-s*.44,e,3.2,.22,1.05);
  for(var s of[-4.6,4.6]){                           /* mooring bollards + life ring */
    je(Dt,(613.5)*H(e)+s*W(e),-4.15,(613.5)*W(e)-s*H(e),.22,.7);
  }
  ze(new Fi(.48,.14,6,20),ORANGE,620.5*H(e)+5.6*W(e),1.5,620.5*W(e)-5.6*H(e),1,1,1,e);
  /* flood early-warning siren + water level gauge board */
  ne(Dt,624.5*H(e)-7*W(e),3.4,624.5*W(e)+7*H(e),.22,6.8,.22,e);
  je(RED,624.5*H(e)-7*W(e),7.1,624.5*W(e)+7*H(e),.75,1.1,ir);
  boxAt(WHITE,620.9,-2.4,e,1.1,4.6,.14);
  for(var g=0;g<5;g++)boxAt(g===2?RED:DEEP,620.82,-4.2+g*.95,e,.8,.16,.16);
}

/* ---------- 2. MASJID AGUNG ASTA: detail realistis ---------- */
/* plaza marble inlay rings */
xs(20.5,1.1,GOLD,.1); xs(23.8,.7,TEAL,.1); xs(16.8,.5,DEEP,.1);
/* riwaq arcade around plaza (gap at south entrance) */
for(var a=-20;a<=20;a+=4){
  for(var p of[[a,-20],[a,20],[-20,a],[20,a]]){
    if(p[1]===20&&Math.abs(p[0])<4)continue;
    je(CREAM,p[0],2.25,p[1],.3,4.5);
    je(GOLD,p[0],4.62,p[1],.46,.28);
    je(TEAL,p[0],.22,p[1],.48,.44);
  }
}
ne(TEAL,0,4.95,-20,41.5,.5,.7); ne(TEAL,-13,4.95,20,15,.5,.7); ne(TEAL,13,4.95,20,15,.5,.7);
ne(TEAL,-20,4.95,0,.7,.5,41.5); ne(TEAL,20,4.95,0,.7,.5,41.5);
for(var cx of[-20,20])for(var cz of[-20,20])mf(cx,cz,5.2,2.1);
/* twin ablution fountains */
for(var fx of[-15.5,15.5]){
  je(STONE,fx,.45,15.5,3.1,.9,pf); je(BLUE,fx,.92,15.5,2.7,.14,pf);
  je(CREAM,fx,1.5,15.5,.34,1.6); je(TEAL,fx,2.25,15.5,1.25,.34,Zo);
  je(GOLD,fx,2.95,15.5,.16,.9); ze(Bn,GOLD,fx,3.55,15.5,.3,.3,.3);
  for(var s=0;s<8;s++){var a=s*Ce/4;ne(AMBER,fx+2.55*H(a),1.05,15.5+2.55*W(a),.22,.3,.22,a);}
}
/* pishtaq portal (south) + pointed arch + inscription */
for(var s of[-1,1]){
  ne(CREAM,s*3.4,6,14.3,1.7,12,1.3);
  ne(TEAL,s*3.4,12.25,14.3,2.1,.6,1.6);
  je(GOLD,s*3.4,13.1,14.3,.3,1.2); ze(Bn,GOLD,s*3.4,13.95,14.3,.42,.42,.42);
  var arch=new cn(.55,4.6,.5).rotateZ(s*.62);
  ze(arch,TEAL,s*1.55,9.7,14.45,1,1,1);
  ne(DEEP,s*3.4,5.5,14.98,.9,7.5,.14);
  ne(AMBER,s*3.4,5.5,15.06,.55,6.8,.08);
}
ne(CREAM,0,12.25,14.3,8.6,1.1,1.3);
ze(En("Masjid Agung Asta"),WHITE,0,11.15,15.02,.62,.62,1,0);
/* roof parapet merlons + stone bands */
for(var a=-12.4;a<=12.4;a+=1.65){
  ne(TEAL,a,10.45,13.05,.85,.75,.35); ne(TEAL,a,10.45,-13.05,.85,.75,.35);
  ne(TEAL,13.05,10.45,a,.35,.75,.85); ne(TEAL,-13.05,10.45,a,.35,.75,.85);
}
ne(GOLD,0,9.72,13.02,26.2,.22,.18); ne(GOLD,0,9.72,-13.02,26.2,.22,.18);
ne(GOLD,13.02,9.72,0,.18,.22,26.2); ne(GOLD,-13.02,9.72,0,.18,.22,26.2);
/* stained-glass panes (exterior) */
var pane=[TEAL,AMBER,BLUE,12468231];
for(var s of[-1,1])for(var z=-10;z<=10;z+=5)for(var y of[3.2,6.9])
  ne(pane[Math.abs(z/5+(y>5?1:0))%4],s*13.06,y,z,.12,2.3,1.5);
for(var x of[-10,-5,5,10])for(var y of[3.2,6.9])
  ne(pane[Math.abs(x/5+(y>5?2:0))%4],x,y,13.06,1.5,2.3,.12);
for(var x=-10;x<=10;x+=5)ne(pane[Math.abs(x/5+1)%4],x,7.6,-13.06,1.5,1.8,.12);
/* dome ribs (gold meridian beads) + crescent finial */
for(var k=0;k<16;k++){var a=k*Ce/8;
  for(var p=.18;p<1.45;p+=.16){
    var rr=9.62*H(p),yy=12+9.62*W(p);
    ne(GOLD,rr*H(a),yy,rr*W(a),.2,.34,.2,a);
  }
}
ze(new Fi(1.15,.17,6,28,Ce*1.4).rotateZ(Ce*.8),GOLD,0,27.3,0,1,1,1);
je(GOLD,0,26.35,0,.09,1.5);
/* minaret balconies, corbels, glowing slits, speakers */
for(var mx of[-15,15])for(var mz of[-15,15]){
  for(var by of[16.9,22.5]){
    je(TEAL,mx,by,mz,1.95,.4); je(GOLD,mx,by+.32,mz,1.7,.16);
    for(var k=0;k<8;k++){var a=k*Ce/4;ne(STONE,mx+1.45*H(a),by-.55,mz+1.45*W(a),.34,.8,.34,a);}
  }
  for(var wy of[7,11.5,19.8])ne(AMBER,mx+Math.sign(mx)*1.14,wy,mz,.12,1.5,.5);
  je(Dt,mx,20.6,mz+Math.sign(mz)*1.35,.42,.8,ir);
}
/* interior: hanging lamps, dome medallion, mihrab muqarnas, minbar canopy */
for(var lx of[-6,0,6])for(var lz of[-6,0,6]){
  je(Dt,lx,9.2,lz,.035,3.4); ze(Bn,AMBER,lx,7.35,lz,.42,.5,.42);
  je(GOLD,lx,7.85,lz,.3,.22,ir);
}
ze(new Fi(4,.14,6,48).rotateX(Ce/2),GOLD,0,11.75,0,1,1,1);
ze(new Fi(2.2,.11,6,36).rotateX(Ce/2),TEAL,0,11.8,0,1,1,1);
for(var t=0;t<4;t++)ne(t%2?GOLD:TEAL,0,6.1+t*.62,-11.78+t*.1,3.6-t*.7,.5,.3);
mf(4.8,-9.6,3.4,1.25);
for(var s of[-1,1]){ /* shoe racks + notice board at entrance */
  ne(Ms,s*6.5,.8,15.6,3.4,1.6,.7);
  for(var sh=0;sh<6;sh++)ne(pane[sh%4],s*6.5-1.3+sh*.52,.45+(sh%2)*.7,16.0,.4,.22,.5);
}
ze(En("Jadwal Salat"),WHITE,-9.5,2.6,15.4,.5,.5,1,0);
ne(Ms,-9.5,1.1,15.35,.18,2.2,.18);
/* wudu taps row (east) */
ne(CREAM,16.8,.55,0,1.1,1.1,13);
for(var z=-5;z<=5;z+=2){je(GOLD,16.15,1.25,z,.09,.5);je(BLUE,16.8,.18,z,.4,.12);}

/* ---------- 3. UTILITAS & LAYANAN WARGA (tata kota gubernur) ---------- */
function sign(text,x,y,z,scale,rot){ze(En(text),WHITE,x,y,z,scale,scale,1,rot||0)}
/* Balai Kota: flag plaza + command sign */
for(var fx of[-58,-52,-46]){ne(Dt,fx,7,-28,.16,14,.16);ne(fx===-52?RED:TEAL,fx+1.6,12.6,-28,3.2,1.9,.08);}
sign("Balai Kota Asta City",-52,10.5,-33.4,1.15,0);
dn("Balai Kota",-52,-33,-52,10,16,"landmark");
/* Akademi: public library wing + reading garden */
ps(58,-58,20,14,9,0,CREAM,TEAL); sign("Perpustakaan Asta",58,7.5,-50.8,.8,0);
for(var t=0;t<5;t++)nl(48+t*5,-38,6);
dn("Perpustakaan Asta",58,-58,58,-30,18,"graduation-cap");
/* Pasar: UMKM stalls row */
for(var s=0;s<8;s++){var x=-63+s*6.2;
  ne(CREAM,x,1.4,58,4.6,2.8,3.6); ne(s%2?ORANGE:TEAL,x,3.25,58,5.4,.35,4.6);
  ne(pane[s%4],x,1.1,60.1,3.8,1.1,.3);
}
sign("Sentra UMKM Asta",-41,6.4,62.5,.85,0);
dn("Sentra UMKM Asta",-41,58,-41,86,18,"shopping-bag");
/* Taman Kota: playground + outdoor gym */
for(var s=0;s<6;s++){var a=s*Ce/3;
  ne(pane[s%4],41+9*H(a),1.1,41+9*W(a),2.6,2.2,.4,a);
  je(Dt,41+13*H(a),.8,41+13*W(a),.5,1.6);
}
je(ORANGE,41,3.4,41,1.6,1.2,Zo); je(Dt,41,1.4,41,.3,2.8);
dn("Taman Bermain Asta",41,41,41,72,16,"trees");
/* Klinik/Rumah Sakit node: ambulance bay */
for(var s of[-1,1]){var ax=-58+s*7;
  ne(WHITE,ax,1.55,-99,2.9,2.5,5.6); ne(WHITE,ax,1.25,-95.6,2.7,1.9,1.6);
  ne(DEEP,ax,1.75,-94.75,2.3,.85,.15); ne(RED,ax,2.95,-99,3.0,.32,5.8);
  ne(RED,ax,1.9,-94.7,1.5,.45,.12); ne(RED,ax,1.9,-94.7,.45,1.35,.12);
  je(RED,ax,3.35,-96.4,.55,.4);
  for(var w of[-1,1])for(var wz of[-97,-101.2])ze(new Fi(.42,.17,8,16).rotateY(Ce/2),Dt,ax+w*1.42,.55,wz,1,1,1);
}
/* Damkar: fire trucks + drill tower near Kantor Polisi/Damkar ring */
var fk=(32.5)*Ce/18, fx2=118*H(fk), fz2=118*W(fk);
for(var s of[-1,1]){var tx=fx2+s*6;
  ne(RED,tx,1.7,fz2-1,3.1,2.7,6.4,fk); ne(RED,tx,1.45,fz2+3.4,2.9,2.2,2.6,fk);
  ne(DEEP,tx,2.05,fz2+4.75,2.4,.95,.15,fk);
  ne(WHITE,tx,3.25,fz2-1,2.7,.45,5.6,fk);
  var lad=new cn(.9,.14,6.8).rotateX(-.1); ze(lad,AMBER,tx,3.65,fz2-1,1,1,1,fk);
  je(RED,tx,3.05,fz2+3.4,.6,.45);
  for(var w of[-1,1])for(var wz of[-2.6,3.2])ze(new Fi(.5,.2,8,16).rotateY(Ce/2),Dt,tx+w*1.5*W(fk)+wz*H(fk),.62,fz2-w*1.5*H(fk)+wz*W(fk),1,1,1,fk);
}
je(STONE,fx2+16,11,fz2,2.6,22); je(RED,fx2+16,22.6,fz2,3.1,1.4,ir);
/* Depo Air: reservoir tanks + treatment */
var dk=Math.atan2(750,650), dr=875, dx=dr*H(dk), dz=dr*W(dk);
for(var s=-1;s<=1;s++){je(BLUE,dx+s*17,5,dz,7.5,10);je(TEAL,dx+s*17,10.4,dz,7.9,.9,Zo);}
sign("Instalasi Air Bersih",dx,13.5,dz+10,1.1,dk+Ce);
dn("Instalasi Air Bersih",dx,dz,dx+40,dz+40,42,"map-pin");
/* PLN node: solar canopy + battery containers */
var pk=Math.atan2(-750,650), pr=875, px=pr*H(pk), pz=pr*W(pk);
for(var r2=0;r2<3;r2++)for(var c2=0;c2<6;c2++){
  var sx=px+(c2-2.5)*11*W(pk)+(r2-1)*13*H(pk), sz=pz-(c2-2.5)*11*H(pk)+(r2-1)*13*W(pk);
  ne(Dt,sx,2.2,sz,.3,4.4,.3,pk);
  var panel=new cn(9.5,.18,6).rotateX(-.42);
  ze(panel,DEEP,sx,4.8,sz,1,1,1,pk);
}
for(var s of[-1,1])ne(TEAL,px+s*16,2.2,pz+22,11,4.4,4.5,pk);
sign("PLTS Asta City",px,9,pz-14,1.1,pk+Ce);
dn("PLTS Asta City",px,pz,px-40,pz+40,42,"map-pin");
/* Industrial: recycling & waste bank */
ps(-1180,1080,64,34,16,.7,CREAM,GREEN);
sign("Bank Sampah & Daur Ulang",-1180,13,1062,1.3,.7+Ce);
for(var s=0;s<6;s++)je(pane[s%4],-1210+s*12,2,1115,3.4,4);
dn("Bank Sampah Asta",-1180,1080,-1120,1140,60,"map-pin");
/* Metro Selatan: bus terminal + EV charging */
for(var s=0;s<6;s++){ne(WHITE,52+s*5,1,884,1.1,2,.7);ne(TEAL,52+s*5,2.15,884,1.2,.3,.8);}
sign("Terminal & EV Charging",0,8.5,896,1.05,0);
dn("Terminal Asta Selatan",0,884,0,930,30,"map-pin");
/* city gates: ASTA CITY name boards */
for(var i=0;i<4;i++){var e=i*Ce/2;
  ze(En("ASTA CITY"),WHITE,2484*H(e),34,2484*W(e),2.2,2.2,1,e+Ce);
}
/* ---------- 4. UTILITAS TAHAP 2 (v2.1) ---------- */
/* Puskesmas distrik x4 */
var pusk=[["Puskesmas Tenggara",Ce/8],["Puskesmas Timur Laut",5*Ce/8],
          ["Puskesmas Barat Laut",9*Ce/8],["Puskesmas Barat Daya",13*Ce/8]];
for(var pk2 of pusk){
  var px2=1026*H(pk2[1]),pz2=1026*W(pk2[1]);
  ps(px2,pz2,34,20,12,pk2[1],CREAM,TEAL);
  ne(RED,px2,13.2,pz2,4.6,1.1,1.1,pk2[1]); ne(RED,px2,13.2,pz2,1.1,1.1,4.6,pk2[1]);
  ze(En(pk2[0]),WHITE,px2+13*H(pk2[1]),8,pz2+13*W(pk2[1]),.85,.85,1,pk2[1]+Ce);
  dn(pk2[0],px2,pz2,px2+60*H(pk2[1]),pz2+60*W(pk2[1]),30,"map-pin");
}
/* Pintu air kanal x4 (side basin, tidak menghalangi perahu) */
for(var i=0;i<4;i++){var e=Ce/4+i*Ce/2;
  boxAt(Dt,624,-3.4,e,10,3.6,1.2);
  for(var s=-3;s<=3;s+=3)ne(GOLD,(624)*H(e)+s*W(e),-1.3,(624)*W(e)-s*H(e),.5,1.1,.5,e);
  ps(656*H(e),656*W(e),18,12,8,e,CREAM,TEAL);
  ze(En("Pintu Air Kanal"),WHITE,648*H(e),6.5,648*W(e),.8,.8,1,e+Ce);
  dn("Pintu Air Kanal "+(i+1),656*H(e),656*W(e),700*H(e),700*W(e),26,"map-pin");
}
/* Air minum publik di promenade x8 + titik daur ulang lingkar 734 x8 */
for(var i=0;i<8;i++){var e=(i+.5)*Ce/4;
  ne(BLUE,623.8*H(e),.75,623.8*W(e),.9,1.5,.9,e);
  ne(WHITE,623.8*H(e),1.62,623.8*W(e),1.1,.22,1.1,e);
  ze(En("Air Minum"),WHITE,622.9*H(e),2.3,622.9*W(e),.34,.34,1,e+Ce);
  var rx=746*H(e),rz=746*W(e);
  for(var b=0;b<3;b++)je(pane[b],rx+(b-1)*2.2*W(e),.85,rz-(b-1)*2.2*H(e),.85,1.7);
  ze(En("Daur Ulang"),WHITE,rx,3.1,rz,.42,.42,1,e+Ce);
}
/* PLTS atap gedung publik (Balai Kota, Akademi, Pasar) */
for(var roof of[[-41,-41],[41,-41],[-41,41]]){
  for(var r3=0;r3<3;r3++)for(var c3=0;c3<4;c3++){
    var panel2=new cn(5.4,.16,3.4).rotateX(-.4);
    ze(panel2,DEEP,roof[0]-9+c3*6,18.9+r3*.5,roof[1]-6+r3*6,1,1,1);
  }
}
/* Parkir sepeda di dermaga + musholla & toilet publik Dermaga Selatan */
for(var i=0;i<4;i++){var e=dA(i);
  for(var b=0;b<6;b++)ne(Dt,(628)*H(e)+(8+b*1.1)*W(e),.5,(628)*W(e)-(8+b*1.1)*H(e),.09,1,.09,e);
}
ps(34,648,16,11,7,0,CREAM,TEAL);
sign("Musholla Dermaga",34,5.6,654.2,.65,0);
dn("Musholla Dermaga Selatan",34,648,34,690,18,"moon-star");
/* Hutan kota tepi Danau Lembah */
for(var i=0;i<64;i++){var a=i*Yt/64, rr=1.12+((i*37)%10)/38;
  var tx=1120+300*rr*H(a),tz=-1320+205*rr*W(a);
  if(Math.hypot(tx,tz)<2380)nl(tx,tz,7+((i*13)%5));
}
/* Perpustakaan keliling di Taman Kota */
ne(TEAL,58,1.9,30,3,3.2,8.5,.5); ne(WHITE,58,3.7,30,3.1,.5,8.6,.5);
sign("Perpustakaan Keliling",58,5.2,30,.55,.5);

/* P0-01 (kolaborasi ChatGPT): plaza Masjid Agung — paving ring, planter,
   bangku, lampu plaza; ditaruh di antara jalan radial (kelipatan 45 deg
   dikosongkan) agar tidak menutup akses. */
xs(38,7,16185078,.06); xs(52,5,14803425,.05); xs(64,4,16185078,.04);
for(var i=0;i<16;i++){
  var a=(i+.5)*Yt/16;
  /* planter melingkar + bunga */
  je(STONE,44*H(a),.35,44*W(a),3.4,.7);
  je(GREEN,44*H(a),.85,44*W(a),3.0,.5);
  for(var f=0;f<5;f++){var fa=a+f*1.256;
    je(pane[f%4],44*H(a)+1.1*H(fa),1.18,44*W(a)+1.1*W(fa),.34,.3);}
  /* bangku menghadap masjid */
  ne(TEAL,57*H(a),.48,57*W(a),2.6,.14,.75,a);
  ne(TEAL,57.45*H(a),.92,57.45*W(a),2.6,.8,.14,a);
  ne(Dt,57*H(a)-1*W(a),.24,57*W(a)+1*H(a),.12,.48,.6,a);
  ne(Dt,57*H(a)+1*W(a),.24,57*W(a)-1*H(a),.12,.48,.6,a);
  if(i%2===0)DS(66*H(a),66*W(a));
}
/* air mancur plaza selatan + utara (di sumbu, di luar tapak masjid) */
for(var s of[-1,1]){
  je(STONE,0,.4,s*34,7,.8); je(BLUE,0,.86,s*34,6.2,.14);
  je(CREAM,0,1.7,s*34,.8,1.8); je(GOLD,0,2.85,s*34,.5,.5);
}

/* P1-B (kolaborasi ChatGPT): nomor jembatan 01-32, reflektor tepi,
   parapet dekoratif di luar jalur kendaraan/pejalan kaki. */
for(var i=0;i<32;i++){
  var a=i*Ce/16, bw=i%8===0?22:12;
  for(var s of[-1,1]){
    var ex=604*H(a)+s*(bw/2+.35)*W(a), ez=604*W(a)-s*(bw/2+.35)*H(a);
    ne(TEAL,ex,.95,ez,.28,.5,42,a);
    for(var r=-18;r<=18;r+=9)
      je(AMBER,ex+r*H(a),1.32,ez+r*W(a),.22,.22);
  }
  var nx=628*H(a)+9*W(a), nz=628*W(a)-9*H(a);
  ne(Dt,nx,1.5,nz,.18,3,.18,a);
  ze(En("Jembatan "+String(i+1).padStart(2,"0")),WHITE,nx,3.35,nz,.5,.5,1,a+Ce);
}

/* P1-02 (kolaborasi ChatGPT): taman bermain berbentuk, kanopi UMKM,
   pot/lampu Balai Kota, bangku baca perpustakaan. */
/* perosotan (41,41): menara + seluncuran miring + tangga */
ne(TEAL,41,1.5,38.5,2.2,3,2.2);
var slide=new cn(1.1,.16,5.2).rotateX(.62); ze(slide,ORANGE,41,1.55,42.6,1,1,1);
for(var s=0;s<5;s++)ne(Dt,41,.5+s*.62,37.1-s*.12,1.4,.1,.4);
/* ayunan (50,41) */
for(var s of[-1,1]){var leg=new cn(.14,3.4,.14).rotateZ(s*.32); ze(leg,Dt,50+s*2.1,1.6,41,1,1,1);}
ne(Dt,50,3.25,41,4.6,.16,.16);
for(var s of[-1,1]){ne(Dt,50+s*1.1,2.2,41,.05,2.1,.05); ne(RED,50+s*1.1,1.12,41,.85,.1,.45);}
/* jungkat-jungkit (32,41) */
je(Dt,32,.55,41,.7,1.1);
var plank=new cn(4.6,.14,.55).rotateZ(.16); ze(plank,AMBER,32,1.25,41,1,1,1);
ne(TEAL,29.9,1.62,41,.7,.12,.5); ne(TEAL,34.1,.95,41,.7,.12,.5);
/* permukaan karet taman */
je(2395827,41,.05,41,15,.1);
/* kanopi miring + keranjang buah UMKM */
for(var s=0;s<8;s++){var x=-63+s*6.2;
  var can=new cn(5.2,.14,3.4).rotateX(-.34); ze(can,s%2?TEAL:ORANGE,x,3.75,59.6,1,1,1);
  je(9080173,x-1.5,.45,60.9,.85,.9); je(pane[s%4],x-1.5,1.0,60.9,.8,.35);
  je(9080173,x+1.5,.45,60.9,.85,.9); je(pane[(s+1)%4],x+1.5,1.0,60.9,.8,.35);
}
/* pot bunga + lampu pintu Balai Kota */
for(var s of[-1,1]){je(STONE,-52+s*5,.5,-27,1.5,1); je(GREEN,-52+s*5,1.2,-27,1.3,.6); DS(-52+s*9,-27);}
/* portal + bangku baca perpustakaan (fasad selatan z=-51) */
ne(TEAL,58,2.6,-50.7,4.6,5.2,.5); ne(GOLD,58,5.45,-50.7,5.4,.5,.7);
for(var b=0;b<3;b++){ne(TEAL,52+b*6,.48,-45,2.6,.14,.75); ne(TEAL,52+b*6,.92,-44.55,2.6,.8,.14);}

/* P2-01 (kolaborasi ChatGPT): dermaga, stasiun monorel, terminal, halte. */
/* dermaga: kanopi tunggu, bangku, papan nama, fender ponton */
for(var i=0;i<4;i++){var a=dA(i);
  var cx=621*H(a)+5.5*W(a),cz=621*W(a)-5.5*H(a);
  var can=new cn(7,.18,4).rotateX(-.18); ze(can,TEAL,cx,3.6,cz,1,1,1,a);
  for(var s of[-1,1])ne(Dt,cx+s*3*W(a),1.8,cz-s*3*H(a),.16,3.6,.16,a);
  ne(TEAL,cx,.55,cz,4.5,.14,.8,a); ne(TEAL,cx+.45*H(a),1.0,cz+.45*W(a),4.5,.75,.14,a);
  sign("Dermaga "+nr[i],625*H(a),3.0,625*W(a),.6,a+Ce);
  for(var f=-4;f<=4;f+=2)je(Dt,610.5*H(a)+f*W(a),-4.5,610.5*W(a)-f*H(a),.55,1.1);
}
/* stasiun monorel: bangku peron, marka aman, papan nama beda */
var stNames=["Stasiun Monorel Barat","Stasiun Monorel Tengah","Stasiun Monorel Timur"];
for(var si=0;si<3;si++){var sx=[-1200,0,1200][si];
  ne(AMBER,sx,18.12,1005.2,70,.06,.5);
  for(var b=-24;b<=24;b+=12){ne(TEAL,sx+b,18.7,1008,3.4,.16,.85); ne(TEAL,sx+b,19.2,1008.5,3.4,.8,.16);}
  sign(stNames[si],sx,26.5,1011.2,1.0,0);
  sign("Peron 1",sx-30,22.5,1008,.55,0);
}
/* terminal: marka bay kosong (bus balok statis dihapus), papan info */
for(var s=0;s<5;s++){var x=-36+s*18;
  ne(WHITE,x-2.2,.06,884,.25,.05,14); ne(WHITE,x+2.2,.06,884,.25,.05,14);
  sign("Bay "+(s+1),x,3.4,876,.55,0);
}
sign("Jadwal Keberangkatan",0,4.6,899,.8,0);
/* 8 halte kanal r=641 */
for(var i=0;i<8;i++){var a=(i+.5)*Ce/4, hx=643*H(a), hz=643*W(a);
  var hc=new cn(5,.16,2.4).rotateX(-.15); ze(hc,TEAL,hx,3.1,hz,1,1,1,a);
  for(var s of[-1,1])ne(Dt,hx+s*2.2*W(a),1.55,hz-s*2.2*H(a),.14,3.1,.14,a);
  ne(AMBER,hx,.55,hz,3.6,.14,.7,a);
  sign("Halte Kanal "+(i+1),hx,3.9,hz,.42,a+Ce);
}

/* P3-01 (kolaborasi ChatGPT): puskesmas, PLTS, reservoir. */
for(var pu of pusk){var a=pu[1], cx=1026*H(a), cz=1026*W(a);
  var can=new cn(9,.18,4).rotateX(-.2); ze(can,TEAL,cx-12*H(a),4.4,cz-12*W(a),1,1,1,a);
  sign("IGD 24 Jam",cx-13*H(a),5.6,cz-13*W(a),.6,a+Ce);
  ne(WHITE,cx-16*H(a),.05,cz-16*W(a),7,.06,4.5,a);
  ne(RED,cx-16*H(a),.1,cz-16*W(a),2.2,.06,.6,a); ne(RED,cx-16*H(a),.1,cz-16*W(a),.6,.06,2.2,a);
}
sign("Awas Tegangan Tinggi",px,3.2,pz-20,.7,pk+Ce);
for(var s=-1;s<=1;s++){
  sign("Reservoir 0"+(s+2),dx+s*17,7.5,dz+7.8,.65,0);
  je(Dt,dx+s*17+8.5,1.2,dz,.45,2.4);
  ne(Dt,dx+s*17,10.95,dz,15.4,.12,.12);
}

/* P4-01 (kolaborasi ChatGPT): distrik, danau, gerbang. */
var districts=["Taman Selatan","Kawasan Festival","Sentra Timur","Tepian Danau","Taman Utara","Bukit Barat","Kota Barat","Sentra Industri"];
for(var i=0;i<8;i++){var a=(i+.5)*Ce/4, dx=1500*H(a)+10*W(a), dz=1500*W(a)-10*H(a);
  ne(Dt,dx,2.2,dz,.22,4.4,.22,a);
  sign(districts[i],dx,5.0,dz,.85,a+Ce);
  for(var tr=0;tr<6;tr++){var ta=a+(tr-2.5)*.018, rr=1420+((i*37+tr*53)%160);
    nl(rr*H(ta),rr*W(ta),6+((i+tr)%5));}
}
/* tepian Danau Lembah: bangku pandang, batu, papan info */
for(var vp of[[1120,-1080],[1450,-1320]]){
  ne(TEAL,vp[0],.55,vp[1],3.2,.16,.9); ne(TEAL,vp[0],1.05,vp[1]+.5,3.2,.85,.16);
  sign("Danau Lembah",vp[0],3.2,vp[1]-2,.7,0);
}
for(var i=0;i<24;i++){var a=i*Yt/24;
  je(STONE,1120+305*H(a),.5,-1320+210*W(a),2.2+((i*7)%3),1.1);
  je(GREEN,1120+318*H(a),.7,-1320+222*W(a),1.8,1.4);
}
/* gerbang kota: papan nama, lampu, pos jaga di luar jalur */
var gates=[["Gerbang Selatan",0,2490,0],["Gerbang Timur",2490,0,Ce/2],
           ["Gerbang Utara",0,-2490,Ce],["Gerbang Barat",-2490,0,-Ce/2]];
for(var g of gates){
  sign(g[0]+" Asta City",g[1],17,g[2],1.3,g[3]+Ce);
  for(var s of[-1,1]){
    var gx=g[1]+s*14*W(g[3]), gz=g[2]-s*14*H(g[3]);
    DS(gx,gz);
    ne(CREAM,gx,1.6,gz,3.4,3.2,3.4,g[3]);
    ne(TEAL,gx,3.45,gz,4.0,.5,4.0,g[3]);
  }
}

/* P7-01 landmark: RSUD, Universitas, Mall (stadion tunda tapak) */
ps(1369,417,32,24,15,-.3,WHITE,TEAL);
sign("RSUD Asta City",1369,13.5,417,.9,0);
ne(RED,1369,15.8,417,3.2,1,1,0); ne(RED,1369,15.8,417,1,1,3.2,0);
dn("RSUD Asta City",1369,417,1369,477,30,"cross");
ps(320,-1450,30,22,12,.2,CREAM,TEAL);
ps(268,-1456,24,18,9,.2,CREAM,GOLD); ps(372,-1438,24,18,9,.2,CREAM,GOLD);
sign("Universitas Asta",320,10.5,-1450,.9,0);
dn("Universitas Asta",320,-1450,320,-1390,30,"graduation-cap");
ps(-1400,316,36,24,12,.3,CREAM,ORANGE);
sign("Asta City Mall",-1400,10.5,316,.9,0);
dn("Asta City Mall",-1400,316,-1400,376,30,"shopping-bag");

/* P8-01 siklus siang-malam: overlay langit + tombol */
(function(){
  var ov=document.createElement("div");
  ov.id="asta-night"; ov.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:5;background:rgba(10,18,60,0);transition:background 2s";
  document.body.appendChild(ov);
  var btn=document.createElement("button");
  btn.textContent="Malam"; btn.style.cssText="position:fixed;left:14px;bottom:86px;z-index:20;padding:9px 16px;border:0;border-radius:999px;background:#00435c;color:#fff;font:600 13px 'Plus Jakarta Sans',sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)";
  document.body.appendChild(btn);
  var night=false;
  function apply(){ ov.style.background=night?"rgba(10,18,60,.42)":"rgba(10,18,60,0)"; btn.textContent=night?"Siang":"Malam"; }
  btn.onclick=function(){ night=!night; apply(); };
  var h=new Date().getHours(); if(h>=18||h<6){ night=true; apply(); }
/* P8-02 glow lampu kanal+plaza saat malam */
for(var i=0;i<48;i++){var a=i*Yt/48;
  ze(new mi(.55,10,8),AMBER,623.8*H(a),4.2,623.8*W(a),1,1,1,0);
  ze(new mi(.55,10,8),AMBER,584.3*H(a),4.2,584.3*W(a),1,1,1,0);
}
for(var i=0;i<16;i++){var a=i*Yt/16;
  ze(new mi(.5,10,8),AMBER,66*H(a),4.6,66*W(a),1,1,1,0);
}

})();




/* P7-02 perumahan Hunian Selatan + kawasan industri */
for(var i=0;i<12;i++){var th=(-20+(i%6)*1.4)*Ce/180, rr=i<6?1268:1292;
  ps(rr*H(th),rr*W(th),16,13,7+(i%3),th,i%2?CREAM:WHITE,i%3?ORANGE:TEAL);}
sign("Hunian Asta",-370,6,1250,.85,0); je(Dt,-370,3,1250,.18,6);
dn("Hunian Asta",-370,1250,-370,1310,30,"home");
[[1202,1121],[1250,1068],[1295,1012],[1338,955]].forEach(function(c){
  ps(c[0],c[1],44,30,12,Math.atan2(c[0],c[1]),STONE,DEEP);
  je(Dt,c[0]+14,9,c[1]-6,1.6,18);});
sign("Sentra Industri Asta",1285,8,1040,.9,0); je(Dt,1285,4,1040,.18,8);
dn("Sentra Industri Asta",1285,1040,1285,1100,30,"factory");

/* Loader GLB kota: window.astaLoadGLB(url,x,z,skala,rotY) + tombol file */
window.astaLoadGLB=function(url,px,pz,scale,rotY){
  scale=scale||1; rotY=rotY||0;
  return fetch(url).then(function(r){return r.arrayBuffer()}).then(function(buf){
    var dv=new DataView(buf), jsonLen=dv.getUint32(12,true);
    var gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jsonLen)));
    var binOff=20+jsonLen+8;
    function acc(i){var a=gltf.accessors[i],bv=gltf.bufferViews[a.bufferView];
      var comp={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
      var n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
      return new comp(buf,binOff+(bv.byteOffset||0)+(a.byteOffset||0),a.count*n);}
    var made=0;
    (gltf.meshes||[]).forEach(function(mesh){mesh.primitives.forEach(function(pr){
      var pos=acc(pr.attributes.POSITION);
      var g=new mi(1,4,3), Attr=g.attributes.position.constructor;
      g.setAttribute("position",new Attr(pos,3));
      if(pr.attributes.NORMAL)g.setAttribute("normal",new Attr(acc(pr.attributes.NORMAL),3));
      if(pr.indices!==undefined)g.setIndex(Array.from(acc(pr.indices)));
      var col=CREAM, mat=gltf.materials&&gltf.materials[pr.material];
      if(mat&&mat.pbrMetallicRoughness&&mat.pbrMetallicRoughness.baseColorFactor){
        var c=mat.pbrMetallicRoughness.baseColorFactor;
        col=(Math.round(c[0]*255)<<16)|(Math.round(c[1]*255)<<8)|Math.round(c[2]*255);}
      var im=new Dr(g,new On({color:col,roughness:.85}),1);
      var dm=new tn; dm.position.set(px,0,pz); dm.rotation.y=rotY; dm.scale.set(scale,scale,scale); dm.updateMatrix();
      im.setMatrixAt(0,dm.matrix); im.castShadow=im.receiveShadow=true; Tn.add(im); made++;
    })});
    return made;
  });
};
(function(){
  var inp=document.createElement("input"); inp.type="file"; inp.accept=".glb"; inp.style.display="none";
  document.body.appendChild(inp);
  var btn=document.createElement("button"); btn.textContent="Muat GLB";
  btn.style.cssText="position:fixed;left:14px;bottom:186px;z-index:20;padding:9px 16px;border:0;border-radius:999px;background:#00435c;color:#fff;font:600 13px 'Plus Jakarta Sans',sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)";
  document.body.appendChild(btn);
  btn.onclick=function(){inp.click()};
  inp.onchange=function(){var f=inp.files[0]; if(!f)return;
    window.astaLoadGLB(URL.createObjectURL(f),120,120,1,0).then(function(n){
      btn.textContent="GLB dimuat ("+n+" mesh)";});};
  window.astaLoadGLB("/assets/masjid-agung-asta-city.glb",215,165,.45,0);
  window.astaLoadGLB("/assets/avanza.glb",14,54,1,0);
})();
sign("Miniatur Masjid (GLB)",215,22,165,.8,0); je(Dt,215,11,165,.18,22);
sign("Avanza Bung Asta",14,3.4,54,.8,0);
dn("Avanza Bung Asta",14,54,14,98,22,"car");
ne(RED,14,3,54,1.6,.8,1.6);
dn("Miniatur Masjid GLB",215,165,215,225,26,"landmark");

/* Pohon mangga GLB Bung Asta: plaza + promenade kanal */
(function(){
  var spots=[];
  for(var i=0;i<16;i++){var a=i/16*Yt; spots.push([H(a)*50,W(a)*50]);}
  for(var i=0;i<8;i++){var a=i/8*Yt+.1; spots.push([H(a)*580,W(a)*580]); spots.push([H(a)*648,W(a)*648]);}
  spots.forEach(function(s,i){window.astaLoadGLB("/assets/pohon-mangga.glb",s[0],s[1],1.15,(i%7)*.9);});
})();

/* P8-03 cuaca: cerah/mendung/hujan/kabut */
(function(){
  var modes=["Cerah","Mendung","Hujan","Kabut"], i=0;
  var ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:15;transition:background 1.5s";
  document.body.appendChild(ov);
  var rain=document.createElement("canvas");
  rain.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:16;display:none";
  document.body.appendChild(rain);
  var btn=document.createElement("button"); btn.textContent="Cuaca: Cerah";
  btn.style.cssText="position:fixed;left:14px;bottom:240px;z-index:20;padding:9px 16px;border:0;border-radius:999px;background:#00435c;color:#fff;font:600 13px 'Plus Jakarta Sans',sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)";
  document.body.appendChild(btn);
  var drops=[]; for(var k=0;k<220;k++)drops.push([Math.random(),Math.random()]);
  function drawRain(){
    if(modes[i]!=="Hujan")return;
    rain.width=innerWidth; rain.height=innerHeight;
    var c=rain.getContext("2d"); c.strokeStyle="rgba(180,210,240,.55)"; c.lineWidth=1.4; c.beginPath();
    drops.forEach(function(d){var x=d[0]*innerWidth,y=((d[1]+performance.now()/900)%1)*innerHeight;
      c.moveTo(x,y); c.lineTo(x-4,y+16);});
    c.stroke(); requestAnimationFrame(drawRain);
  }
  btn.onclick=function(){
    i=(i+1)%4; btn.textContent="Cuaca: "+modes[i];
    ov.style.background=["transparent","rgba(90,105,125,.28)","rgba(60,80,110,.32)","rgba(220,228,235,.45)"][i];
    rain.style.display=modes[i]==="Hujan"?"block":"none";
    if(modes[i]==="Hujan")drawRain();
  };
})();

})();
