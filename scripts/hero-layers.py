"""Split the hero photo into parallax layers with a depth map.

Usage (any Python with numpy, opencv-python-headless and onnxruntime):
  python scripts/hero-layers.py <photo.jpg> <depth-anything-v2-small.onnx> <out_dir>
Model: https://huggingface.co/onnx-community/depth-anything-v2-small (onnx/model.onnx).
Writes one RGBA PNG per layer. Export them to WebP in public/images/hero/ (2400 px desktop,
1600 px mobile with the -m suffix).
"""

import sys

import cv2
import numpy as np
import onnxruntime as ort

# Back to front: sky and mountains, cabin (with deck and nearby bushes), front vegetation, stones.
# Each cut is the relative depth (0 far, 1 near) where the layer starts.
LAYERS = [("fondo", 0.0), ("cabana", 0.2), ("vegetacion", 0.55), ("piedras", 0.8)]


def estimate_depth(bgr, model_path):
    """Relative inverse depth in [0, 1] at the photo's size (Depth Anything V2)."""
    height, width = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    # The model wants a side of 518 px and sizes that are multiples of 14.
    h, w = 518, int(round(518 * width / height / 14)) * 14
    x = cv2.resize(rgb, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    session = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
    depth = session.run(None, {session.get_inputs()[0].name: x})[0].squeeze()
    depth = cv2.resize(depth, (width, height), interpolation=cv2.INTER_CUBIC)
    return (depth - depth.min()) / (depth.max() - depth.min())


def fill_behind(bgr, mask, scale=4):
    """Inpaint what nearer layers cover, so sideways motion never reveals a ghost copy.
    Done at 1/scale for speed: only a thin band of it is ever visible."""
    height, width = mask.shape
    grown = cv2.dilate(mask.astype(np.uint8) * 255, np.ones((25, 25), np.uint8))
    small = cv2.resize(bgr, (width // scale, height // scale), interpolation=cv2.INTER_AREA)
    small_mask = cv2.resize(grown, (width // scale, height // scale), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, small_mask, 9, cv2.INPAINT_TELEA)
    filled = cv2.resize(filled, (width, height), interpolation=cv2.INTER_CUBIC)
    return np.where((grown > 0)[..., None], filled, bgr)


def main(src, model_path, out_dir):
    bgr = cv2.imread(src)
    assert bgr is not None, f"cannot read {src}"
    depth = estimate_depth(bgr, model_path)
    for i, (name, cut) in enumerate(LAYERS):
        layer = bgr if i + 1 == len(LAYERS) else fill_behind(bgr, depth >= LAYERS[i + 1][1])
        if i == 0:
            alpha = np.ones(depth.shape, np.float32)
        else:
            alpha = cv2.GaussianBlur((depth >= cut).astype(np.float32), (0, 0), 3)
        rgba = np.dstack([layer, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)])
        cv2.imwrite(f"{out_dir}/{i}-{name}.png", rgba)
        print(name, f"{(alpha > 0.5).mean() * 100:.1f}% opaque")


if __name__ == "__main__":
    main(*sys.argv[1:4])
