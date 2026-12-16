"""
ORBIT — Blender Device Asset Preparation Script
Normalizes a downloaded 3D phone model (GLB/GLTF/FBX/OBJ/BLEND) for ORBIT:
  1. Clears default scene objects
  2. Imports source model
  3. Joins/parents under a root transform, centers bounding box at (0, 0, 0)
  4. Uniformly scales height (Y or Z depending on orientation) to 1.50 units
  5. Exports clean GLB with tangents and Draco/material compatibility

Usage:
  "D:\\SteamLibrary\\steamapps\\common\\Blender\\blender.exe" --background --python scripts/blender_prepare_device.py -- input_model.glb public/models/iphone-17-pro.glb
"""

import os
import sys
import bpy
from mathutils import Vector


def parse_args():
    if "--" not in sys.argv:
        raise SystemExit("Expected arguments after '--': <input_path> <output_glb>")
    idx = sys.argv.index("--") + 1
    args = sys.argv[idx:]
    if len(args) < 2:
        raise SystemExit("Usage: ... -- <input_path> <output_glb>")
    return os.path.abspath(args[0]), os.path.abspath(args[1])


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_model(path: str):
    ext = os.path.splitext(path)[1].lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".blend":
        bpy.ops.wm.open_mainfile(filepath=path)
    else:
        raise SystemExit(f"Unsupported input format: {ext}")


def normalize_meshes(target_height: float = 1.496):
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not meshes:
        raise SystemExit("No mesh objects found in imported model.")

    min_co = Vector((float("inf"), float("inf"), float("inf")))
    max_co = Vector((float("-inf"), float("-inf"), float("-inf")))

    for obj in meshes:
        for corner in obj.bound_box:
            world_pt = obj.matrix_world @ Vector(corner)
            min_co.x = min(min_co.x, world_pt.x)
            min_co.y = min(min_co.y, world_pt.y)
            min_co.z = min(min_co.z, world_pt.z)
            max_co.x = max(max_co.x, world_pt.x)
            max_co.y = max(max_co.y, world_pt.y)
            max_co.z = max(max_co.z, world_pt.z)

    size = max_co - min_co
    center = (min_co + max_co) * 0.5
    max_dim = max(size.x, size.y, size.z)
    if max_dim <= 1e-6:
        raise SystemExit("Model bounding box has zero size.")

    scale_factor = target_height / max_dim

    root = bpy.data.objects.new("ORBIT_DeviceRoot", None)
    bpy.context.scene.collection.objects.link(root)

    for obj in bpy.context.scene.objects:
        if obj != root and obj.parent is None:
            obj.parent = root

    root.location = (-center.x * scale_factor, -center.y * scale_factor, -center.z * scale_factor)
    root.scale = (scale_factor, scale_factor, scale_factor)
    bpy.context.view_layer.update()


def main():
    input_path, output_path = parse_args()
    if not os.path.exists(input_path):
        raise SystemExit(f"Input file not found: {input_path}")

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    clear_scene()
    import_model(input_path)
    normalize_meshes()

    bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format="GLB",
        export_apply=True,
        export_tangents=True,
        export_materials="EXPORT",
    )
    print(f"ORBIT_BLENDER_EXPORT_OK {output_path}")


if __name__ == "__main__":
    main()
