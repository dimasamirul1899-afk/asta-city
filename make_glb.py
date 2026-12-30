#!/usr/bin/env python3
"""Generate Masjid Agung Asta City as a standalone GLB (no external deps).
Coordinate system matches the web city: x=east, y=up, z=south, meters.
Prayer hall 26x26 m, dome r=9.6 m at y=12, 4 minarets h=27.6 m at (+-15,+-15).
"""
import json, math, struct, sys

MATS = {
    "cream":  [0.98, 0.96, 0.89, 1], "teal": [0.02, 0.47, 0.43, 1],
    "deep":   [0.05, 0.22, 0.26, 1], "gold": [0.85, 0.65, 0.24, 1],
    "stone":  [0.54, 0.50, 0.45, 1], "amber":[1.0, 0.78, 0.35, 1],
    "blue":   [0.07, 0.55, 0.72, 1], "ruby": [0.75, 0.16, 0.24, 1],
    "carpet": [0.08, 0.42, 0.36, 1], "white":[1, 1, 1, 1],
}
# material -> (positions, normals, indices)
geo = {k: ([], [], []) for k in MATS}

def add(mat, verts, norms, faces, off=(0,0,0), rot_y=0.0):
    P, N, I = geo[mat]; base = len(P)//3
    c, s = math.cos(rot_y), math.sin(rot_y)
    for (x,y,z) in verts:
        P += [x*c+z*s+off[0], y+off[1], -x*s+z*c+off[2]]
    for (x,y,z) in norms:
        N += [x*c+z*s, y, -x*s+z*c]
    for f in faces: I += [base+i for i in f]

def box(mat, cx,cy,cz, sx,sy,sz, rot_y=0.0):
    x,y,z = sx/2, sy/2, sz/2
    faces_v = [(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z), (x,-y,-z),(-x,-y,-z),(-x,y,-z),(x,y,-z),
               (-x,y,z),(x,y,z),(x,y,-z),(-x,y,-z), (-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z),
               (x,-y,z),(x,-y,-z),(x,y,-z),(x,y,z), (-x,-y,-z),(-x,-y,z),(-x,y,z),(-x,y,-z)]
    norms = [(0,0,1)]*4+[(0,0,-1)]*4+[(0,1,0)]*4+[(0,-1,0)]*4+[(1,0,0)]*4+[(-1,0,0)]*4
    faces = [(i,i+1,i+2,i) if False else (i,i+1,i+2) for i in range(0,24,4)] + \
            [(i,i+2,i+3) for i in range(0,24,4)]
    # fix winding per face group order above (front,back,top,bottom,right,left)
    add(mat, faces_v, norms, faces, (cx,cy,cz), rot_y)

def cyl(mat, cx,cy,cz, r, h, seg=24, r_top=None, cap=True):
    rt = r if r_top is None else r_top
    verts, norms, faces = [], [], []
    for i in range(seg+1):
        a = 2*math.pi*i/seg; ca, sa = math.cos(a), math.sin(a)
        verts += [(r*sa,-h/2,r*ca),(rt*sa,h/2,rt*ca)]
        slope = (r-rt)/h
        n = (sa, slope, ca); ln = math.sqrt(sum(v*v for v in n))
        norms += [tuple(v/ln for v in n)]*2
    for i in range(seg):
        b = i*2; faces += [(b,b+2,b+1),(b+1,b+2,b+3)]
    if cap:
        cb = len(verts); verts.append((0,h/2,0)); norms.append((0,1,0))
        for i in range(seg):
            a1,a2 = 2*math.pi*i/seg, 2*math.pi*(i+1)/seg
            b = len(verts)
            verts += [(rt*math.sin(a1),h/2,rt*math.cos(a1)),(rt*math.sin(a2),h/2,rt*math.cos(a2))]
            norms += [(0,1,0)]*2; faces.append((cb,b+1,b))
    add(mat, verts, norms, faces, (cx,cy,cz))

def dome(mat, cx,cy,cz, r, seg=40, rings=14):
    verts, norms, faces = [], [], []
    for j in range(rings+1):
        phi = (math.pi/2)*j/rings
        for i in range(seg+1):
            a = 2*math.pi*i/seg
            x = r*math.sin(phi)*math.sin(a); y = r*math.cos(phi); z = r*math.sin(phi)*math.cos(a)
            verts.append((x,y,z)); norms.append((x/r,y/r,z/r))
    for j in range(rings):
        for i in range(seg):
            b = j*(seg+1)+i
            faces += [(b,b+seg+1,b+1),(b+1,b+seg+1,b+seg+2)]
    add(mat, verts, norms, faces, (cx,cy,cz))

def sphere(mat, cx,cy,cz, r, seg=16, rings=10):
    verts, norms, faces = [], [], []
    for j in range(rings+1):
        phi = math.pi*j/rings
        for i in range(seg+1):
            a = 2*math.pi*i/seg
            x=r*math.sin(phi)*math.sin(a); y=r*math.cos(phi); z=r*math.sin(phi)*math.cos(a)
            verts.append((x,y,z)); norms.append((x/r,y/r,z/r))
    for j in range(rings):
        for i in range(seg):
            b=j*(seg+1)+i; faces += [(b,b+seg+1,b+1),(b+1,b+seg+1,b+seg+2)]
    add(mat, verts, norms, faces, (cx,cy,cz))

def torus_arc(mat, cx,cy,cz, R, r, arc, rot_z, seg=36, tube=10):
    verts, norms, faces = [], [], []
    for i in range(seg+1):
        a = arc*i/seg + rot_z
        for j in range(tube+1):
            b = 2*math.pi*j/tube
            x = (R+r*math.cos(b))*math.cos(a); y=(R+r*math.cos(b))*math.sin(a); z=r*math.sin(b)
            verts.append((x,y,z))
            nx,ny,nz = math.cos(b)*math.cos(a), math.cos(b)*math.sin(a), math.sin(b)
            norms.append((nx,ny,nz))
    for i in range(seg):
        for j in range(tube):
            b=i*(tube+1)+j; faces += [(b,b+tube+1,b+1),(b+1,b+tube+1,b+tube+2)]
    add(mat, verts, norms, faces, (cx,cy,cz))

# ---- plaza & prayer hall ----
cyl("stone", 0,0.08,0, 27,0.16,64)
cyl("cream", 0,0.2,0, 24,0.1,64)
box("cream", 0,0.4,0, 26,0.52,26)                     # plinth
box("cream", -12.8,5,0, 0.4,10,26); box("cream", 12.8,5,0, 0.4,10,26)
box("cream", 0,5,-12.8, 26,10,0.45)
box("cream", -7.25,5,12.8, 11.5,10,0.4); box("cream", 7.25,5,12.8, 11.5,10,0.4)
box("cream", 0,8.6,12.8, 3,2.8,0.4)                    # south lintel
box("teal", 0,9.85,0, 27,0.7,27)                       # roof slab / parapet base
for a in [x*1.65-12.4 for x in range(16)]:             # merlons
    box("teal", a,10.55,13.05, .85,.75,.35); box("teal", a,10.55,-13.05, .85,.75,.35)
    box("teal", 13.05,10.55,a, .35,.75,.85); box("teal", -13.05,10.55,a, .35,.75,.85)
box("gold", 0,9.45,13.02, 26.2,.22,.18); box("gold", 0,9.45,-13.02, 26.2,.22,.18)
# stained glass
pane=["teal","amber","blue","ruby"]
def window_eastwest(s, y, z, mat):
    box("deep", s*13.04, y, z, .14, 2.9, 1.9)          # dark arch frame
    cyl("deep", s*13.04, y+1.45, z, .95, .14, 16)      # arch head (disc)
    box(mat, s*13.1, y, z, .1, 2.5, 1.5)               # stained pane
    box("cream", s*13.16, y, z, .06, 2.5, .12)         # mullions
    box("cream", s*13.16, y, z, .06, .12, 1.5)
    box("stone", s*13.1, y-1.62, z, .3, .22, 2.1)      # sill
def window_south(x, y, mat):
    box("deep", x, y, 13.04, 1.9, 2.9, .14)
    cyl("deep", x, y+1.45, 13.04, .95, .14, 16)
    box(mat, x, y, 13.1, 1.5, 2.5, .1)
    box("cream", x, y, 13.16, .12, 2.5, .06)
    box("cream", x, y, 13.16, 1.5, .12, .06)
    box("stone", x, y-1.62, 13.1, 2.1, .22, .3)
for s in (-1,1):
    for zi,z in enumerate(range(-10,11,5)):
        for yi,y in enumerate((3.2,6.9)):
            window_eastwest(s, y, z, pane[(zi+yi)%4])
for xi,x in enumerate((-10,-5,5,10)):
    for yi,y in enumerate((3.2,6.9)):
        window_south(x, y, pane[(xi+yi+1)%4])
# wall pilasters + skirting (paneling, not blank walls)
for a in range(-12,13,4):
    box("stone", a, .75, 13.05, .7, 1.5, .18); box("stone", a, .75, -13.05, .7, 1.5, .18)
    box("stone", 13.05, .75, a, .18, 1.5, .7); box("stone", -13.05, .75, a, .18, 1.5, .7)
# interior: carpet, mihrab, minbar, columns, lamps
for i in range(12):
    box("carpet" if i%2 else "deep", 0,0.68,-10.45+i*1.94, 24,0.05,1.93)
box("deep", 0,5,-12.47, 24.8,9.2,0.2)
box("teal", 0,3,-12.14, 4.4,5,0.26); box("gold", 0,3,-11.92, 3.55,4.8,0.22)
for t in range(4): box("gold" if t%2 else "teal", 0,6.1+t*.62,-11.78+t*.1, 3.6-t*.7,.5,.3)
for i in range(6): box("teal", 4.8,1+i*.23,-9-i*.49, 1.9,.6+i*.46,.54)
for sx in (-1,1):
    for z in (-8,0,8):
        cyl("cream", sx*7.9,5,z, .45,9.4,16)
        for y in (1.1,6.3,9.35): cyl("gold", sx*7.9,y,z, .65,.21,16)
for lx in (-6,0,6):
    for lz in (-6,0,6):
        cyl("deep", lx,9.2,lz, .035,3.4,6); sphere("amber", lx,7.35,lz, .42)
# drum + dome + ribs + finial crescent
cyl("cream", 0,11,0, 9.7,2,48)
for i in range(48):
    a=i*math.pi/24
    box("gold" if i%2 else "deep", 8.7*math.sin(a),11,8.7*math.cos(a), 1.18,2,.25, a)
dome("teal", 0,12,0, 9.56)
for k in range(16):
    a=k*math.pi/8
    for p10 in range(2,15):
        p=p10/10; rr=9.62*math.sin(p); yy=12+9.62*math.cos(p)
        box("gold", rr*math.sin(a),yy,rr*math.cos(a), .2,.34,.2, a)
cyl("gold", 0,23.9,0, .13,5.4,10); sphere("gold", 0,25.9,0, .42)
torus_arc("gold", 0,27.3,0, 1.15,.17, math.pi*1.4, math.pi*0.8)
# corner turrets + minarets
for sx in (-1,1):
    for sz in (-1,1):
        cyl("cream", sx*9,10.5,sz*9, 3.5,1.2,24); dome("teal", sx*9,11.1,sz*9, 3.5,28,10)
        cyl("cream", sx*15,12,sz*15, 1.12,24,20)
        for y in (3,17,23): cyl("teal", sx*15,y,sz*15, 1.68,.6,20)
        for by in (16.9,22.5):
            cyl("teal", sx*15,by,sz*15, 1.95,.4,24); cyl("gold", sx*15,by+.32,sz*15, 1.7,.16,24)
        dome("teal", sx*15,24,sz*15, 1.48,24,10)
        cyl("gold", sx*15,26.2,sz*15, .09,1.8,8); sphere("gold", sx*15,27.3,sz*15, .3)
        for wy in (7,11.5,19.8): box("amber", sx*15+sx*1.14,wy,sz*15, .12,1.5,.5)
# pishtaq portal
for s in (-1,1):
    box("cream", s*3.4,6,14.3, 1.7,12,1.3); box("teal", s*3.4,12.25,14.3, 2.1,.6,1.6)
    cyl("gold", s*3.4,13.1,14.3, .3,1.2,12); sphere("gold", s*3.4,13.95,14.3, .42)
    box("deep", s*3.4,5.5,14.98, .9,7.5,.14); box("amber", s*3.4,5.5,15.06, .55,6.8,.08)
box("cream", 0,12.25,14.3, 8.6,1.1,1.3); box("teal", 0,11.15,15.0, 6.8,1.0,.18)
# riwaq arcade + fountains
for a in range(-20,21,4):
    for (x,z) in [(a,-20),(a,20),(-20,a),(20,a)]:
        if z==20 and abs(x)<4: continue
        cyl("cream", x,2.25,z, .3,4.5,12); cyl("gold", x,4.62,z, .46,.28,12)
# riwaq beams (cream, deep) + teal roof slabs with overhang + gold cornice
for (x,z,sx,sz) in [(0,-20,41.5,1.1),(-20,0,1.1,41.5),(20,0,1.1,41.5),(-13,20,15,1.1),(13,20,15,1.1)]:
    box("cream", x,4.85,z, sx,.85,sz)
    box("gold", x,5.36,z, sx+.15,.18,sz+.15)
    box("teal", x,5.75,z, sx+.7,.55,sz+1.5 if sz<2 else sz+.7)
for cx in (-20,20):
    for cz in (-20,20):
        cyl("cream", cx,5.2,cz, 2.1,.8,20); dome("teal", cx,5.6,cz, 2.1,24,10)
for fx in (-15.5,15.5):
    cyl("stone", fx,.45,15.5, 3.1,.9,8); cyl("blue", fx,.92,15.5, 2.7,.14,8)
    cyl("cream", fx,1.5,15.5, .34,1.6,12); dome("teal", fx,2.1,15.5, 1.25,20,8)
    sphere("gold", fx,3.55,15.5, .3)

# ---- write GLB ----
bin_chunks, buffer_views, accessors, meshes, materials = [], [], [], [], []
offset = 0
def push(data, target):
    global offset
    pad = (4 - len(data) % 4) % 4
    bin_chunks.append(data + b"\0"*pad)
    buffer_views.append({"buffer":0,"byteOffset":offset,"byteLength":len(data),"target":target})
    offset += len(data) + pad
    return len(buffer_views)-1

for name, (P,N,I) in geo.items():
    if not I: continue
    pos = struct.pack("<%df" % len(P), *P); nor = struct.pack("<%df" % len(N), *N)
    idx = struct.pack("<%dI" % len(I), *I)
    pv, nv, iv = push(pos,34962), push(nor,34962), push(idx,34963)
    xs,ys,zs = P[0::3],P[1::3],P[2::3]
    accessors += [
        {"bufferView":pv,"componentType":5126,"count":len(P)//3,"type":"VEC3",
         "min":[min(xs),min(ys),min(zs)],"max":[max(xs),max(ys),max(zs)]},
        {"bufferView":nv,"componentType":5126,"count":len(N)//3,"type":"VEC3"},
        {"bufferView":iv,"componentType":5125,"count":len(I),"type":"SCALAR"}]
    materials.append({"name":name,"pbrMetallicRoughness":{
        "baseColorFactor":MATS[name],"metallicFactor":0.25 if name=="gold" else 0.0,
        "roughnessFactor":0.45 if name in ("gold","blue") else 0.8},
        "doubleSide":True})
    meshes.append({"name":"masjid_"+name,"primitives":[{
        "attributes":{"POSITION":len(accessors)-3,"NORMAL":len(accessors)-2},
        "indices":len(accessors)-1,"material":len(materials)-1}]})

gltf = {"asset":{"version":"2.0","generator":"Asta City governor build (Malika)",
        "extras":{"name":"Masjid Agung Asta City","units":"meters",
                  "coordinateSystem":"x=east, y=up, z=south; origin at mosque center, ground y=0",
                  "city":"Asta City","url":"https://city.astastore.id/api/mosque"}},
        "scene":0,"scenes":[{"name":"Masjid Agung Asta","nodes":list(range(len(meshes)))}],
        "nodes":[{"mesh":i,"name":m["name"]} for i,m in enumerate(meshes)],
        "meshes":meshes,"materials":materials,"accessors":accessors,
        "bufferViews":buffer_views,"buffers":[{"byteLength":offset}]}
js = json.dumps(gltf).encode(); js += b" " * ((4-len(js)%4)%4)
binb = b"".join(bin_chunks)
out = sys.argv[1] if len(sys.argv)>1 else "masjid-agung-asta-city.glb"
with open(out,"wb") as f:
    f.write(struct.pack("<III", 0x46546C67, 2, 12+8+len(js)+8+len(binb)))
    f.write(struct.pack("<II", len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack("<II", len(binb), 0x004E4942)); f.write(binb)
tris = sum(len(v[2])//3 for v in geo.values())
print(f"{out}: {12+8+len(js)+8+len(binb)} bytes, {tris} triangles, {len(meshes)} material meshes")
