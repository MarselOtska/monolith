import bpy as b, math, random, mathutils
from math import *
random.seed(4)
r=random.uniform
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
def mat(name,c,rough=.65):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
 if name in ['stone','oak','linen','water','sand']:
  noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=7 if name=='water' else 35
  bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.28;bump.inputs['Distance'].default_value=.055
  L=m.node_tree.links.new;L(noise.outputs['Fac'],bump.inputs['Height']);L(bump.outputs[0],p.inputs['Normal'])
 return m
stone=mat('stone',(.69,.61,.49));white=mat('plaster',(.86,.81,.72));oak=mat('oak',(.29,.145,.065));black=mat('metal',(.027,.022,.017));linen=mat('linen',(.74,.67,.55));water=mat('water',(.095,.38,.4),.15);sand=mat('sand',(.46,.395,.3));olive=mat('olive',(.12,.15,.052));sage=mat('sage',(.25,.28,.13));clay=mat('clay',(.38,.17,.08))
b.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
leaf=b.context.object.data.copy();b.data.objects.remove(b.context.object,do_unlink=True)
def box(x,y,z,w,d,h,m=stone,a=0,kind='box'):
 if kind=='ball':
  o=b.data.objects.new('leaf',leaf.copy());S.collection.objects.link(o);o.location=x,y,z;o.scale=w/2,d/2,h/2;o.rotation_euler.z=a;o.data.materials.append(m);return o
 elif kind=='disc':b.ops.mesh.primitive_cylinder_add(vertices=40 if w>.5 else 14)
 else:b.ops.mesh.primitive_cube_add()
 o=b.context.object;o.location=x,y,z;o.scale=w/2,d/2,h/2;o.rotation_euler.z=a;o.data.materials.append(m);o.name=m.name
 if kind=='box' and min(w,d,h)>.08:
  b.ops.object.transform_apply(location=False,rotation=False,scale=True);v=o.modifiers.new('edge','BEVEL');v.width=.055 if m==linen else .014;v.segments=2 if m==linen else 1
 return o
def disc(x,y,z,w,h,m):return box(x,y,z,w,w,h,m,0,'disc')
box(0,0,-.47,16,12,.85);box(0,0,-.89,15.7,11.7,.12,black)
for i in range(16):
 for j in range(12):box(i-7.5,j-5.5,-.025,.995,.995,.05)
box(-1,-4.25,.025,9.6,2.95,.055,water)
for i in range(4):box(-5.4+i*.52,-4.25,.065,.37,2.95,.08,white)
for x in [4.6,5.8]:
 box(x,-4,.18,.91,2.15,.22,oak);box(x,-4,.34,.86,2.1,.14,linen);box(x,-3.35,.46,.82,.59,.12,white)
for x,y,w,d in [(0,5.53,15,.34),(-7.32,2,.36,7),(7.32,2,.36,7),(-2.45,3,.29,5),(2.45,3,.29,5),(-6.5,-1.47,1.9,.35),(6.5,-1.47,1.9,.35),(-2.45,-1,.3,1.3),(2.45,-1,.3,1.3)]:
 box(x,y,1.49,w,d,3,white)
for x in [-5.55,-4,-2.62,-2.3,0,2.3,2.62,4,5.55]:
 box(x,-1.47,1.43,.055,.075,2.86,black)
for z in [.04,2.85]:box(0,-1.47,z,11.4,.085,.085,black)
for x in [-5.48,2.75]:
 for i in range(7):box(x+i*.078,-1.35,1.39,.09,.13,2.76,linen,r(-.5,.5))
for x in [-4.86,0,4.86]:
 box(x,2,3.04,5,7.35,.22,white).name='Roof'
box(-4.9,5.21,1.4,4.45,.17,2.8,oak)
for i in range(38):box(-7+i*.114,5.1,1.38,.043,.09,2.76,oak)
box(-4.9,2.4,.03,3.9,4,.055,sand);box(-4.9,3.45,.25,2.62,3,.42,oak);box(-4.9,3.45,.62,2.57,2.96,.4,linen);box(-4.9,2.77,.86,2.61,1.72,.14,white)
for x in [-5.54,-4.26]:box(x,4.49,.94,1.17,.76,.26,white)
for x in [-6.6,-3.2]:disc(x,4.5,.32,.61,.64,oak);disc(x,4.5,.85,.39,.39,white)
box(0,1.75,.035,3.94,4,.06,sand)
for i in range(3):
 x=(i-1)*1.12;box(x,3,.31,1.11,1.08,.56,linen);box(x,3.42,.73,1.11,.3,.62,linen);box(x,3.14,.77,.71,.24,.49,white if i else clay,r(-.3,.3))
box(-1.12,1.95,.32,1.1,1.08,.55,linen);disc(.31,1.48,.24,1.5,.44,oak);disc(.4,1.5,.51,.39,.1,black)
box(0,5.18,1.46,4.55,.29,2.92,stone);box(0,4.96,.7,2.74,.19,.56,black);box(0,4.83,.34,4.5,.6,.18,stone)
for i in range(8):box(2.94+i*.55,4.98,1.4,.54,.71,2.8,oak)
box(4.85,3.28,.53,3.58,1.1,1.06,white);box(4.85,3.28,1.07,1.22,.57,.03,black)
box(4.85,.88,.78,2.95,1.11,.13,oak)
for x in [3.8,4.85,5.9]:
 for y in [.07,1.69]:
  disc(x,y,.27,.54,.53,oak);box(x,y+(.23 if y>1 else -.23),.69,.55,.09,.48,oak)
for x in [3.8,5.9]:box(x,.88,.38,.16,.82,.76,oak)
tips=[]
for x,y,size in [(-6.87,-3.73,1),(7.05,-2.75,.84),(-6.41,.2,.39)]:
 disc(x,y,.32,1.45*size,.68,stone);disc(x,y,.68,1.32*size,.04,sand)
 disc(x,y,1.6*size,.18*size,3*size,oak)
 for i in range(12):
  a=i*2.4;X=cos(a)*r(.3,1);Y=sin(a)*r(.3,1);Z=r(2.3,3.95)
  branch=disc(x+X*size/2,y+Y*size/2,(Z+1.5)*size/2,.085*size,math.hypot(X,Y,Z-1.5)*size,oak);branch.rotation_euler=mathutils.Vector((X,Y,Z-1.5)).to_track_quat('Z','Y').to_euler()
  tips.append([round(v,2) for v in (x+X*size,Z*size,-(y+Y*size),size)])
  for j in range(75):
   u,v,t=[random.gauss(0,.27) for _ in range(3)]
   o=box(x+(X+u)*size,y+(Y+v)*size,(Z+t)*size,.31*size,.13*size,.13*size,random.choice([olive,sage]),r(0,6),'ball');o.rotation_euler.y=r(-1,1)
for m in list(b.data.materials):
 obs=[o for o in S.objects if o.type=='MESH' and o.active_material==m and not o.name.startswith('Roof')]
 if not obs:continue
 b.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 b.context.view_layer.objects.active=obs[0];b.ops.object.join()
# metre-scaled box UVs for tiling textures, plus one shared atlas for baked ambient occlusion
for o in [o for o in S.objects if o.type=='MESH']:
 me=o.data
 if len(me.materials) and me.materials[0].name in ('olive','sage'):continue
 b.ops.object.select_all(action='DESELECT');o.select_set(True);b.context.view_layer.objects.active=o
 b.ops.object.convert(target='MESH');b.ops.object.transform_apply(location=True,rotation=True,scale=True)
 me=o.data
 uv=me.uv_layers[0] if me.uv_layers else me.uv_layers.new()
 uv.name='UVMap'
 for f in me.polygons:
  n=f.normal;k=max(range(3),key=lambda i:abs(n[i]))
  for li in f.loop_indices:
   v=me.vertices[me.loops[li].vertex_index].co
   uv.data[li].uv=((v.y,v.z),(v.x,v.z),(v.x,v.y))[k]
solid=[o for o in S.objects if o.type=='MESH' and not o.name.startswith('Roof') and o.data.materials[0].name not in ('olive','sage')]
b.ops.object.select_all(action='DESELECT')
for o in solid:
 o.select_set(True);l=o.data.uv_layers.new(name='bake');o.data.uv_layers.active=l
b.context.view_layer.objects.active=solid[0]
b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT')
b.ops.uv.smart_project(angle_limit=1.15,island_margin=.002)
b.ops.object.mode_set(mode='OBJECT')
img=b.data.images.new('ao',2048,2048)
for m in b.data.materials:
 n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
S.render.engine='CYCLES';S.cycles.samples=48
S.world=b.data.worlds.new('bake');S.world.light_settings.distance=1.3
for o in S.objects:o.hide_render=o.name.startswith('Roof')
b.ops.object.bake(type='AO',margin=4)
img.filepath_raw=__import__('os').path.abspath('public/ao.png');img.file_format='PNG';img.save()
for o in solid:o.data.uv_layers.active=o.data.uv_layers['UVMap']
for o in S.objects:o.hide_render=False
# leaves cast occlusion in the bake, but the page instances them from these branch tips
b.ops.object.select_all(action='DESELECT')
for o in list(S.objects):
 if o.type=='MESH' and o.data.materials[0].name in ('olive','sage'):b.data.objects.remove(o,do_unlink=True)
open('app/tips.json','w').write(__import__('json').dumps(tips))
b.ops.export_scene.gltf(filepath=b.path.abspath('//public/villa.glb') if b.data.filepath else __import__('os').path.abspath('public/villa.glb'),export_materials='EXPORT',export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=10,export_draco_normal_quantization=8,export_draco_texcoord_quantization=11,export_draco_position_quantization=13)
