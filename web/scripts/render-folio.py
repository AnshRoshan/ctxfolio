"""Build the original Ctxfolio linked-page sculpture with Blender 4.3+.
Run in a new scene: blender -b -t 2 -P render-folio.py -- folio.png
All labels and code are fictional. No external graphics, textures, or models.
"""
import bpy, math, os, sys
from mathutils import Vector
from math import sin, cos, pi

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for material in bpy.data.materials:
    bpy.data.materials.remove(material)

def mat(name, color, metal=0.0, rough=.36, emit=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; m.diffuse_color=(*color,1)
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=(*color,1)
    p.inputs["Metallic"].default_value=metal
    p.inputs["Roughness"].default_value=rough
    p.inputs["Coat Weight"].default_value=.25 if metal else .10
    p.inputs["Coat Roughness"].default_value=.28
    if emit:
        p.inputs["Emission Color"].default_value=(*color,1)
        p.inputs["Emission Strength"].default_value=emit
    return m

carbon=mat("Gloss enamel / black",(.019,.023,.032),.48,.31)
paper=mat("Graphite folio",(.039,.049,.074),.26,.34)
edge=mat("Graphite machined edges",(.14,.18,.24),.7,.29)
indigo=mat("Indigo cover",(.075,.035,.24),.48,.3)
azure=mat("Azure cover",(.025,.12,.24),.45,.3)
jade=mat("Jade cover",(.019,.115,.095),.45,.3)
white=mat("Ink / snow",(.83,.88,.95),.04,.44,.4)
dim=mat("Ink / muted",(.27,.37,.49),.0,.42,.55)
cyan=mat("Source / cyan",(.025,.56,.95),.2,.35,1.4)
violet=mat("Context / lavender",(.48,.28,.98),.2,.35,1.1)
mint=mat("Handoff / mint",(.025,.78,.47),.2,.35,1.2)
amber=mat("Review / gold",(1,.43,.06),.2,.35,1.2)

def solid(name, x,y,z,w,h,d,r,m,rot=0):
    """Rounded extrusion, with real dimensional perimeter bevel."""
    outline=[]
    for cx,cy,start in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
        for i in range(13):
            a=math.radians(start+i*90/12)
            outline.append((cx+r*cos(a),cy+r*sin(a)))
    n=len(outline); verts=[(px,py,pz) for pz in (-d/2,d/2) for px,py in outline]
    faces=[tuple(reversed(range(n))),tuple(n+i for i in range(n))]
    for i in range(n):
        k=(i+1)%n; faces.append((i,k,n+k,n+i))
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],faces); mesh.update()
    o=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(o)
    o.location=(x,y,z); o.rotation_euler[2]=rot; mesh.materials.append(m)
    bev=o.modifiers.new("Soft machined edge","BEVEL");bev.width=min(d*.24,.045);bev.segments=3
    o.modifiers.new("Weighted surface normals","WEIGHTED_NORMAL")
    return o

font_path=os.environ.get("CTXFOLIO_FONT_PATH","/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf")
font=bpy.data.fonts.load(font_path) if os.path.isfile(font_path) else bpy.data.fonts.get("Bfont Regular")
def local(cx,cy,x,y,rot):
    return cx+x*cos(rot)-y*sin(rot),cy+x*sin(rot)+y*cos(rot)
def text(name, content, cx,cy,x,y,z,size,m,rot=0):
    objx,objy=local(cx,cy,x,y,rot)
    cr=bpy.data.curves.new(name,"FONT");cr.body=content;cr.font=font;cr.size=size;cr.extrude=.0005
    o=bpy.data.objects.new(name,cr);bpy.context.collection.objects.link(o)
    o.location=(objx,objy,z);o.rotation_euler[2]=rot;cr.materials.append(m)
    return o
def pill(name,cx,cy,x,y,z,w,h,m,rot=0):
    px,py=local(cx,cy,x,y,rot)
    return solid(name,px,py,z,w,h,.024,min(h/2,w/2)*.8,m,rot)
def line(name, pts,m,bevel=.029):
    cr=bpy.data.curves.new(name,"CURVE");cr.dimensions="3D";cr.resolution_u=32;cr.bevel_depth=bevel;cr.bevel_resolution=4
    spl=cr.splines.new("BEZIER");spl.bezier_points.add(len(pts)-1)
    for bp,xyz in zip(spl.bezier_points,pts):bp.co=xyz;bp.handle_left_type="AUTO";bp.handle_right_type="AUTO"
    o=bpy.data.objects.new(name,cr);bpy.context.collection.objects.link(o);cr.materials.append(m);return o

# The source card is uncompiled, showing only an illustrative snippet.
sx,sy,sr=-2.42,.46,-.13
solid("Source edge",sx,sy,.04,1.82,2.37,.16,.14,azure,sr)
solid("Source face",sx,sy,.145,1.75,2.30,.07,.12,carbon,sr)
text("Source eyebrow","SOURCE",sx,sy,-.68,.87,.19,.13,cyan,sr)
text("Source path","auth.ts",sx,sy,-.68,.55,.19,.17,white,sr)
pill("Source rule",sx,sy,0,.32,.19,1.37,.026,cyan,sr)
for i,word in enumerate(["getSession()", "cookie.read()", "checkExpiry()", "return user"]):
    text("Fictional code",word,sx,sy,-.67,.07-i*.26,.19,.12,white if i<2 else dim,sr)
text("Source hint","read changes",sx,sy,-.67,-.91,.19,.10,cyan,sr)

# Real dimensional linked folio: each offset plate is a persistent Markdown page.
mx,my,mr=-.07,.04,.055
solid("Lower reference page",mx-.13,my+.29,-.22,2.83,3.36,.16,.18,azure,mr)
solid("Linked reference edge",mx-.13,my+.29,-.11,2.75,3.26,.06,.16,carbon,mr)
pill("Azure tab",mx-.13,my+.29,-.8,1.64,-.07,.71,.20,cyan,mr)
solid("Middle testing page",mx+.05,my+.14,-.04,2.79,3.30,.17,.18,jade,mr)
solid("Linked testing edge",mx+.05,my+.14,.065,2.70,3.19,.06,.16,carbon,mr)
pill("Mint tab",mx+.05,my+.14,.79,1.65,.10,.68,.20,mint,mr)
solid("Folio rear cover",mx+.14,my-.03,.14,2.90,3.34,.19,.18,indigo,mr)
solid("Compiled page face",mx+.14,my-.03,.27,2.79,3.22,.08,.15,paper,mr)
fcx,fcy=mx+.14,my-.03
pill("Binding",fcx,fcy,-1.24,0,.33,.07,2.92,violet,mr)
text("Folio eyebrow","COMPILED WIKI",fcx,fcy,-1.04,1.30,.33,.13,violet,mr)
text("Page filename","auth.md",fcx,fcy,-1.04,.91,.33,.23,white,mr)
pill("Header rule",fcx,fcy,0,.67,.34,2.08,.025,violet,mr)
text("Contract heading","01  CONTRACT",fcx,fcy,-1.04,.41,.33,.116,cyan,mr)
text("Contract detail","Session cookies",fcx,fcy,-1.04,.17,.33,.137,white,mr)
text("Invariant heading","02  INVARIANT",fcx,fcy,-1.04,-.16,.33,.116,amber,mr)
text("Invariant detail","Never log tokens",fcx,fcy,-1.04,-.39,.33,.137,white,mr)
text("Linked heading","03  RELATED",fcx,fcy,-1.04,-.70,.33,.116,mint,mr)
text("Linked architecture","architecture.md",fcx,fcy,-1.04,-.93,.33,.129,white,mr)
text("Linked testing","testing.md",fcx,fcy,-1.04,-1.19,.33,.129,white,mr)
pill("Reference path underline",fcx,fcy,.05,-1.31,.34,1.93,.024,mint,mr)

# The next session carries the compiled reading path rather than making new evidence.
nx,ny,nr=2.45,-.25,.12
solid("Next session body",nx,ny,-.01,1.82,2.31,.19,.16,jade,nr)
solid("Next session polished face",nx,ny,.12,1.73,2.22,.08,.13,carbon,nr)
text("Next eyebrow","NEXT SESSION",nx,ny,-.66,.82,.18,.13,mint,nr)
pill("Next rule",nx,ny,0,.54,.19,1.35,.025,mint,nr)
for i,(n,label) in enumerate([("01","READ"),("02","VERIFY"),("03","CONTINUE")]):
    yy=.22-i*.39
    text("Step marker",n,nx,ny,-.65,yy,.18,.13,mint,nr)
    text("Step",label,nx,ny,-.24,yy,.18,.13,white,nr)
text("Next hint","context/",nx,ny,-.65,-.87,.18,.11,dim,nr)

# Curved visible paths physically link the source, folio and handoff.
line("Source to wiki",[(-1.61,.82,.29),(-1.35,.78,.36),(-1.18,.54,.38)],cyan,.032)
line("Wiki to session",[(1.44,-.68,.31),(1.63,-.59,.32),(1.74,-.25,.22)],mint,.032)
# Small landing dots make connectivity legible independently of color.
for name,xyz,material in [("Source node",(-1.61,.82,.29),cyan),("Compile node",(-1.18,.54,.38),violet),("Publish node",(1.44,-.68,.31),violet),("Handoff node",(1.74,-.25,.22),mint)]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=.067,location=xyz);o=bpy.context.object;o.name=name;o.data.materials.append(material)
    for face in o.data.polygons: face.use_smooth=True

# Large area softboxes and subdued surfaces create polished gloss rather than grain.
def light(name,xyz,energy,color,size,target):
    bpy.ops.object.light_add(type="AREA",location=xyz);o=bpy.context.object;o.name=name
    o.data.energy=energy;o.data.color=color;o.data.shape="DISK";o.data.size=size
    o.rotation_euler=(Vector(target)-o.location).to_track_quat("-Z","Y").to_euler()
light("Neutral studio",(-3,-4,8),1550,(.95,.98,1),6,(0,0,0))
light("Violet edge",(3,5,7),1050,(.53,.49,1),5,(0,0,0))
light("Cyan edge",(-5,2,4),500,(.3,.71,1),4,(0,0,0))
light("Warm reflection",(4,-2,4),650,(1,.74,.56),5,(0,0,0))

bpy.ops.object.camera_add(location=(.8,-5.8,11.8));camera=bpy.context.object
camera.rotation_euler=(Vector((0,.13,.08))-camera.location).to_track_quat("-Z","Y").to_euler()
camera.data.type="ORTHO";camera.data.ortho_scale=7.6
scene=bpy.context.scene;scene.camera=camera;scene.render.engine="CYCLES"
scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=1
scene.cycles.sample_clamp_indirect=1.0
scene.world.color=(.10,.10,.10)
scene.render.film_transparent=True;scene.render.resolution_x=900;scene.render.resolution_y=640;scene.render.resolution_percentage=100
scene.view_settings.view_transform="AgX";scene.view_settings.look="AgX - Medium High Contrast"
scene.render.image_settings.file_format="PNG";scene.render.image_settings.color_mode="RGBA"
scene.render.filepath=sys.argv[sys.argv.index("--")+1] if "--" in sys.argv else "/tmp/folio.png"
bpy.ops.render.render(write_still=True)
