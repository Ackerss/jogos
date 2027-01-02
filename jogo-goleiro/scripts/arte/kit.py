import bpy, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix
A='/home/user/arte/'
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=64; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.threads_mode='AUTO'; _m.clear()
    return s
def mundo(hdr,forca=1,rot=0,cor=None):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=n.get('Background') or n.new('ShaderNodeBackground'); out=n.get('World Output') or n.new('ShaderNodeOutputWorld'); l.new(bg.outputs[0],out.inputs[0]); bg.inputs[1].default_value=forca
    if hdr:
        e=n.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(A+'hdr/'+hdr+'.hdr',check_existing=True); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2]=math.radians(rot); l.new(tc.outputs['Generated'],mp.inputs[0]); l.new(mp.outputs[0],e.inputs[0]); l.new(e.outputs[0],bg.inputs[0])
    else: bg.inputs[0].default_value=(*cor,1)
    return w
def hexa(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in v)
_m={}
def mat(cor,rug=.5,pelo=0,metal=0,brilho=0,sss=0,emite=0,vidro=0,bump=0,esc=30,var=0):
    k=(cor,rug,pelo,metal,brilho,sss,emite,vidro,bump,esc,var)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(str(cor)); m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF'); I=b.inputs; c=(*hexa(cor),1); I['Base Color'].default_value=c; I['Roughness'].default_value=rug; I['Metallic'].default_value=metal
    if pelo: I['Sheen Weight'].default_value=pelo; I['Sheen Roughness'].default_value=.45; I['Sheen Tint'].default_value=(min(1,c[0]*1.3+.2),min(1,c[1]*1.3+.2),min(1,c[2]*1.3+.2),1)
    if brilho: I['Coat Weight'].default_value=brilho; I['Coat Roughness'].default_value=.08
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.1,.05,.03); I['Subsurface Scale'].default_value=.5
    if emite: I['Emission Color'].default_value=c; I['Emission Strength'].default_value=emite
    if vidro: I['Transmission Weight'].default_value=vidro; I['IOR'].default_value=1.33
    if bump or var:
        no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=esc; no.inputs['Detail'].default_value=4; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'],no.inputs['Vector'])
        if bump: bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],I['Normal'])
        if var:
            hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=c; mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=1-var; mr.inputs[4].default_value=1+var; nt.links.new(no.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],hs.inputs['Value']); nt.links.new(hs.outputs[0],I['Base Color'])
    _m[k]=m; return m
def poe(o,m):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def liso(o):
    for p in o.data.polygons: p.use_smooth=True
    return o
def esf(p,r,m=None,rot=(0,0,0),seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=p,rotation=rot); o=bpy.context.object; o.scale=(r,r,r) if not hasattr(r,'__len__') else r; return poe(liso(o),m)
def caixa(p,t,m=None,rot=(0,0,0),b=.03,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=t; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if b: d=o.modifiers.new('b','BEVEL'); d.width=min(b,min(t)*.49); d.segments=seg
    return poe(liso(o),m)
def cil(a,b,r,m=None,r2=None,v=32,bev=0):
    a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y')
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=4; q.limit_method='ANGLE'
    liso(o); q=o.modifiers.new('e','EDGE_SPLIT'); q.split_angle=math.radians(50); return poe(o,m)
def toro(p,R,r,m=None,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=rot,major_segments=64,minor_segments=20); return poe(liso(bpy.context.object),m)
def tubo(ps,rs,n=7):  # fileira de esferas para fundir
    L=[]; ps=[Vector(p) for p in ps]; rs=rs if hasattr(rs,'__len__') else [rs]*len(ps)
    for i in range(len(ps)-1):
        for k in range(n+(i==len(ps)-2)):
            t=k/n; L.append(esf(ps[i].lerp(ps[i+1],t),rs[i]*(1-t)+rs[i+1]*t,seg=20))
    return L
def funde(L,m,voxel=.018,suave=10,fator=.5):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True
    if suave: s=o.modifiers.new('s','SMOOTH'); s.iterations=suave; s.factor=fator
    return poe(o,m)
def malha(v,f,m=None,nome='m'):
    me=bpy.data.meshes.new(nome); me.from_pydata([tuple(x) for x in v],[],f); me.update(); o=bpy.data.objects.new(nome,me); bpy.context.collection.objects.link(o); return poe(o,m)
def sol(rx,rz,f,cor='#fff1d8',ang=3):
    d=bpy.data.lights.new('sol','SUN'); d.energy=f; d.color=hexa(cor); d.angle=math.radians(ang); o=bpy.data.objects.new('sol',d); bpy.context.collection.objects.link(o); o.rotation_euler=(math.radians(rx),0,math.radians(rz)); return o
def luz(p,alvo,f,t=2,cor='#ffffff'):
    d=bpy.data.lights.new('a','AREA'); d.energy=f; d.size=t; d.color=hexa(cor); o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(alvo)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def cam_orto(c,escala,w,h,dist=8,cima=0):
    s=bpy.context.scene; d=bpy.data.cameras.new('c'); d.type='ORTHO'; d.ortho_scale=escala; o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); c=Vector(c); o.location=c+Vector((0,-dist*math.cos(cima),dist*math.sin(cima))); o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler(); s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=True; return o
def faz(arq,am=None):
    s=bpy.context.scene
    if am: s.cycles.samples=am
    s.render.filepath=A+'out/'+arq+'.png'; bpy.ops.render.render(write_still=True)
def grupo(objs,nome='g'):
    e=bpy.data.objects.new(nome,None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    return e
def estudio():
    mundo('studio',.55,60); sol(48,-35,2.6,'#fff0d6',8); luz((3,3.5,3),(0,0,.8),260,2,'#cfe4ff'); luz((-3,-4,1.2),(0,0,.8),60,3,'#ffe9cf')
