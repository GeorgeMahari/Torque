import {
  BackSide, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, NoColorSpace, Object3D, Path, PMREMGenerator,
  RepeatWrapping, RingGeometry, Scene, Shape, SRGBColorSpace, Vector2, type Texture, type WebGLRenderer,
} from 'three'

export const DISC_RADIUS = 2
const RING_INNER = 1.14

/** A dark studio with a few softboxes. Reflections in the steel do most of the work. */
export function studio(renderer: WebGLRenderer): Texture {
  const scene = new Scene()
  scene.add(new Mesh(new BoxGeometry(20, 20, 20), new MeshBasicMaterial({ color: 0x0c0e10, side: BackSide })))
  const box = (w: number, h: number, x: number, y: number, z: number, power: number) => {
    const light = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(power, power, power * 1.03) }))
    light.position.set(x, y, z)
    light.lookAt(0, 0, 0)
    scene.add(light)
  }
  box(7, 2.4, -2, 8, 4, 13)
  box(1.4, 9, -8.5, 1, 3, 9)
  box(2.2, 7, 8.5, 0, 2, 5)
  box(6, 1, 2, -8, 5, 2.4)
  box(3, 3, 3, 3, 9, 1.6)
  const pmrem = new PMREMGenerator(renderer)
  const map = pmrem.fromScene(scene, 0.03).texture
  pmrem.dispose()
  return map
}

/** Tone mapping and lights shared by the live scene and the stills. Neutral keeps the brand colour true. */
export function light(renderer: WebGLRenderer, scene: Scene) {
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1
  scene.environment = studio(renderer)
  const key = new DirectionalLight(0xffffff, 1.7)
  key.position.set(-3, 5, 6)
  const fill = new DirectionalLight(0xdfe8f0, 0.7)
  fill.position.set(4, -1, 8)
  scene.add(key, fill)
}

/** Circular machining marks: anisotropy direction in RG, strength in B. */
function machining(size = 384): { anisotropy: CanvasTexture; bump: CanvasTexture } {
  const make = (paint: (r: number, angle: number) => [number, number, number]) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const image = ctx.createImageData(size, size)
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const dx = x - size / 2 + 0.5
          const dy = size / 2 - y - 0.5
          const color = paint(Math.hypot(dx, dy) / (size / 2), Math.atan2(dy, dx))
          const at = (y * size + x) * 4
          image.data[at] = color[0]
          image.data[at + 1] = color[1]
          image.data[at + 2] = color[2]
          image.data[at + 3] = 255
        }
      }
      ctx.putImageData(image, 0, 0)
    }
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = NoColorSpace
    texture.wrapS = texture.wrapT = RepeatWrapping
    // Extruded faces use x/y as UV; map [-2, 2] onto [0, 1].
    texture.repeat.set(0.25, 0.25)
    texture.offset.set(0.5, 0.5)
    texture.anisotropy = 8
    return texture
  }
  const ring = (r: number) => Math.sin(r * 911) * 0.5 + Math.sin(r * 1733 + 1) * 0.3 + Math.sin(r * 397 + 2) * 0.2
  return {
    anisotropy: make((_, a) => [127.5 - Math.sin(a) * 127.5, 127.5 + Math.cos(a) * 127.5, 255]),
    bump: make((r) => {
      const v = 128 + ring(r) * 60
      return [v, v, v]
    }),
  }
}

const bolt = (radius: number, height: number, material: MeshStandardMaterial, sides = 6) => {
  const mesh = new Mesh(new CylinderGeometry(radius, radius * 1.05, height, sides), material)
  mesh.rotation.x = Math.PI / 2
  return mesh
}

export function createDisc(): Group {
  const disc = new Group()
  const { anisotropy, bump } = machining()
  const steel = new MeshPhysicalMaterial({
    color: 0xc3c8cc, metalness: 1, roughness: 0.36, anisotropy: 0.85, anisotropyMap: anisotropy, bumpMap: bump, bumpScale: 0.35,
  })
  const edge = new MeshStandardMaterial({ color: 0x8d9398, metalness: 1, roughness: 0.42, side: DoubleSide })
  const dark = new MeshStandardMaterial({ color: 0x3a4045, metalness: 0.85, roughness: 0.42, side: DoubleSide })
  const bright = new MeshStandardMaterial({ color: 0xd5d9dc, metalness: 1, roughness: 0.22 })

  const face = new Shape().absarc(0, 0, DISC_RADIUS, 0, Math.PI * 2)
  face.holes.push(new Path().absarc(0, 0, RING_INNER, 0, Math.PI * 2, true))
  const arms = 20
  for (let a = 0; a < arms; a++) {
    const rows = a % 2 ? [1.33, 1.58, 1.83] : [1.24, 1.46, 1.71]
    rows.forEach((r) => {
      const angle = (a / arms) * Math.PI * 2 + (r - RING_INNER) * 0.34
      // Few points per hole: a full-resolution circle here would cost most of the scene's triangles.
      face.holes.push(new Path(Array.from({ length: 13 }, (_, i) => {
        const turn = (-i / 12) * Math.PI * 2
        return new Vector2(Math.cos(angle) * r + Math.cos(turn) * 0.05, Math.sin(angle) * r + Math.sin(turn) * 0.05)
      })))
    })
  }
  const plate = new ExtrudeGeometry(face, { depth: 0.09, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 72 })
  const front = new Mesh(plate, [steel, edge])
  front.position.z = 0.1
  const back = new Mesh(plate, [steel, edge])
  back.position.z = -0.19
  disc.add(front, back)

  // Cooling vanes between the two plates.
  const vanes = new InstancedMesh(new BoxGeometry(0.8, 0.035, 0.2), dark, 48)
  const pose = new Object3D()
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    pose.position.set(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0)
    pose.rotation.set(0, 0, a + 0.3)
    pose.updateMatrix()
    vanes.setMatrixAt(i, pose.matrix)
  }
  disc.add(vanes)

  // Hat: the centre section that bolts to the hub.
  const hat = new Mesh(
    new LatheGeometry(
      [[1.2, 0.02], [1.2, 0.2], [1.1, 0.22], [1.02, 0.25], [0.98, 0.42], [0.93, 0.47], [0.5, 0.47], [0.46, 0.44], [0.46, 0.2]].map(([x, y]) => new Vector2(x, y)),
      96,
    ),
    dark,
  )
  hat.rotation.x = Math.PI / 2
  disc.add(hat)

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.16
    const pin = bolt(0.055, 0.08, bright, 20)
    pin.position.set(Math.cos(a) * 1.11, Math.sin(a) * 1.11, 0.25)
    disc.add(pin)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3
    const nut = bolt(0.095, 0.16, bright)
    nut.position.set(Math.cos(a) * 0.71, Math.sin(a) * 0.71, 0.55)
    const washer = bolt(0.13, 0.03, edge, 32)
    washer.position.set(nut.position.x, nut.position.y, 0.485)
    const stud = bolt(0.045, 0.34, edge, 20)
    stud.position.set(nut.position.x, nut.position.y, 0.6)
    disc.add(nut, washer, stud)
  }
  const hub = new Mesh(
    new LatheGeometry([[0, 0.68], [0.22, 0.68], [0.27, 0.65], [0.3, 0.5], [0.42, 0.48], [0.45, 0.45], [0.45, 0.1]].map(([x, y]) => new Vector2(x, y)), 64),
    edge,
  )
  hub.rotation.x = Math.PI / 2
  disc.add(hub)
  return disc
}

function arcBlock(inner: number, outer: number, half: number, depth: number, bevel: number) {
  const shape = new Shape()
  shape.absarc(0, 0, outer, half, -half, true)
  shape.lineTo(Math.cos(-half - 0.05) * (inner + 0.14), Math.sin(-half - 0.05) * (inner + 0.14))
  shape.absarc(0, 0, inner, -half + 0.04, half - 0.04, false)
  shape.lineTo(Math.cos(half + 0.05) * (inner + 0.14), Math.sin(half + 0.05) * (inner + 0.14))
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 40 })
}

function lettering(text: string, color: string, inner: number, outer: number, half: number) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = Math.round((1024 * (outer - inner)) / (2 * half * ((inner + outer) / 2)))
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.letterSpacing = '18px'
    ctx.font = `800 ${canvas.height * 0.98}px "Sofia Sans Extra Condensed Variable", "Arial Narrow", sans-serif`
    ctx.fillText(text, canvas.width / 2 + 9, canvas.height * 0.54, canvas.width * 0.94)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  const geometry = new RingGeometry(inner, outer, 64, 1, -half, half * 2)
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    uv.setXY(i, (half - Math.atan2(y, x)) / (half * 2), (Math.hypot(x, y) - inner) / (outer - inner))
  }
  return new Mesh(geometry, new MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }))
}

/** Built around angle 0, then turned into place, so the lettering follows the disc. */
export function createCaliper(accent: string, ink: string, name: string, angle = 2.18): Group {
  const caliper = new Group()
  const paint = new MeshPhysicalMaterial({ color: accent, metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8 })
  const steel = new MeshStandardMaterial({ color: 0xb9bec2, metalness: 1, roughness: 0.28 })
  const pad = new MeshStandardMaterial({ color: 0x1a1c1e, metalness: 0.3, roughness: 0.8 })

  const body = new Mesh(arcBlock(1.36, 2.2, 0.56, 0.3, 0.06), paint)
  body.position.z = 0.32
  const raised = new Mesh(arcBlock(1.5, 2.1, 0.45, 0.1, 0.05), paint)
  raised.position.z = 0.68
  const bridge = new Mesh(arcBlock(2.1, 2.3, 0.5, 0.95, 0.05), paint)
  bridge.position.z = -0.5
  const rear = new Mesh(arcBlock(1.36, 2.2, 0.56, 0.24, 0.05), paint)
  rear.position.z = -0.56
  const pads = new Mesh(arcBlock(1.32, 1.95, 0.44, 0.06, 0.01), pad)
  pads.position.z = 0.22
  caliper.add(body, raised, bridge, rear, pads)

  const label = lettering(name, ink, 1.62, 1.99, 0.4)
  label.position.z = 0.833
  caliper.add(label)

  for (const side of [-1, 1]) {
    const x = Math.cos(side * 0.525) * 1.86
    const y = Math.sin(side * 0.525) * 1.86
    const head = bolt(0.075, 0.09, steel)
    head.position.set(x, y, 0.71)
    const seat = bolt(0.105, 0.03, steel, 28)
    seat.position.set(x, y, 0.685)
    caliper.add(head, seat)
  }
  caliper.rotation.z = angle
  return caliper
}

/** Frees geometry, materials and textures when the scene goes away. */
export function dispose(root: Object3D) {
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    for (const material of [node.material].flat()) {
      for (const value of Object.values(material)) if (value instanceof CanvasTexture) value.dispose()
      material.dispose()
    }
  })
}

/** Camera and pose shared by the live scene and the still, so one can fade into the other. */
export const heroView = { fov: 26, position: [0, 0, 11.2] as const, tilt: [-0.16, -0.5] as const, spin: 0.2 }

