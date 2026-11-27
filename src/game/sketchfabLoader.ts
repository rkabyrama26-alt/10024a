import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  SKETCHFAB_MODELS,
  type SketchfabModelSpec,
  type SketchfabSlotId,
  computeNormalizedAssetTransform,
} from './sketchfabCatalog';

export interface SketchfabStatusPayload {
  enabled: boolean;
  catalogCount: number;
  source: string;
}

export interface AttachSketchfabOptions {
  /** Preserve named interactive sub-groups (doors, muzzles, wheels, turrets) */
  preserveChildren?: THREE.Object3D[];
  /** Additional uniform scale multiplier on top of normalized targetSize */
  extraScale?: number;
  /** Optional local Y offset after normalization */
  yOffset?: number;
  /** Optional local Z offset after normalization */
  zOffset?: number;
  /** Optional color tint multiplied gently into non-emissive albedo */
  tintHex?: number;
}

const _box = new THREE.Box3();

export class SketchfabModelRegistry {
  private readonly isSoftwareGl: boolean;
  private readonly loader: GLTFLoader;
  private readonly dracoLoader: DRACOLoader;
  private readonly prototypes = new Map<SketchfabSlotId, THREE.Group>();
  private readonly pendingLoads = new Map<SketchfabSlotId, Promise<THREE.Group | null>>();
  private enabled: boolean | null = null;
  private statusPromise: Promise<boolean> | null = null;
  private disposed = false;

  constructor(isSoftwareGl: boolean) {
    this.isSoftwareGl = isSoftwareGl;
    THREE.Cache.enabled = true;

    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

    this.loader = new GLTFLoader();
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  public async checkAvailability(): Promise<boolean> {
    if (this.enabled !== null) return this.enabled;
    if (this.statusPromise) return this.statusPromise;

    this.statusPromise = (async () => {
      try {
        const res = await fetch('/api/sketchfab/status');
        if (!res.ok) {
          this.enabled = false;
          return false;
        }
        const data = (await res.json()) as SketchfabStatusPayload;
        this.enabled = Boolean(data.enabled);
        return this.enabled;
      } catch {
        this.enabled = false;
        return false;
      }
    })();

    return this.statusPromise;
  }

  public async loadPrototype(slot: SketchfabSlotId): Promise<THREE.Group | null> {
    if (this.disposed) return null;
    const cached = this.prototypes.get(slot);
    if (cached) return cached;

    const available = await this.checkAvailability();
    if (!available || this.disposed) return null;

    const inflight = this.pendingLoads.get(slot);
    if (inflight) return inflight;

    const spec = SKETCHFAB_MODELS[slot];
    const task = this.fetchAndNormalize(spec);
    this.pendingLoads.set(slot, task);
    try {
      const proto = await task;
      if (proto && !this.disposed) {
        this.prototypes.set(slot, proto);
      }
      return proto;
    } finally {
      this.pendingLoads.delete(slot);
    }
  }

  private async fetchAndNormalize(spec: SketchfabModelSpec): Promise<THREE.Group | null> {
    try {
      const gltf = await this.loader.loadAsync(`/api/sketchfab/model/${spec.uid}`);
      if (this.disposed) return null;

      const rawScene = gltf.scene;
      rawScene.updateMatrixWorld(true);
      _box.setFromObject(rawScene);
      if (_box.isEmpty()) return null;

      const rawMin: [number, number, number] = [_box.min.x, _box.min.y, _box.min.z];
      const rawMax: [number, number, number] = [_box.max.x, _box.max.y, _box.max.z];
      const tf = computeNormalizedAssetTransform(
        rawMin,
        rawMax,
        spec.targetSize,
        spec.yawOffsetRad,
        Boolean(spec.centerOnOriginY),
      );

      const innerPivot = new THREE.Group();
      rawScene.scale.setScalar(tf.uniformScale);
      rawScene.position.set(tf.offsetX, tf.offsetY, tf.offsetZ);
      innerPivot.add(rawScene);
      innerPivot.rotation.y = tf.yawOffsetRad;

      const normalizedRoot = new THREE.Group();
      normalizedRoot.name = `sketchfab_${spec.slot}`;
      normalizedRoot.add(innerPivot);

      normalizedRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.castShadow = !this.isSoftwareGl;
          mesh.receiveShadow = !this.isSoftwareGl;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!mat) continue;
            const std = mat as THREE.MeshStandardMaterial;
            if (typeof std.envMapIntensity === 'number') {
              std.envMapIntensity = 0.85;
            }
            if (std.map) {
              std.map.colorSpace = THREE.SRGBColorSpace;
            }
            std.needsUpdate = true;
          }
        }
      });

      return normalizedRoot;
    } catch {
      return null;
    }
  }

  public async attachToGroup(
    slot: SketchfabSlotId,
    targetGroup: THREE.Group,
    options: AttachSketchfabOptions = {},
  ): Promise<boolean> {
    const proto = await this.loadPrototype(slot);
    if (!proto || this.disposed) return false;

    const spec = SKETCHFAB_MODELS[slot];
    const preserveSet = new Set<THREE.Object3D>(options.preserveChildren ?? []);

    if (spec.attachMode === 'replace_mesh') {
      for (const child of targetGroup.children) {
        if (preserveSet.has(child) || child.userData?.isSketchfabAsset) continue;
        // Keep sub-pivots that contain preserved interactive nodes
        let containsPreserved = false;
        child.traverse((desc) => {
          if (preserveSet.has(desc)) containsPreserved = true;
        });
        if (!containsPreserved) {
          child.visible = false;
        }
      }
    }

    const instance = proto.clone(true);
    instance.userData.isSketchfabAsset = true;

    if (options.extraScale && options.extraScale !== 1) {
      instance.scale.multiplyScalar(options.extraScale);
    }
    if (options.yOffset) {
      instance.position.y += options.yOffset;
    }
    if (options.zOffset) {
      instance.position.z += options.zOffset;
    }

    if (options.tintHex !== undefined) {
      const tint = new THREE.Color(options.tintHex);
      instance.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => {
              const c = m.clone() as THREE.MeshStandardMaterial;
              if (c.color) c.color.lerp(tint, 0.25);
              return c;
            });
          } else if (mesh.material) {
            const c = mesh.material.clone() as THREE.MeshStandardMaterial;
            if (c.color) c.color.lerp(tint, 0.25);
            mesh.material = c;
          }
        }
      });
    }

    targetGroup.add(instance);
    return true;
  }

  public dispose(): void {
    this.disposed = true;
    this.prototypes.forEach((group) => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) m?.dispose();
        }
      });
    });
    this.prototypes.clear();
    this.pendingLoads.clear();
    this.dracoLoader.dispose();
  }
}
