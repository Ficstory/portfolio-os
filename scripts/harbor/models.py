"""Original miniature harbor models. Run using Blender 4.5's Python module.

    python models.py campus civic ssafy fnda ship pizza exam survey
    python models.py --proof campus
    python models.py ship --headings

The same orthographic projection is used by Harbor.tsx. Coordinates in the
ground plane are in miniature world units. Screen Y increases downwards.
"""
import math
import random
import sys
from pathlib import Path
from math import cos, sin, pi, radians
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
PROOF = '--proof' in sys.argv
out = ROOT / ('tmp/harbor' if PROOF else 'public/harbor')
out.mkdir(exist_ok=True, parents=True)
fonts = {}
for family, files in {
    'ko': ['C:/Windows/Fonts/malgunbd.ttf', '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/System/Library/Fonts/AppleSDGothicNeo.ttc'],
    'latin': ['C:/Windows/Fonts/arialbd.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
}.items():
    fonts[family] = next((bpy.data.fonts.load(f) for f in files if Path(f).exists()),None)

def rgb(hexval):
    return tuple(((int(hexval[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)

def mat(c):
    if c not in materials:
        m=bpy.data.materials.new(c)
        m.diffuse_color=rgb(c)
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=rgb(c)
        bs.inputs['Roughness'].default_value=.33 if c in glass else .69
        materials[c]=m
    return materials[c]

def obj(name,data):
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    return ob

def finish(ob,c,bev=0):
    ob.data.materials.append(mat(c))
    if bev:
        mod=ob.modifiers.new('Soft edge','BEVEL')
        mod.width=bev
        mod.segments=3
        mod.harden_normals=True
    return ob

def mesh(pts,faces,c,bev=0):
    d=bpy.data.meshes.new('Form')
    d.from_pydata(pts,[],faces)
    d.update()
    return finish(obj('Part',d),c,bev)

def loft(rings,c,bev=0):
    n=len(rings[0])
    faces=[tuple(reversed(range(n)))]
    for j in range(len(rings)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
    return mesh(sum(rings,[]),faces,c,bev)

def slab(x,y,z,w,d,h,c,bev=.025,rot=0):
    # z denotes the bottom face
    rings=[[(u*w/2,v*d/2,k*h) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in (0,1)]
    ob=loft(rings,c,min(bev,h*.44,w*.44,d*.44))
    ob.location=(x,y,z)
    ob.rotation_euler.z=rot
    return ob

def tube(x,y,z,r,h,c,r2=None,n=24,bev=.01):
    pts=[[(rad*cos(i*2*pi/n),rad*sin(i*2*pi/n),k*h) for i in range(n)] for k,rad in enumerate((r,r if r2 is None else r2))]
    ob=loft(pts,c,min(bev,h*.3,r*.3))
    ob.location=(x,y,z)
    return ob

def rod(a,b,r,c,n=10):
    a,b=Vector(a),Vector(b)
    o=tube(*a,r,(b-a).length,c,n=n,bev=0)
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return o

def bean(x,y,z,a,b,h,c):
    rings=[]
    for j in range(11):
        t=(j/10-.5)*3.135
        rings.append([(a*cos(t)*cos(i*pi/8),b*cos(t)*sin(i*pi/8),h*sin(t)) for i in range(16)])
    o=loft(rings,c)
    for p in o.data.polygons: p.use_smooth=True
    o.location=(x,y,z)
    return o

def text(x,y,z,s,size,c,side=False,angle=None):
    data=bpy.data.curves.new('Lettering','FONT')
    data.body=s
    data.align_x='CENTER'
    data.align_y='CENTER'
    font=fonts['latin' if s.isascii() else 'ko']
    if font: data.font=font
    data.size=size
    data.extrude=.014
    data.bevel_depth=.004
    ob=finish(obj(s,data),c)
    ob.location=(x,y,z)
    ob.rotation_euler=(pi/2,0,angle if angle is not None else pi/2 if side else 0)
    return ob

milk='fff5de'
white='fffdf8'
stone='d5c3a7'
dark='233547'
navy='184276'
glass=['244961','38657a','558393','203e56']
green='398370'
red='dd4229'
orange='fb8a30'
gold='ffc348'
grass='9dbd60'
wood='a36540'
metal='586668'
coast='8b9184'
Z=.61

def tree(x,y,size=1,pine=False,z=Z):
    s=size
    tube(x,y,z,.1*s,.96*s,wood,.075*s,10)
    if pine:
        for k,c in enumerate(('256c56','358662','58a05e')):
            tube(x,y,z+(.44+.39*k)*s,(.61-.08*k)*s,.98*s,c,.03,10,.055)
    else:
        a,b=random.choice([('74a744','91bc52'),('499454','67a946'),('8eb33f','afcb53'),('41835d','679948'),('d8a035','f1bb43')])
        bean(x,y,z+1.35*s,.67*s,.65*s,.79*s,a)
        bean(x-.28*s,y+.08*s,z+1.6*s,.5*s,.54*s,.63*s,b)
        bean(x+.32*s,y-.14*s,z+1.26*s,.46*s,.47*s,.6*s,a)

def lamp(x,y):
    tube(x,y,Z,.095,.28,dark)
    tube(x,y,Z,.042,1.34,dark)
    tube(x,y,Z+1.3,.12,.27,'fff3bc',.155,8)
    tube(x,y,Z+1.57,.19,.13,dark,.035,8)

def human(x,y,shirt,s=.93,base=Z):
    for dx in (-.073,.073):
        rod((x+dx,y,base),(x+dx,y,base+.28*s),.056,dark)
    tube(x,y,base+.23*s,.145,.26*s,shirt,.112,12,.035)
    bean(x,y,base+.57*s,.126,.116,.134,'ebad75')
    bean(x,y+.018,base+.63*s,.135,.122,.099,dark)

def bench(x,y):
    for i in (-.46,.46):
        slab(x+i,y,Z,.09,.34,.34,dark)
    for i in range(3):
        slab(x,y-.14+i*.14,Z+.3,1.27,.12,.065,'bc6f3e')
    slab(x,y+.18,Z+.33,1.29,.08,.26,wood)

def car(x,y,c,van=False):
    base=Z+.035
    for i in (-.54,.54):
        rod((x+i,y-.422,base+.17),(x+i,y+.422,base+.17),.177,'28363e',16)
        rod((x+i,y-.434,base+.17),(x+i,y+.434,base+.17),.084,stone)
    slab(x,y,base+.19,1.76,.81,.38,c,.12)
    slab(x-.06,y,base+.52,1.52 if van else 1.15,.73,.38 if van else .31,glass[0],.085)
    slab(x-.06,y,base+(.85 if van else .78),1.52 if van else 1.12,.75,.1,c,.045)
    slab(x-.04,y,base+.52,.09,.75,.34,c)
    for dy in (-.24,.24): slab(x+.874,y+dy,base+.33,.04,.17,.12,milk)

def island(district='campus'):
    # Cut corners and stepped sea wall
    border=[(-6,-5.25),(5.8,-5.25),(7.12,-4),(7.12,3.75),(5.75,5.2),(-5.75,5.2),(-7.12,3.8),(-7.12,-4.12)]
    for bottom,top,sc,c in [(-.12,.13,1.01,'476768'),(.12,.44,1,'938a7c'),(.42,.54,1.005,'eedfc1'),(.53,Z,.99,'e3d4b7')]:
        loft([[(x*sc,y*sc,z) for x,y in border] for z in (bottom,top)],c,.05)
    if district in ('civic','fnda'):
        # Boardwalk with two jetties, mooring posts and painted edge
        for x in ([-3.0,2.5] if district=='civic' else [1.33]):
            for j in range(10):
                slab(x,-5.29-j*.215,.37,1.66,.205,.132,random.choice([wood,'ce8c4b','b57944']))
            for dx in (-.77,.77):
                for y in (-5.5,-6.36,-7.26):
                    tube(x+dx,y,0,.081,.69,metal)
                    tube(x+dx,y,.675,.093,.061,milk)
            human(x,-6.6,red,base=.5)
    for i in range(-5,6):
        slab(i,-5.21,.12,.94,.2,.33,coast,.04)
        if i%2==0:tube(i,-4.94,Z,.097,.17,dark)
    for i in range(-3,4):
        slab(7.09,i,.12,.18,.94,.33,coast,.04)
        if i%2==0:tube(6.79,i,Z,.097,.17,dark)
    slab(0,-2.88,Z-.01,13.9,1.95,.04,'88918e')
    for i in range(-9,10):
        slab(i*.73,-2.88,Z+.03,.35,.048,.012,milk,0)
    for x in (-5.25,1.38):
        for j in range(7):
            slab(x,-3.59+j*.235,Z+.035,.62,.13,.01,white,0)
    for x,w in [(-2.1,4.9),(4.16,3.15)]:
        slab(x,-4.47,Z-.025,w,.83,.1,grass,.05)
        for n in range(7):
            r=random.uniform(.145,.28)
            bean(x+random.uniform(-.45,.45)*w,-4.43,Z+r,r*1.25,r,r,random.choice(['629947','518550','94b545']))
    for x in (-5.93,-.1,5.75):lamp(x,-4)
    for x in (-6.1,-4.5,-2.9,-1,1,2.7,4.1,5.4,6.32):tree(x,random.uniform(3.6,4.4),random.uniform(.89,1.38),random.random()<.48)
    for y in (-1,1.12,2.65): tree(-6.3,y,random.uniform(.82,1.16),y>1)
    for x,y in ((-4.3,-4.47),(3.23,-4.46),(6.28,2.55)):tree(x,y,.76)
    for x in (-4.9,.65,3):lamp(x,-1.66)
    for x in (-5.7,2.05):bench(x,-1.38)
    for x,y,c in [(-4.8,-1.44,red),(-2.25,-1.64,navy),(1.32,-4.32,orange),(5,-1.4,green),(5.52,-1.23,red)]:
        human(x,y,c)
    car({'campus':-2.28,'ssafy':.05,'civic':-3.14,'fnda':-1.19}[district],-2.5,random.choice([white,orange,'86bca8']),True)
    car({'campus':4.46,'ssafy':-4.33,'civic':2.73,'fnda':4.89}[district],-3.34,random.choice([red,gold,navy,green]))
    for i in range(17):
        x,y=random.choice([(-7.04,random.uniform(-4,3)),(random.uniform(-5,-2),5.13),(random.uniform(-6,-4),-5.18),(7.1,random.uniform(2.45,3.75))])
        r=random.uniform(.16,.51)
        slab(x,y,-.05,1.6*r,1.6*r,r,random.choice(['929388','6e7d79','b5ae99']),r*.27,random.random()*pi)

def offices(x,y,w,d,floors,c,trim,cols,wall=Z):
    h=floors*1.04+.2
    slab(x,y,wall,w,d,h,c,.075)
    for k in range(floors):
        z=wall+.22+k*1.04
        slab(x,y,z-.11,w+.13,d+.12,.09,trim)
        for i in range(cols):
            xx=x+((i+.5)/cols-.5)*(w-.25)
            slab(xx,y-d/2-.016,z,(w-.25)/cols-.15,.067,.66,random.choice(glass[:3]))
            slab(xx,y-d/2-.056,z+.44,(w-.25)/cols-.14,.028,.034,trim,0)
        for i in range(4):
            slab(x+w/2+.015,y+((i+.5)/4-.5)*d,z,.06,d/4-.14,.65,random.choice(glass))
    z=wall+h
    slab(x,y,z,w+.23,d+.23,.16,trim)
    slab(x,y,z+.16,w-.24,d-.24,.055,'b3b1a5')
    for j in range(2):
        slab(x+w*.22,y+.49-j*.84,z+.218,.94,.69,.355,stone)
        tube(x+w*.22,y+.49-j*.84,z+.57,.254,.032,metal)
    return z+.21

def flag(x,y,z,c):
    tube(x,y,z,.031,1.6,metal)
    slab(x+.435,y,z+.97,.88,.045,.55,c)
    bean(x,y,z+1.62,.06,.06,.06,gold)

def shop(x,y,w,d,h,c,trim,label):
    slab(x,y,Z,w,d,h,c,.08)
    f=y-d/2
    for i in (-1,0,1):
        slab(x+i*w*.302,f-.035,Z+.14,w*.258,.085,1.28,glass[1])
        slab(x+i*w*.302,f-.09,Z+.12,w*.28,.12,.12,milk)
        slab(x+i*w*.302,f-.09,Z+.32,.055,.08,1.05,milk)
    for j in range(3):
        slab(x+w/2,y+(j-1)*d*.28,Z+.29,.07,d*.24,1.08,glass[0])
    for i in range(11):
        xx=x+w*(i-5)/11
        ob=slab(xx,f-.32,Z+1.6,w/11+.006,.78,.09,trim if i%2==0 else white)
        ob.rotation_euler.x=.25
        slab(xx,f-.69,Z+1.36,w/11+.006,.068,.19,trim if i%2==0 else white)
    slab(x,y,Z+h,w+.2,d+.19,.16,trim,.05)
    slab(x,f-.07,Z+h-.45,w-.1,.14,.72,trim)
    text(x,f-.153,Z+h-.1,label,.55 if len(label)>3 else .68,white)
    return Z+h+.16

def sign(x,y,z,w,s,c,ink=white,sz=.75):
    slab(x,y,z,w,.23,1.02,c,.1)
    text(x,y-.123,z+.51,s,sz,ink)

def lighthouse(x,y):
    tube(x,y,Z,.68,.28,stone)
    tube(x,y,Z+.28,.53,1.8,white,.345)
    tube(x,y,Z+1.62,.415,.5,red,.362)
    tube(x,y,Z+2.11,.57,.12,dark)
    tube(x,y,Z+2.23,.35,.46,gold,n=10)
    tube(x,y,Z+2.69,.465,.37,red,.06)
    for j in range(8):
        a=j*pi/4
        tube(x+cos(a)*.32,y+sin(a)*.32,Z+2.23,.02,.46,dark,n=8)

def pizza():
    # The bridge is a separate waterfront stop, not an on-campus restaurant.
    slab(0,0,0,6.62,6.21,.48,coast,.23)
    slab(0,0,.46,6.58,6.18,.15,stone,.07)
    slab(-5.72,-1.58,.31,5.12,1.31,.27,'c8c4b7')
    slab(-2.62,-1.58,.582,10.92,1.23,.055,'808e98')
    for i in range(19):
        slab(2.49-i*.59,-1.58,.637,.29,.05,.01,white,0)
    for y in (-2.21,-.95):
        slab(-5.72,y,.565,5.13,.078,.162,white)
        for i in range(5):
            tube(-3.55-i*1.06,y,.61,.041,.54,metal)
            bean(-3.55-i*1.06,y,1.17,.064,.064,.073,milk)
    for i in range(3):slab(-4.18-i*1.51,-1.58,0,.28,1.17,.355,coast)
    for x,y in ((-2.45,.1),(2.51,.37),(-2.33,2),(1.99,2.28)):tree(x,y,.94)
    lighthouse(2.37,-2.5)
    lamp(-2.65,-2.46)
    car(-5.23,-1.58,gold)
    human(-.51,-2.51,green)
    human(-1.12,-2.54,red)
    # A slice on the roof of the pizzeria
    x,y=0,.86
    z=shop(x,y,3.86,2.85,2.58,'c56742','c33328','이재모피자')
    tube(x,y,z,.99,.23,'d0712d',n=32,bev=.075)
    tube(x,y,z+.19,.86,.11,'ffcf57',n=32)
    for i in range(7):
        tube(x+.59*cos(2*pi*i/7),y+.59*sin(2*pi*i/7),z+.287,.155,.042,red)
    tube(x,y,z+.291,.19,.04,red)
    flag(1.69,1.75,z,red)

def anchor(x,y,z):
    # Extruded white shank, curved flukes and a round open eye.
    angle=radians(37)
    def xyz(u,v,t):
        return (x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),z+t)
    tube(x,y,z,1.16,.136,stone)
    tube(x,y,z+.13,.83,.55,'ded5c4',1.16,n=8,bev=.041)
    tube(x,y,z+.62,1.22,.145,white,n=12)
    slab(x,y,z+.65,.48,.43,3.31,white,.039,angle)
    for i,ch in enumerate('韓國海洋大學校'):
        text(*xyz(0,-.229,3.56-i*.361),ch,.292,'263e58',angle=angle)
    for i in range(28):
        a,b=pi*i/14,pi*(i+1)/14
        rod(xyz(.323*cos(a),0,4.166+.323*sin(a)),xyz(.323*cos(b),0,4.166+.323*sin(b)),.126,white,16)
    for side in (-1,1):
        pts=[(0,.71),(.58,.77),(.931,1.006),(1.23,1.459),(1.374,1.96),(1.537,1.874),(1.28,2.52),(.97,1.89),(1.092,1.936),(.959,1.556),(.697,1.24),(.448,1.144),(0,1.094)]
        if side<0: pts.reverse()
        loft([[xyz(u*side,d,t) for u,t in pts] for d in (.148,-.148)],white,.034)

def campus():
    # Jodo: wooded summit at the seaward end, a curved hillside block,
    # campus lawns, two quays and the approach to Yeongdo.
    border=[(-8.44,-.86),(-7.1,-2.65),(-5.3,-4.02),(-1.16,-4.02),(-.84,-4.48),(4.31,-4.48),(5.7,-3.76),(6.94,-2.31),(6.94,4.13),(3,4.71),(-2.05,4.63),(-4.91,4.22),(-6.87,3.47),(-8.44,1.43)]
    for lo,hi,scale,c in [(-.13,.26,1.018,'697c79'),(.22,.42,1,'c4baa7'),(.406,.46,.985,'94b56b')]:
        loft([[(x*scale,y*scale,t) for x,y in border] for t in (lo,hi)],c,.054)
    for i in range(74):
        x=random.uniform(-6.6,6.89)
        y=4.63-.115*abs(x)
        if i<27:x,y=6.93,random.uniform(-.5,4.1)
        if i>58:x,y=-7.96,random.uniform(-1.52,2.04)
        s=random.uniform(.14,.415)
        slab(x,y,-.03,s*1.38,s*1.1,s*1.12,random.choice([stone,coast,metal]),.07,random.uniform(-.5,.5))
    # Rough dome and varied canopy, sharing the same surface profile.
    cx,cy=-5.24,.46
    forest=['37684f','548246','3b794d','478547','608e47','467145','39603e']
    bean(cx,cy,.29,3.186,3.355,3.79,'477749')
    for i in range(345):
        t=random.random()*2*pi
        u=random.random()**.45
        a,b=cos(t)*u,sin(t)*u
        z=.34+3.73*math.sqrt(1-u*u)
        r=random.uniform(.214,.47)
        bean(cx+3.111*a,cy+3.254*b,z,r,r,r*.97,random.choice(forest))
    slab(cx,cy,4.21,1.01,.78,.416,white)
    bean(cx+.22,cy,4.66,.31,.31,.31,white)
    tube(cx-.28,cy,4.6,.036,.91,white)
    for j in range(9):
        a=-1.12+j*.22
        x,y=cx+3.08*cos(a),cy+3.18*sin(a)
        slab(x,y,1.42,.62,.813,.989,milk,.04,a)
        for z in [1.67,1.98,2.21]:
            slab(x+.316*cos(a),y+.316*sin(a),z,.048,.67,.129,'6a9291',.01,a)
    slab(1.51,.24,.45,9.82,7.09,.105,'d6d4bf')
    # Roads, waterfront and bridge landing
    for x,y,w,d in [(1.18,-.31,11.59,.79),(1.2,-3.13,8,.618),(-.96,.31,.81,7.33),(4.1,.462,.674,7.7),(5.42,-1.58,3.02,1.25)]:
        slab(x,y,.55,w,d,.041,'919c9f')
    for x in [4.41,4.99,5.58,6.16,6.75]:slab(x,-1.58,.599,.284,.05,.014,white,0)
    slab(1.747,-4.02,.438,5.14,.822,.085,'e4dccc')
    slab(-3.18,-3.59,.431,4.31,.728,.074,stone)
    def block(x,y,w,d,n,c=white,trim='b8c7cb'):
        h=.44*n+.14
        slab(x,y,.58,w,d,h,c,.031)
        for i in range(n):
            z=.73+i*.435
            slab(x,y-d*.5,z,w-.115,.051,.235,'527b8c')
            slab(x+w*.5,y,z,.053,d-.136,.235,'4b7188')
        for j in range(1,int(w/.32)):
            slab(x-w/2+j*w/int(w/.32),y-d*.5-.033,.61,.073,.07,h-.072,c,.006)
        slab(x,y,h+.58,w+.105,d+.105,.103,white)
        slab(x,y,h+.682,w-.133,d-.146,.047,trim)
        slab(x+.18,y,h+.722,w*.285,d*.331,.141,white)
        return h+.724
    block(-4.51,-2.61,1.146,.77,4)
    block(-3.07,-2.513,1.02,.88,5,'ffddc2')
    block(-1.958,-2.142,.889,1.16,3)
    block(-1.25,2.292,1.15,2.38,3)
    block(1.16,3.241,3.02,1.563,4)
    block(3.466,3.113,1.05,1.682,4)
    block(5.416,2.897,1.908,1.971,4)
    block(5.562,.535,1.784,1.991,3)
    block(5.32,-2.89,1.247,.77,2)
    block(2.93,-2.819,1.16,1.173,2)
    block(-.78,-2.642,.969,.936,2)
    block(-1.224,.88,1.577,1.01,2)
    # Trees along the approach frame the white anchor in the central court.
    for k in range(7):
        tree(-.54+k*.48,1.4+.23*(k%2),.8+random.random()*.29,k%3==1,.58)
    for k in range(5):tree(2.62+.22*(k%2),.27+k*.365,.58,False,.58)
    for x in [-1.92,3.47]:
        for j in range(9):
            r=random.uniform(.173,.34)
            bean(x,-1.77+j*.538,.644,r,r,.371,random.choice(forest))
    for x,y in [(-5.68,-2.78),(-3.61,-2.89),(2.03,-2.98),(.1,-3.11),(3.89,-2.52),(6.39,1.32),(-.33,.08),(2.76,1.67),(-2.1,.03),(4.23,1.77)]:
        tree(x,y,.44,z=.54)
    tube(1.12,-1.09,.552,1.743,.071,'87ad59',n=48)
    tube(1.12,-1.09,.628,1.48,.073,'e1d6bd',n=48)
    anchor(1.12,-1.09,.702)
    for j in range(4):
        human(-.034+j*.343,-2.428, [green,navy,red,gold][j],.68)
    for x in [i*.53-.466 for i in range(9)]:tube(x,-4.29,.514,.057,.13,dark)

def civic():
    island('civic')
    x,y=-2.04,1.15
    brick='b55738'
    z=offices(x,y,6.35,3.9,4,brick,'eeb588',8)
    for i in range(5):
        slab(x+(i-2)*1.52,-.87,Z,.15,.18,4.38,'983f2c')
    for i in (-2,-1,0,1,2):
        slab(x+1.51*i,-.99,Z+3.26,1.14,.06,.72,glass[0])
        slab(x+1.51*i,-1.028,Z+3.92,1.17,.106,.128,milk)
    slab(x,-.95,Z,1.43,.25,1.4,glass[0])
    slab(x,-1.2,Z+1.33,2.24,.86,.145,'1b584e')
    sign(x,-1,Z+1.75,5.28,'부산참여연대','147467',white,.792)
    # Rooftop terrace with a notice board, solar panels and a green canopy
    slab(x-.66,1.12,z,4.55,3.05,.076,'8ab967')
    for i in (-1,1):
        for j in (-1,1):tube(x-.8+i*1.75,1.5+j*.76,z,.06,.94,dark)
    for i in range(6):
        slab(x-2.45+i*.649,1.5,z+.95,.614,1.97,.128,'317977')
    for dx in [-2.61,-1.05,.52]:
        tube(x+dx,.05,z,.22,.27,'b65d37')
        bean(x+dx,.05,z+.36,.34,.34,.38,'458741')
    flag(x+2.72,-.35,z,'168877')
    for i in range(3):
        slab(1.18,1.95,Z+.5+i,.45,1.5,.11,metal)
    # Fish restaurant and a hand-built gilt fish with fins
    x,y=4.17,.73
    z=shop(x,y,3.82,2.95,2.32,'ffe1ab','1e729b','횟집')
    slab(x,y,z,3.34,2.43,.2,'377ca8')
    for i in range(12):rod((x-1.57+i*.286,y-1.2,z+.18),(x-1.57+i*.286,y+1.21,z+.18),.093,navy)
    for i in (-1,1):tube(x+.58*i,y,z,.067,.82,metal)
    bean(x+.23,y,z+1.04,1.13,.3,.627,'ff9543')
    for i in (-1,1):
        o=bean(x-.98,y,z+1.04+i*.26,.51,.136,.244,red)
        o.rotation_euler.y=i*.68
    bean(x+.78,y-.232,z+1.18,.151,.09,.155,white)
    bean(x+.81,y-.32,z+1.18,.085,.035,.088,dark)
    bean(x+.06,y-.29,z+.99,.322,.08,.157,red)
    for i in (-1.5,1.5):
        bean(x+i,-1.32,Z+1.29,.18,.18,.31,red)
    tree(1.79,2.2,.98,True)

def ssafy():
    island('ssafy')
    x,y=-3.05,1.14
    blue='155db8'
    z=offices(x,y,4.73,3.69,5,'32597a',white,6)
    for i in range(8):
        slab(x-2.23+i*.64,-.8,Z,.085,.125,5.25,'bbcfd5')
    for i in range(5):slab(x+2.39,1.1+(i-2)*.84,Z,.13,.085,5.2,'c8dce0')
    slab(x,-.96,Z+3.35,4.91,.42,1.36,blue,.095)
    text(x,-1.19,Z+4.03,'SSAFY',1.28,white)
    slab(x,-.82,Z,1.83,.37,1.86,'273a53')
    slab(x,-.95,Z+1.64,3.58,1,.13,'4caff2')
    for i in (-.69,0,.69):slab(x+i,-1.02,Z,.065,.045,1.72,white)
    slab(x-.65,y+.18,z,2.54,2.32,.58,white)
    for i in range(4):
        slab(x-1.52+i*.565,y+.18,z+.59,.51,2.02,.067,'375575')
    # Baseball park with an outfield, scoreboard and grandstand
    x,y=3.04,1.16
    tube(x,y,Z,3.19,.34,'ded9c4',n=48)
    tube(x,y,Z+.33,3.05,.08,'248666',n=48)
    for i in range(12):
        a=2*pi*i/12
        for j in range(3):
            rad=2.49+j*.209
            xx=x+rad*cos(a)
            yy=y+rad*sin(a)
            slab(xx,yy,Z+.37+j*.154,.285,1.36+j*.115,.215,'ef6242' if i%3 else '9d3a28',.056,a)
        if i<7 or i>10:
            slab(x+3.04*cos(a),y+3.04*sin(a),Z+.35,.16,1.63,1.03,white,.054,a)
            slab(x+2.83*cos(a),y+2.83*sin(a),Z+1.35,.82,1.7,.095,navy,.042,a)
    tube(x,y,Z+.41,2.32,.063,'87b84c',n=48)
    slab(x,y-.38,Z+.48,2.32,2.32,.038,'d99258',rot=pi/4)
    slab(x,y-.38,Z+.519,1.61,1.61,.02,'87b84c',rot=pi/4)
    tube(x,y-.38,Z+.54,.25,.03,'d99258')
    for i in range(4):
        a=pi*i/2
        slab(x+1.38*cos(a),y-.38+1.38*sin(a),Z+.548,.226,.226,.037,white,rot=pi/4)
    for i in (-1,1):
        tube(x+i,3.17,Z,.066,2.24,metal)
        tube(x+2.55*i,1.9,Z,.078,2.74,metal)
        slab(x+2.55*i,1.9,Z+2.68,.88,.23,.58,metal)
        for j in range(3):
            for k in range(2):
                bean(x+2.55*i+.245*(j-1),1.78,Z+2.865+.212*k,.092,.046,.093,'fff3b8')
    sign(x,3.17,Z+1.57,3.2,'09 : 02',dark,gold,.76)
    text(x,3.04,Z+1.79,'B U S A N',.22,white)

def market(x,y,seven):
    # Distinct storefronts, stocked window shelves and rooftop snacks.
    w,d=2.76,2.86
    f=y-d/2
    paint='147958' if seven else '1168a6'
    accent='ef692b' if seven else '00b7c6'
    slab(x,y,Z,w,d,2.29,'f9edca' if seven else 'e2eee8',.07)
    for offset in (-.83,0,.83):
        slab(x+offset,f-.04,Z+.11,.74,.13,1.5,glass[0] if offset==0 else '63969b')
        if offset:
            for j in range(3):
                slab(x+offset,f-.12,Z+.23+j*.32,.67,.05,.05,white)
                for k,col in enumerate([orange,milk,green,red]):
                    slab(x+offset+(k-1.5)*.15,f-.12,Z+.28+j*.32,.105,.08,.18,col)
        else:
            slab(x+.21,f-.128,Z+.58,.044,.06,.39,gold)
            slab(x,f-.128,Z+1.14,.39,.055,.18,white)
    for i in (-1,0,1):
        slab(x+w/2,y+i*.8,Z+.23,.08,.7,1.21,glass[1])
    slab(x,y,Z+2.28,w+.1,d+.1,.15,paint)
    slab(x,y,Z+2.43,w-.16,d-.16,.06,white)
    slab(x,f-.16,Z+1.56,w+.08,.45,.77,white,.055)
    for j,c in enumerate([paint,accent,red if seven else paint]):
        slab(x,f-.403,Z+1.57+j*.327,w+.065,.045,.098,c,.012)
        slab(x+w/2+.024,y,Z+1.57+j*.327,.048,d,.098,c)
    slab(x,f-.426,Z+1.593,2.33,.059,.717,white,.035)
    z=Z+2.49
    if seven:
        text(x,f-.469,Z+1.952,'7-ELEVEN',.435,paint)
        rings=[[(x+u,y+v,z+h) for u,v in [(-b,-.42),(b,-.42),(b,.42),(-b,.42)]]
               for b,h in ((.85,0),(.84,.18),(.15,1.36))]
        loft(rings,'253f3a',.12)
        slab(x,y-.434,z+.31,.67,.054,.53,milk,.05)
        bean(x,y-.481,z+.58,.162,.041,.157,red)
    else:
        text(x-.317,f-.466,Z+1.965,'GS',.684,paint)
        text(x+.454,f-.466,Z+1.965,'25',.684,'008991')
        tube(x,y,z,.425,1.09,'fff9ee',.583,32,.055)
        tube(x,y,z+.34,.502,.496,accent,.563,32)
        tube(x,y,z+1.08,.643,.144,navy,n=32,bev=.04)
        rod((x+.11,y,z+1.19),(x+.33,y,z+1.74),.066,red)
        bean(x,y-.536,z+.58,.15,.05,.16,milk)

def fnda():
    island('fnda')
    previous=set(scene.objects)
    x,y=-1.91,1.25
    z=offices(x,y,6.57,3.83,3,'f6dfac','fff8ec',8)
    for i in range(11):slab(1.4,-.32+.312*i,Z,.25,.091,3.45,'efaa33')
    slab(x,-.99,Z+1.36,6.86,.86,.2,gold)
    slab(x,-.861,Z+1.63,6.8,.36,1.68,'ffb629')
    text(x,-1.064,Z+2.62,'FNDA',1.32,'372939')
    text(x,-1.066,Z+1.94,'FUTURE & DREAM',.324,'372939')
    for i in range(9):
        slab(x+(i-4)*.716,-.736,Z,.68,.15,1.32,'377080')
    for i in (-1,1):
        tube(x+i*1.9,-1.19,Z,.112,1.42,red)
    # Oversized market basket
    basket=[[(x+w*i,y+d*j,z+h) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for w,d,h in [(1.47,.85,0),(1.89,1.04,1.28)]]
    loft(basket,'f28c0e',.095)
    slab(x,y,z+1.24,3.9,2.18,.18,'ffb526',.09)
    for j in range(8):
        slab(x+(j-3.5)*.38,y-1,z+.49,.19,.08,.48,'af5311',.035)
    for j in (-1,1):
        rod((x-1.33,y+j,z+1.39),(x-.72,y+j*.08,z+2.39),.083,dark)
        rod((x+1.33,y+j,z+1.39),(x+.72,y+j*.08,z+2.39),.083,dark)
        rod((x-.72,y+j*.08,z+2.39),(x+.72,y+j*.08,z+2.39),.089,dark)
    for dx,c in [(-1.18,red),(-.49,green),(.34,gold),(1.1,'5a9a48')]:
        bean(x+dx,y-.13,z+1.57,.452,.415,.418,c)
    academy=set(scene.objects)-previous
    group=obj('Academy',None)
    for part in academy: part.parent=group
    group.scale.x=.84
    group.location.x=-1.015
    market(1.942,1.03,True)
    market(4.946,.809,False)

def pier():
    slab(0,0,0,4.57,3.93,.46,coast,.205)
    slab(0,0,.445,4.54,3.91,.16,stone,.072)
    for i in (-1,1):
        for j in (-1,1):
            tube(2*i,1.685*j,.52,.115,.44,wood)
            tube(2*i,1.685*j,.93,.128,.05,milk)
    tree(-1.79,.6,.68)
    lamp(1.68,-1.27)
    human(-.6,-1.37,navy,.89)

def exam():
    pier()
    slab(0,.38,Z,2.82,2.47,.88,'b15a38',.09)
    sign(0,-.875,Z,2.92,'HSK','31526c',white,.88)
    slab(0,.38,Z+.9,3.02,2.63,.13,'a68661',.055)
    slab(0,.38,Z+1.03,2.7,2.42,.083,white,.035)
    slab(0,1.584,Z+1.102,1.05,.4,.143,metal,.062)
    for row in range(4):
        for col in range(4):
            x,y=-.942+col*.432,.96-row*.459
            tube(x,y,Z+1.109,.142,.025,'335369',n=18)
            if col!=[1,3,0,2][row]:tube(x,y,Z+1.129,.093,.012,white,n=18)
    rod((.86,-.6,Z+1.265),(1.08,1.05,Z+1.265),.125,gold,8)
    rod((1.08,1.05,Z+1.265),(1.109,1.24,Z+1.265),.138,red)
    rod((.86,-.6,Z+1.265),(.825,-.821,Z+1.265),.079,wood)

def survey():
    pier()
    slab(0,.45,Z,3.12,2.14,.91,'157e80',.1)
    sign(0,-.62,Z,3.05,'여론조사','186666',white,.61)
    slab(0,.45,Z+.94,3.29,2.3,.18,milk,.065)
    for i,(h,c) in enumerate([(.78,orange),(1.42,'14979d'),(1.02,'5486af'),(1.93,gold)]):
        slab(-1.08+i*.712,.45,Z+1.114,.541,.81,h,c,.065)
    human(.42,-1.24,red,.84)

def ship():
    # A little training ship: flared bow, deck rails, promenade, bridge wings,
    # enclosed orange safety boats, communications mast and blue stack.
    hull=[(-7.92,-1.08),(-7.65,-1.59),(-6.74,-1.82),(4.7,-1.82),(6.15,-1.53),(7.66,-.84),(8.7,0),(7.66,.84),(6.15,1.53),(4.7,1.82),(-6.74,1.82),(-7.65,1.59),(-7.92,1.08)]
    def ring(z,s):
        return [(x*s,y*s,z+max(0,x-4.1)*.081*z) for x,y in hull]
    for lo,hi,a,b,c in [(0,.27,.929,.949,'b84132'),(.27,.47,.949,.966,navy),(.47,1.71,.966,1,white),(1.71,1.8,1,1,navy),(1.8,1.83,.989,.989,'498e82')]:
        loft([ring(lo,a),ring(hi,b)],c,.028)
    for i in range(len(hull)):
        a,b=Vector(ring(1.83,.993)[i-1]),Vector(ring(1.83,.993)[i])
        for h in (.16,.36):
            shift=Vector((0,0,h))
            rod(a+shift,b+shift,.022,white)
        steps=max(1,round((b-a).length/.68))
        for j in range(steps):
            p=a.lerp(b,j/steps)
            rod(p,p+Vector((0,0,.37)),.023,white)
    for i in range(11):
        x=-6.53+.523*i
        rod((x,-1.816,1.15),(x,-1.721,1.15),.116,glass[0],16)
    text(1.52,-1.825,1.185,'한국해양대학교',.76,navy)
    text(6.067,-1.61,1.47,'한바다',.398,navy,angle=.41)
    for j in (-1,1):
        for i in (4.03,4.56):
            rod((i,j*1.832,1.38),(i,j*1.717,1.38),.12,dark)
    # Housing and open-air promenade
    for k,(x,w,d) in enumerate([(-.41,10.96,3.11),(.03,9.09,2.9),(2.69,3.59,2.75)]):
        z=1.83+k*.79
        slab(x,0,z,w,d,.77,milk,.096)
        slab(x,0,z+.68,w+.36,d+.35,.121,white,.044)
        slab(x,0,z+.799,w+.15,d+.1,.026,'5b9c8a')
        n=round(w/.56)
        for i in range(n):
            u=x+w*((i+.5)/n-.5)
            slab(u,0,z+.21,.348,d+.04,.32,glass[i%3],.051)
        for i in range(4):slab(x+w/2,i*.57-.855,z+.21,.045,.373,.31,glass[0])
    for j in (-1,1):
        for i in range(12):
            x=-5.97+i*.588
            tube(x,j*1.66,1.848,.034,.684,white,n=8)
            tube(x+.39,j*1.57,2.58,.022,.398,white,n=8)
        rod((-5.59,j*1.57,2.963),(.96,j*1.57,2.963),.027,white)
        for dx in [-4.06,-2.25,-.44]:
            bean(dx,j*1.69,3.138,.86,.41,.346,'f55318')
            slab(dx,j*1.69,3.29,1.13,.568,.227,'ef591b',.096)
            for a in (-.72,.72):
                rod((dx+a,j*1.28,3.33),(dx+a,j*1.65,3.65),.066,white)
                tube(dx+a,j*1.65,3.25,.045,.4,white)
    # Forward bridge, mast, radomes
    slab(2.96,0,4.193,2.64,3.57,.14,white)
    slab(2.98,0,4.32,2.23,3.06,.65,white,.124)
    for i in range(5):
        slab(2.135+i*.421,0,4.489,.358,3.11,.342,glass[0],.033)
        slab(4.076,(i-2)*.56,4.489,.113,.487,.342,glass[0],.033)
    slab(3.01,0,4.908,2.49,3.39,.163,white,.066)
    for dx in (-.41,.41):
        tube(2.94+dx,.88,5.04,.13,.32,milk)
        bean(2.94+dx,.88,5.43,.23,.23,.255,white)
    for j in (-1,1):
        rod((1.81,.01,5.04),(1.81,.54*j,5.04),.045,white)
        rod((1.81,.54*j,5.04),(1.81,0,6.74),.066,white)
    tube(1.81,0,5,.067,2.35,white)
    for i in (5.87,6.45):
        slab(1.81,0,i,1.19,.168,.069,white)
        slab(1.81,0,i+.141,.166,1.48,.08,milk)
    slab(1.39,0,6.799,.801,.041,.5,'236499')
    tube(1.81,0,7.332,.072,.12,red)
    for i in (-.92,.92):
        tube(.56,i,3.435,.224,.34,milk)
        bean(.56,i,3.821,.372,.372,.399,white)
    slab(-1.83,0,3.396,1.792,1.59,1.976,navy,.169)
    for i in range(3):slab(-1.83,0,4.32+i*.267,1.819,1.62,.097,white,.041)
    slab(-1.83,0,5.18,1.88,1.65,.174,dark)
    for y in (-.322,.322):
        tube(-2.04,y,5.315,.21,.286,dark)
    tube(-5.26,0,2.656,.094,2.19,white)
    rod((-5.26,0,4.81),(-6.71,0,3.56),.078,orange)
    rod((-5.26,0,3.69),(-6.71,0,3.56),.075,white)
    tube(6.65,0,2.16,.074,1.82,white)
    for j in (-1,1):
        tube(5.85,j*.69,2.03,.217,.265,metal)
        tube(5.85,j*.69,2.28,.264,.106,navy)

def render(name):
    global scene,materials
    scene=bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
    random.seed(227+len(name))
    materials={}
    ship_view=name=='ship'
    cam_data=bpy.data.cameras.new('Lens')
    cam=obj('Camera',cam_data)
    scene.camera=cam
    cam_data.type='ORTHO'
    cam_data.ortho_scale=20
    az,el=radians(29 if not ship_view else 21),radians(36)
    cam.location=(sin(az)*cos(el)*80,-cos(az)*cos(el)*80,sin(el)*80+1.85)
    cam.rotation_euler=(pi/2-el,0,az)
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.85,.92,1,1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=.85
    sun=bpy.data.lights.new('Busan sunshine','SUN')
    sun.energy=3.1
    sun.color=(1,.86,.66)
    sun.angle=.16
    light=obj('Key',sun)
    light.rotation_euler=Vector((.52,.38,-.83)).to_track_quat('-Z','Y').to_euler()
    scene.render.engine='CYCLES'
    scene.cycles.samples=4 if PROOF else 16
    scene.cycles.max_bounces=4
    scene.cycles.use_denoising=True
    if '--cpu' not in sys.argv:
        prefs=bpy.context.preferences.addons['cycles'].preferences
        if any(d.type=='OPTIX' for d in prefs.get_devices_for_type('OPTIX')):
            prefs.compute_device_type='OPTIX'
            for device in prefs.devices: device.use=device.type=='OPTIX'
            scene.cycles.device='GPU'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.film_transparent=True
    scene.render.resolution_x=800 if PROOF else 2048
    scene.render.resolution_y=scene.render.resolution_x*4//5
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=94
    scene.render.filepath=str(out / (name+'.webp'))
    globals()[name]()
    if ship_view and '--headings' in sys.argv:
        # Keep the light fixed relative to the viewer and turn the ship in 3D.
        from mathutils import Matrix
        frames = ROOT / 'tmp/harbor'
        frames.mkdir(exist_ok=True, parents=True)
        scene.render.resolution_x, scene.render.resolution_y = 480, 384
        scene.cycles.samples = 6
        scene.render.image_settings.file_format = 'PNG'
        key = light.rotation_euler.to_matrix()
        for i in range(36):
            bearing = radians(10*i)
            cam.location = (sin(bearing)*cos(el)*80, -cos(bearing)*cos(el)*80, sin(el)*80+1.85)
            cam.rotation_euler.z = bearing
            light.rotation_euler = (Matrix.Rotation(bearing-az, 3, 'Z') @ key).to_euler()
            scene.render.filepath = str(frames / f'heading-{i:02d}.png')
            bpy.ops.render.render(write_still=True)
        import subprocess
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(frames / 'heading-%02d.png'),
                        '-vf', 'tile=6x6:color=black@0', '-frames:v', '1', '-quality', '92',
                        str(out / 'hanbada.webp')], check=True)
        return
    bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    for asset in ('campus','civic','ssafy','fnda','ship','pizza','exam','survey'):
        if asset in sys.argv: render(asset)
