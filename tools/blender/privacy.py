"""Clear Blender's saved file-picker history in a trusted contributor copy.

Run this on a file you authored. It does not audit a building's contents,
image metadata or every Blender property. Never auto-run on a stranger's PR.
"""
from pathlib import Path
import sys
import bpy


def clear_file_history():
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type != 'FILE_BROWSER' or not space.params:
                    continue
                # RNA can leave old bytes after a shorter NUL-terminated
                # replacement. Overwrite the previous value before shortening.
                params = space.params
                params.directory = b'/' * max(2, len(params.directory))
                params.directory = b'//'
                params.filename = '-' * len(params.filename)
                params.filename = ''


def reviewed_copy(output):
    path = Path(output).resolve()
    if path.suffix != '.blend' or path.exists() or not bpy.data.filepath:
        raise ValueError('Choose an unused .blend destination for a trusted project')
    if bpy.data.libraries or bpy.data.texts:
        raise ValueError('Remove linked libraries and embedded scripts from the contribution')
    for image in bpy.data.images:
        if image.source == 'FILE' and (not image.packed_file or image.filepath.startswith(('/', '\\')) and not image.filepath.startswith('//')):
            raise ValueError('Pack images and use relative paths before sharing')
    clear_file_history()
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True, copy=True)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    if len(args) != 1:
        raise ValueError('Expected -- path/to/review.blend')
    reviewed_copy(args[0])
