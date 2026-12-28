# Test rapide : verre liquide + alu brossé + chrome, studio sombre, Cycles CPU 24 échantillons, 540x960.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'shaders', 'blender'))
import bpy, elzak_lib as ez
sc = ez.reset(); ez.moteur(sc, 'CYCLES', samples=24, res=(540, 960))
ez.monde((0.015, 0.015, 0.02, 1), 1.0); ez.sol(ez.ENCRE, 0.25)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.55, location=(0, 0, 0.55), segments=96, ring_count=48); bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(ez.verre_liquide())
bpy.ops.mesh.primitive_cube_add(size=0.6, location=(-1.0, 0.6, 0.3)); bpy.context.object.data.materials.append(ez.aluminium_brosse())
bpy.ops.mesh.primitive_torus_add(location=(1.0, 0.6, 0.25), major_radius=0.35, minor_radius=0.1); bpy.ops.object.shade_smooth()
bpy.context.object.data.materials.append(ez.chrome())
ez.eclairage('sombre', (0, 0, 0.5)); ez.eclairage('cinema', (0, 0, 0.5))
ez.camera((0, -4.2, 1.4), (0, 0, 0.5), 50)
sc.render.filepath = os.path.join(os.path.dirname(__file__), 'out', 'blender_test.png')
bpy.ops.render.render(write_still=True); print('BLENDER_OK', sc.render.filepath)
