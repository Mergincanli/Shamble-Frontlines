import * as THREE from "three/webgpu";

// The ray from a camera through a point of its picture (change-set 4c, step 4): what the page posts as the cursor's
// ray, which the endpoint casts into the world for the aim. Scratch vectors are kept here: a call allocates nothing.

const point = new THREE.Vector3();

/**
 * The ray from `camera` through the point (`x`, `y`) of its picture, each from -1 to 1 (`x` to the right, `y` to the
 * top), by the camera's matrices as they stand: where it starts (the camera's place), then its direction of length 1,
 * six numbers into `out`. `false`, with nothing written, when the numbers are not all numbers (a picture of no size).
 */
export function rayThrough(camera: THREE.PerspectiveCamera, x: number, y: number, out: Float32Array): boolean {
  point.set(x, y, 0.5).unproject(camera).sub(camera.position);
  const length = point.length();
  if (!(length > 0) || !Number.isFinite(length)) return false;
  point.divideScalar(length);
  out[0] = camera.position.x;
  out[1] = camera.position.y;
  out[2] = camera.position.z;
  out[3] = point.x;
  out[4] = point.y;
  out[5] = point.z;
  return true;
}
