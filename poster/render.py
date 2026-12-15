# Blender adaptation of the game's marching plush for large-format printing.
import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=14
sc.cycles.use_denoising=False
sc.cycles.max_bounces=3
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=1
sc.render.film_transparent=True
sc.render.resolution_percentage=100
n=int(sys.argv[-1])
sc.render.resolution_x=sc.render.resolution_y=n
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=os.path.abspath('poster/pip-'+str(n)+'.png')
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.world=bpy.data.worlds.new('Studio')
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.94,.76,.62,1)
sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.4
def mat(name,c,rough=.72,fur=0,emit=False):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 t=m.node_tree; nodes=t.nodes; bs=nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=(*c,1)
 bs.inputs['Roughness'].default_value=rough
 if emit:
  bs.inputs['Emission Color'].default_value=(*c,1)
  bs.inputs['Emission Strength'].default_value=1
 if fur:
  bs.inputs['Sheen Weight'].default_value=.26
  bs.inputs['Sheen Roughness'].default_value=.46
  tex=nodes.new('ShaderNodeTexCoord');noise=nodes.new('ShaderNodeTexNoise')
  noise.inputs['Scale'].default_value=238
  noise.inputs['Detail'].default_value=2.8
  noise.inputs['Roughness'].default_value=.68
  t.links.new(tex.outputs['Object'],noise.inputs['Vector'])
  bump=nodes.new('ShaderNodeBump')
  bump.inputs['Strength'].default_value=.36*fur
  bump.inputs['Distance'].default_value=.0021
  t.links.new(noise.outputs['Fac'],bump.inputs['Height'])
  t.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
  ramp=nodes.new('ShaderNodeValToRGB')
  ramp.color_ramp.elements[0].position=.14;ramp.color_ramp.elements[1].position=.81
  ramp.color_ramp.elements[0].color=(*[x*.72 for x in c],1)
  ramp.color_ramp.elements[1].color=(*[x*1.14 for x in c],1)
  t.links.new(noise.outputs['Fac'],ramp.inputs['Fac']);t.links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
 return m
yellow=mat('Pip | solgul plysch',(.985,.435,.002),.82,1)
cream=mat('Ansikte',(1,.792,.585),.82,.64)
pink=mat('Kinder',(.99,.165,.135),.77,.5)
eyes=mat('Knappar',(.011,.005,.012),.21)
mouth=mat('Broderi',(.018,.007,.015),.85)
white=mat('Reflex',(1,1,1),.22,0,True)
def null(p):
 obj=bpy.data.objects.new('Pip',None)
 sc.collection.objects.link(obj)
 obj.location=p
 return obj
def egg(name,loc,dimensions,m,rot=(0,0,0),parent=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=80,ring_count=48)
 ob=bpy.context.object;ob.name=name
 ob.scale=dimensions
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 ob.parent=parent;ob.location=loc;ob.rotation_euler=rot
 ob.data.materials.append(m)
 for f in ob.data.polygons:f.use_smooth=True
 return ob
egg('Kropp',(0,0,.62),(.59,.47,.56),yellow)
egg('Vinkande tass',(-.688,-.12,.978),(.148,.165,.314),yellow,(.14,-.83,0))
egg('Höger tass',(.608,-.046,.706),(.145,.165,.274),yellow,(.16,-.51,0))
egg('Fot',(-.284,-.055,.128),(.214,.246,.14),yellow,(-.08,.03,-.28))
egg('Fot',(.283,-.123,.178),(.221,.258,.151),yellow,(-.32,.08,.28))
head=null((0,-.015,1.08));head.rotation_euler=(.016,-.094,.04)
egg('Huvud',(0,0,0),(.623,.5,.558),yellow,parent=head)
egg('Ansikte',(0,-.253,.022),(.51,.302,.332),cream,parent=head)
egg('Tofs',(.045,0,.558),(.13,.119,.197),yellow,(0,-.62,0),head)
egg('Tofs',(-.111,0,.528),(.095,.1,.15),yellow,(0,-1.28,0),head)
for s in [-1,1]:
 egg('Öga',(.238*s,-.524,.055),(.079,.042,.095),eyes,(-.05,0,s*.27),head)
 egg('Glans',(.238*s-.019,-.566-.005*s,.089),(.02,.012,.02),white,parent=head)
 egg('Glans',(.238*s+.027,-.561+.007*s,.027),(.008,.006,.008),white,parent=head)
 egg('Kind',(.35*s,-.478,-.054),(.071,.018,.065),pink,(.24,0,s*.52),head)
path=bpy.data.curves.new('Leende','CURVE');path.dimensions='3D';path.resolution_u=32;path.bevel_depth=.013;path.bevel_resolution=5
sp=path.splines.new('BEZIER');sp.bezier_points.add(2)
for i,xyz in enumerate([(-.082,-.553,-.024),(0,-.553,-.063),(.082,-.553,-.024)]):
 bp=sp.bezier_points[i];bp.co=xyz;bp.handle_left_type=bp.handle_right_type='AUTO'
 if i!=1:egg('Leende',xyz,(.013,.013,.013),mouth,parent=head)
ob=bpy.data.objects.new('Leende',path);sc.collection.objects.link(ob);ob.parent=head;ob.data.materials.append(mouth)
def aim(o,p):
 o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,power,s,col in [((-3.4,-3.9,5.1),445,3.8,(1,.965,.932)),((3.2,-2.9,1.7),151,3.8,(.93,.96,1)),((1.1,2.1,3.1),460,2.5,(1,.88,.67))]:
 bpy.ops.object.light_add(type='AREA',location=xyz)
 light=bpy.context.object;light.data.energy=power;light.data.size=s;light.data.color=col
 light.data.shape='DISK';aim(light,(0,0,.89))
bpy.ops.object.camera_add(location=(-.055,-6,1.47))
cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=1.96;aim(cam,(-.055,0,.91));sc.camera=cam
bpy.ops.render.render(write_still=True)
