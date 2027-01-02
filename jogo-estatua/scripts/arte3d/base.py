import bpy, math, random, sys
from mathutils import Vector
S=bpy.context.scene
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global S; S=bpy.context.scene
    S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'
    S.cycles.max_bounces=5; S.cycles.diffuse_bounces=3; S.cycles.transparent_max_bounces=8; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False
    S.render.film_transparent=True; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast' ; S.view_settings.exposure=.35
    S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
    S.render.threads_mode='FIXED'; S.render.threads=4
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.62,.78,1,1); b.inputs[1].default_value=.55
def hexc(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def luz(loc,e,tam,cor=(1,1,1),alvo=(0,0,0)):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=tam; d.color=cor; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def luzes():
    luz((-3.2,-4.5,4.5),420,2.2,(1,.93,.82)); luz((4,-4,1),90,4,(.75,.86,1)); luz((3.2,3.5,3.6),520,1.6,(1,.88,.7)); luz((-3.6,3.2,1.5),300,1.6,(.7,.85,1)); luz((0,-2,-4),40,4,(1,.8,.6)); luz((-.8,-7,1.6),330,2.5,(1,.96,.9))
def camera(tam,px):
    d=bpy.data.cameras.new('c'); d.type='ORTHO'; d.ortho_scale=tam; o=bpy.data.objects.new('c',d); S.collection.objects.link(o); o.location=(0,-12,0); o.rotation_euler=(math.pi/2,0,0); S.camera=o; S.render.resolution_x=S.render.resolution_y=px
def mat(nome,cor,cor2=None,masc=None,rug=.55,sss=.12,pelo=False,brilho=.0,bump=0):
    """masc = expressao de posicao: lista de elipses (x,z,rx,rz) na frente, recebem cor2"""
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=brilho; b.inputs['Coat Roughness'].default_value=.2
    if not pelo: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.3,.15,.1); b.inputs['Subsurface Scale'].default_value=.35
    else: b.inputs['Sheen Weight'].default_value=.25; b.inputs['Specular IOR Level'].default_value=.25
    def col(c): n=N.new('ShaderNodeRGB'); n.outputs[0].default_value=hexc(c); return n.outputs[0]
    saida=col(cor)
    if cor2:
        g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0])
        def M(op,a,b=None,c=None):
            n=N.new('ShaderNodeMath'); n.operation=op
            for i,v in enumerate((a,b,c)):
                if v is None: continue
                if isinstance(v,(int,float)): n.inputs[i].default_value=v
                else: L.new(v,n.inputs[i])
            return n.outputs[0]
        tot=0
        for item in masc:
            x,z,rx,rz=item[:4]; fr=item[4] if len(item)>4 else True
            d=M('ADD',M('POWER',M('ABSOLUTE',M('DIVIDE',M('SUBTRACT',s.outputs[0],x),rx)),2.),M('POWER',M('ABSOLUTE',M('DIVIDE',M('SUBTRACT',s.outputs[2],z),rz)),2.))
            e=M('SMOOTH_MIN',1.,M('MAXIMUM',0.,M('MULTIPLY',M('SUBTRACT',1.06,d),7.)),.1)
            if fr: e=M('MULTIPLY',e,M('LESS_THAN',s.outputs[1],.15))
            tot=e if tot==0 else M('MAXIMUM',tot,e)
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(tot,mx.inputs[0]); L.new(saida,mx.inputs[6]); L.new(col(cor2),mx.inputs[7]); saida=mx.outputs[2]
    if pelo:
        h=N.new('ShaderNodeHairInfo'); hs=N.new('ShaderNodeHueSaturation'); mr=N.new('ShaderNodeMapRange'); L.new(h.outputs['Random'],mr.inputs[0]); mr.inputs[3].default_value=.78; mr.inputs[4].default_value=1.18
        L.new(saida,hs.inputs['Color']); L.new(mr.outputs[0],hs.inputs['Value']); saida=hs.outputs[0]
    L.new(saida,b.inputs['Base Color'])
    if bump:
        t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bump; t.inputs['Detail'].default_value=4; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.18; bp.inputs['Distance'].default_value=.05; L.new(t.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def esfera(loc,r,m,rot=(0,0,0),seg=48,defo=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=r if isinstance(r,tuple) else (r,)*3
    if defo:
        for v in o.data.vertices: v.co=defo(v.co)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def funde(obs,voxel=.05,suave=6):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True; s=o.modifiers.new('s','SMOOTH'); s.factor=.6; s.iterations=suave
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s'); bpy.ops.object.shade_smooth(); return o
def pelo(o,comp=.09,n=2500,filhos=40,cai=.02,raiz=.012,caos=.02,vira=None,grupo=None,seed=1):
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.particle_system_add(); ps=o.particle_systems[-1]; p=ps.settings; ps.seed=seed
    p.type='HAIR'; p.count=n; p.hair_length=comp; p.hair_step=4; p.render_step=4; p.display_step=3
    p.child_type='INTERPOLATED'; p.rendered_child_count=filhos; p.child_percent=filhos; p.child_length=1; p.roughness_1=caos*.5; p.roughness_2=caos; p.roughness_endpoint=caos*.6; p.clump_factor=.25
    p.root_radius=raiz/ .01*.01; p.tip_radius=raiz*.15; p.radius_scale=1
    p.tangent_factor=0; p.factor_random=.0
    if vira: p.object_align_factor=vira
    if grupo: ps.vertex_group_density=grupo
    return p
def salva(nome,amostras=48):
    S.cycles.samples=amostras; S.render.filepath='/tmp/w/r/'+nome+'.png'; bpy.ops.render.render(write_still=True)
