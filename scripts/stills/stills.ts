/** Dev-only page: renders every still on the site from code. Run with `npm run render:stills`. */
import '../../src/styles/fonts.css'
import * as THREE from 'three'
import { brand } from '../../src/content'
import { createCaliper, createDisc, heroView, light } from '../../src/three/brake'

type Build = (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => void
const { accent, onAccent } = brand.colors

let seed = 7
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const v2 = (points: number[][]) => points.map(([x = 0, y = 0]) => new THREE.Vector2(x, y))
const metal = (color: number, roughness: number, extra: object = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...extra })
const rubber = (color = 0x17191b) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.62, metalness: 0, sheen: 0.4, sheenRoughness: 0.5 })
const lathe = (points: number[][], material: THREE.Material, segments = 160) => {
  material.side = THREE.DoubleSide
  return new THREE.Mesh(new THREE.LatheGeometry(v2(points), segments), material)
}
const aim = (camera: THREE.PerspectiveCamera, fov: number, x: number, y: number, z: number, tx = 0, ty = 0, tz = 0) => {
  camera.fov = fov
  camera.position.set(x, y, z)
  camera.lookAt(tx, ty, tz)
}

/* ---- Wheel, used for the before/after pair and the tyre card ---- */

function tyre(radius: number, inner: number, width: number, color?: number) {
  const group = new THREE.Group()
  const w = width / 2
  const r = radius
  const profile: number[][] = [
    [inner, -w * 0.82], [inner + 0.05, -w * 0.94], [inner + 0.14, -w * 0.98], [inner + 0.16, -w * 0.955], [inner + 0.22, -w * 1.02], [r - 0.2, -w * 1.04], [r - 0.09, -w * 0.97], [r - 0.02, -w * 0.84],
  ]
  for (const g of [-0.55, -0.18, 0.18, 0.55]) profile.push([r, w * (g - 0.07)], [r - 0.07, w * (g - 0.055)], [r - 0.07, w * (g + 0.055)], [r, w * (g + 0.07)])
  profile.push([r - 0.02, w * 0.84], [r - 0.09, w * 0.97], [r - 0.2, w * 1.04], [inner + 0.22, w * 1.02], [inner + 0.16, w * 0.955], [inner + 0.14, w * 0.98], [inner + 0.05, w * 0.94], [inner, w * 0.82])
  const body = lathe(profile, rubber(color), 220)
  body.rotation.x = Math.PI / 2
  group.add(body)
  // Sipes on the shoulders.
  const count = 72
  const sipes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.022, w * 0.34), new THREE.MeshStandardMaterial({ color: 0x050606, roughness: 1 }), count * 2)
  const pose = new THREE.Object3D()
  for (let i = 0; i < count * 2; i++) {
    const side = i % 2 ? 1 : -1
    const a = (Math.floor(i / 2) / count) * Math.PI * 2
    pose.position.set(Math.cos(a) * (r - 0.052), Math.sin(a) * (r - 0.052), side * w * 0.79)
    pose.rotation.set(0, 0, a)
    pose.rotateX(side * 0.35)
    pose.updateMatrix()
    sipes.setMatrixAt(i, pose.matrix)
  }
  group.add(sipes)
  return group
}

function rim(radius: number, width: number) {
  const group = new THREE.Group()
  const w = width / 2
  const paint = metal(0xaab0b5, 0.24, { clearcoat: 1, clearcoatRoughness: 0.06 })
  const inside = metal(0x4b5055, 0.42)
  inside.side = THREE.DoubleSide
  const barrel = lathe([[radius * 0.93, -w], [radius * 0.9, -w * 0.4], [radius * 0.92, w * 0.5], [radius * 0.955, w * 0.78]], inside)
  const lip = lathe([[radius * 0.945, w * 0.66], [radius * 0.955, w * 0.8], [radius * 0.98, w * 0.88], [radius * 1.01, w * 0.94], [radius * 1.03, w * 0.9], [radius * 1.03, w * 0.7]], paint)
  for (const part of [barrel, lip]) {
    part.rotation.x = Math.PI / 2
    group.add(part)
  }
  for (let i = 0; i < 5; i++) {
    for (const side of [-1, 1]) {
      const s = new THREE.Shape()
      s.moveTo(0.22, side * 0.02)
      s.lineTo(0.3, side * 0.17)
      s.quadraticCurveTo(radius * 0.55, side * 0.2, radius * 0.965, side * 0.36)
      s.lineTo(radius * 0.985, side * 0.235)
      s.quadraticCurveTo(radius * 0.6, side * 0.1, 0.42, side * 0.035)
      const spoke = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 24 }), paint)
      // Dish the spokes: the hub sits a little deeper than the lip.
      const p = spoke.geometry.getAttribute('position')
      for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) + 0.24 * (Math.hypot(p.getX(k), p.getY(k)) / radius) ** 2)
      spoke.geometry.computeVertexNormals()
      spoke.rotation.z = (i / 5) * Math.PI * 2 + Math.PI / 2
      spoke.position.z = w * 0.4
      group.add(spoke)
    }
    const a = ((i + 0.5) / 5) * Math.PI * 2 + Math.PI / 2
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.16, 6), metal(0xd8dcdf, 0.2))
    nut.rotation.x = Math.PI / 2
    nut.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, w * 0.4 + 0.2)
    group.add(nut)
  }
  const hub = lathe([[0, 0.24], [0.13, 0.24], [0.16, 0.21], [0.17, 0.17], [0.36, 0.13], [0.42, 0.05], [0.42, -0.1]], paint)
  hub.rotation.x = Math.PI / 2
  hub.position.z = w * 0.4 + 0.03
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 48), metal(0x17191b, 0.3))
  cap.rotation.x = Math.PI / 2
  cap.position.z = w * 0.4 + 0.28
  group.add(hub, cap)
  return group
}

/** Lays dust, streaks and splashes over any material, by position on the wheel. */
function soil(root: THREE.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return
    for (const material of [node.material].flat() as THREE.MeshStandardMaterial[]) {
      material.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vDirt;')
          .replace('#include <project_vertex>', `#include <project_vertex>
            vec4 dirtPos = vec4(transformed, 1.0);
            #ifdef USE_INSTANCING
              dirtPos = instanceMatrix * dirtPos;
            #endif
            vDirt = (modelMatrix * dirtPos).xyz;`)
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
            varying vec3 vDirt;
            float dh(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
            float dn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
              return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),
                         mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z); }
            float df(vec3 p){ return dn(p)*.5 + dn(p*2.1)*.25 + dn(p*4.3)*.15 + dn(p*9.1)*.1; }
            float dirtAmount;
            vec3 dirtColor;`)
          .replace('#include <color_fragment>', `#include <color_fragment>
            float cloud = df(vDirt * 2.2);
            float radius = length(vDirt.xy);
            float ang = atan(vDirt.y, vDirt.x);
            float streak = df(vec3(ang * 9., radius * 1.3, 2.));
            float splash = smoothstep(.56, .62, df(vDirt * 5.5 + 4.)) ;
            float specks = smoothstep(.7, .74, dn(vDirt * 26.)) * smoothstep(.4, .6, cloud);
            float lower = smoothstep(1.2, -2., vDirt.y);
            float film = clamp(.68 + (cloud - .5) * 1.1 + (streak - .5) * .7 + lower * .2, 0., .95);
            float mud = clamp(splash * (.45 + lower * .55) + specks * .8, 0., 1.);
            dirtAmount = max(film, mud * .97);
            dirtColor = mix(vec3(.075,.058,.045), vec3(.21,.155,.105), mud * (.55 + cloud * .7));
            diffuseColor.rgb = mix(diffuseColor.rgb, dirtColor, dirtAmount);`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .97, dirtAmount);')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - dirtAmount;')
          .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
            #ifdef USE_CLEARCOAT
              material.clearcoat *= 1. - dirtAmount;
            #endif`)
      }
    }
  })
}

const wheel = (dirty: boolean): Build => (scene, camera) => {
  const group = new THREE.Group()
  const brake = new THREE.Group()
  brake.add(createDisc(), createCaliper(accent, onAccent, brand.name, 2.0))
  brake.scale.setScalar(0.62)
  brake.position.z = -0.38
  group.add(tyre(2.12, 1.56, 1.25), rim(1.56, 1.2), brake)
  group.rotation.set(-0.05, -0.42, 0)
  if (dirty) soil(group)
  scene.add(group)
  aim(camera, 24, 0, 0, 11.7, 0.05, 0, 0)
}

/* ---- Hero and service cards ---- */

const builds: Record<string, { size: [number, number]; build: Build }> = {
  hero: {
    size: [1400, 1400],
    build: (scene, camera) => {
      const group = new THREE.Group()
      const disc = createDisc()
      disc.rotation.z = heroView.spin
      group.add(disc, createCaliper(accent, onAccent, brand.name))
      group.rotation.set(heroView.tilt[0], heroView.tilt[1], 0)
      scene.add(group)
      aim(camera, heroView.fov, ...heroView.position)
    },
  },
  'wheel-before': { size: [1600, 1200], build: wheel(true) },
  'wheel-after': { size: [1600, 1200], build: wheel(false) },
  'part-brakes': {
    size: [1200, 900],
    build: (scene, camera) => {
      const group = new THREE.Group()
      group.add(createDisc(), createCaliper(accent, onAccent, brand.name, 1.75))
      group.rotation.set(-0.5, 0.62, 0.1)
      scene.add(group)
      aim(camera, 24, 0, 0.2, 12.6, 0, 0.12, 0)
    },
  },
  'part-tires': {
    size: [1200, 900],
    build: (scene, camera) => {
      const group = new THREE.Group()
      group.add(tyre(2.05, 1.32, 1.5, 0x34383c))
      const back = group.clone()
      group.rotation.set(0.12, 0.95, 0)
      group.position.set(-0.75, 0, 0.6)
      back.rotation.set(0.12, 0.95, 0)
      back.position.set(0.95, 0, -1.1)
      scene.add(group, back)
      aim(camera, 24, 0, 0.3, 13.4, 0.05, 0, 0)
    },
  },
  'part-oil': {
    size: [1200, 900],
    build: (scene, camera) => {
      const group = new THREE.Group()
      const shell = new THREE.MeshPhysicalMaterial({ color: 0x40474d, metalness: 0.5, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 })
      const body = lathe([[0, 2], [0.62, 2], [0.8, 1.94], [0.9, 1.8], [0.92, 1.6], [0.92, -0.6], [0.95, -0.64], [0.98, -0.72], [0.98, -0.82], [0.93, -0.86], [0, -0.86]], shell)
      const flutes = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.055, 0.34, 6, 12), shell, 15)
      const pose = new THREE.Object3D()
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * Math.PI * 2
        pose.position.set(Math.cos(a) * 0.9, 1.52, Math.sin(a) * 0.9)
        pose.updateMatrix()
        flutes.setMatrixAt(i, pose.matrix)
      }
      const band = lathe([[0.926, 0.95], [0.93, 0.95], [0.93, 0.02], [0.926, 0.02]], metal(0xc9ced2, 0.34))
      const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.065, 20, 90), rubber())
      gasket.rotation.x = Math.PI / 2
      gasket.position.y = -0.88
      group.add(body, flutes, band, gasket)
      group.rotation.set(0.32, 0, -0.42)
      group.position.set(-0.55, -0.5, 0)

      const second = new THREE.Group()
      const plate = lathe([[0.28, 0.04], [0.32, 0.1], [0.88, 0.1], [0.96, 0.02], [0.98, -0.12], [0.92, -0.18], [0.92, -2.3], [0.7, -2.7], [0, -2.74]], shell)
      const face = lathe([[0.3, 0.105], [0.62, 0.105]], metal(0xb9bfc4, 0.3))
      const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 24), new THREE.MeshBasicMaterial({ color: 0x050607 }), 8)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        pose.position.set(Math.cos(a) * 0.46, 0.112, Math.sin(a) * 0.46)
        pose.updateMatrix()
        holes.setMatrixAt(i, pose.matrix)
      }
      const seal = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.07, 20, 90), rubber())
      seal.rotation.x = Math.PI / 2
      seal.position.y = 0.11
      second.add(plate, face, holes, seal)
      second.rotation.set(0.95, 0, -0.5)
      second.position.set(1.35, 0.35, -1.2)
      scene.add(group, second)
      aim(camera, 24, 0, 0.1, 11, 0.2, 0, 0)
    },
  },
  'part-suspension': {
    size: [1200, 900],
    build: (scene, camera) => {
      const group = new THREE.Group()
      class Coil extends THREE.Curve<THREE.Vector3> {
        override getPoint(t: number, target = new THREE.Vector3()) {
          const turns = 6.5
          const a = t * Math.PI * 2 * turns
          // End coils sit closer together, as on a real spring.
          const y = -1.25 + 2.7 * (t < 0.1 ? t * 0.55 : t > 0.9 ? 1 - (1 - t) * 0.55 : 0.055 + ((t - 0.1) / 0.8) * 0.89)
          return target.set(Math.cos(a) * 0.78, y, Math.sin(a) * 0.78)
        }
      }
      const spring = new THREE.Mesh(new THREE.TubeGeometry(new Coil(), 900, 0.115, 20), new THREE.MeshPhysicalMaterial({ color: 0xc8cdd1, metalness: 0.75, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }))
      const damper = lathe([[0, -2.5], [0.36, -2.5], [0.42, -2.44], [0.42, -0.2], [0.36, -0.12], [0.14, -0.1], [0.14, 1.7]], metal(0x5a6066, 0.3))
      const thread = lathe(Array.from({ length: 41 }, (_, i) => [0.42 + (i % 2) * 0.03, -1.35 - i * 0.022]), metal(0xa7adb2, 0.3))
      const lower = lathe([[0.42, -1.5], [0.95, -1.5], [1.0, -1.45], [1.0, -1.38], [0.93, -1.34], [0.42, -1.34]], metal(0x2e3337, 0.36))
      const upper = lathe([[0, 1.75], [0.4, 1.75], [0.5, 1.66], [0.98, 1.6], [1.02, 1.55], [1.02, 1.48], [0.95, 1.43], [0.1, 1.43]], metal(0x2e3337, 0.36))
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 6), metal(0xd5d9dc, 0.22))
      nut.position.y = 1.85
      const eye = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.12, 24, 60), metal(0x5a6066, 0.3))
      eye.position.y = -2.82
      const bush = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.4, 40), rubber())
      bush.rotation.x = Math.PI / 2
      bush.position.y = -2.82
      group.add(spring, damper, thread, lower, upper, nut, eye, bush)
      group.rotation.set(0.24, 0.5, -1.02)
      group.position.set(-0.22, 0.12, 0)
      scene.add(group)
      aim(camera, 24, 0, 0, 11.4)
    },
  },
  'part-diagnostics': {
    size: [1200, 900],
    build: (scene, camera) => {
      const group = new THREE.Group()
      const shell = new THREE.MeshPhysicalMaterial({ color: 0x4a5157, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 })
      const outline = (w: number, h: number, slope: number) => {
        const s = new THREE.Shape()
        s.moveTo(-w, h); s.lineTo(w, h); s.lineTo(w, 0.02); s.lineTo(w - slope, -h); s.lineTo(-w + slope, -h); s.lineTo(-w, 0.02); s.closePath()
        return s
      }
      const extrude = (shape: THREE.Shape, depth: number, bevel: number, material: THREE.Material, z: number) => {
        const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5 }), material)
        mesh.position.z = z
        group.add(mesh)
        return mesh
      }
      const frame = outline(1.5, 0.62, 0.24)
      frame.holes.push(new THREE.Path(outline(1.38, 0.5, 0.22).getPoints().reverse()))
      extrude(frame, 0.75, 0.03, shell, 0)
      extrude(outline(1.42, 0.56, 0.22), 0.06, 0, shell, -0.02)
      extrude(outline(1.62, 0.76, 0.26), 1.5, 0.09, shell, -1.6)
      for (const x of [-1.76, 1.76]) {
        for (let i = 0; i < 5; i++) {
          const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.8, 6, 12), shell)
          grip.position.set(x * 0.985, 0, -1.4 + i * 0.24)
          group.add(grip)
        }
      }
      const tongue = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 0.62), shell)
      tongue.position.set(0, 0, 0.32)
      group.add(tongue)
      const gold = metal(0xd9dde0, 0.2)
      for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 0.62), gold)
        pin.position.set(-0.98 + i * 0.28, row ? 0.135 : -0.135, 0.42)
        group.add(pin)
      }
      const path = new THREE.CatmullRomCurve3([[0, 0, -1.6], [0, 0, -2.6], [0.5, 0.2, -3.8], [2.2, 0.9, -5], [4.6, 1.2, -5.2], [8, 0.4, -5]].map(([x, y, z]) => new THREE.Vector3(x, y, z)))
      group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 200, 0.2, 24), rubber()))
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 0.7, 40), rubber())
      collar.rotation.x = -Math.PI / 2
      collar.position.z = -2
      group.add(collar)
      group.rotation.set(0.42, -0.62, 0.08)
      group.position.set(-0.55, -0.1, 0)
      scene.add(group)
      aim(camera, 24, 0, 0, 10.6, 0.1, 0, 0)
    },
  },
  'part-detailing': {
    size: [1200, 900],
    build: (scene, camera) => {
      // A waxed panel with water beading on it.
      const height = (x: number, y: number) => -0.035 * x * x - 0.02 * y * y + 0.34 * Math.exp(-(((x * 0.5 + y - 0.7) * 2.6) ** 2)) * 0.6
      const plane = new THREE.PlaneGeometry(26, 20, 400, 320)
      const p = plane.getAttribute('position')
      for (let i = 0; i < p.count; i++) p.setZ(i, height(p.getX(i), p.getY(i)))
      plane.computeVertexNormals()
      const group = new THREE.Group()
      group.add(new THREE.Mesh(plane, new THREE.MeshPhysicalMaterial({ color: 0x1b1f23, metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02 })))
      const water = new THREE.MeshPhysicalMaterial({ color: 0x59636b, metalness: 0.1, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.7, transparent: true, opacity: 0.82 })
      const placed: [number, number, number][] = []
      for (let tries = 0; tries < 9000 && placed.length < 950; tries++) {
        const r = 0.018 + 0.17 * random() ** 4.2
        const x = (random() - 0.5) * 9
        const y = (random() - 0.5) * 8
        if (placed.every(([a, b, c]) => Math.hypot(a - x, b - y) > (c + r) * 1.12)) placed.push([x, y, r])
      }
      const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 40, 28), water, placed.length)
      const pose = new THREE.Object3D()
      placed.forEach(([x, y, r], i) => {
        pose.position.set(x, y, height(x, y) - r * 0.12)
        pose.scale.set(r * (0.94 + random() * 0.12), r * (0.94 + random() * 0.14), r * 0.62)
        pose.updateMatrix()
        drops.setMatrixAt(i, pose.matrix)
      })
      group.add(drops)
      group.rotation.x = -0.95
      scene.add(group)
      aim(camera, 26, 0, 0.3, 7.4)
    },
  },
}

async function render(name: string) {
  await document.fonts.load('800 100px "Sofia Sans Extra Condensed Variable"', brand.name)
  const item = builds[name]
  if (!item) throw new Error(`Unknown still: ${name}`)
  const [w, h] = item.size
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(2)
  renderer.setSize(w, h)
  const scene = new THREE.Scene()
  light(renderer, scene)
  const camera = new THREE.PerspectiveCamera(26, w / h, 0.1, 60)
  item.build(scene, camera)
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
  const url = renderer.domElement.toDataURL('image/png')
  renderer.dispose()
  renderer.forceContextLoss()
  return url
}

Object.assign(window, { stills: Object.keys(builds), renderStill: render })
