import * as THREE from 'three'

const SPACING = 7.5
const PAPER = 0xfdfdfb
const INK = 0x1c2a38
const GOLD = 0xb8862f

function textSprite(text, { size = 26, weight = 500, color = '#1c2a38' } = {}) {
  const pad = 14
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  ctx.font = `${weight} ${size}px "Source Sans 3", system-ui, sans-serif`
  const width = Math.ceil(ctx.measureText(text).width) + pad * 2
  const height = size + pad * 2
  const scale = 2
  canvas.width = width * scale
  canvas.height = height * scale
  ctx.scale(scale, scale)
  ctx.font = `${weight} ${size}px "Source Sans 3", system-ui, sans-serif`
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(text, pad, height / 2)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const material = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
  const sprite = new THREE.Sprite(material)
  const ratio = width / height
  sprite.scale.set(0.36 * ratio, 0.36, 1)
  return sprite
}

export function createWorld(canvas, scenes, onPick) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.setClearColor(PAPER, 1)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(PAPER)

  const camera = new THREE.PerspectiveCamera(38, 1, 0.08, 120)
  const stations = new THREE.Group()
  scene.add(stations)

  const owned = []
  const plateMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.02 }),
  )
  const rimMat = track(
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.35, metalness: 0.5 }),
  )
  const cardMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
  )
  const groundMat = track(
    new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 }),
  )

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9d2c4, 0.9)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xfff4e2, 1.4)
  sun.position.set(-4.5, 8, 5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 30
  sun.shadow.camera.left = -8
  sun.shadow.camera.right = 8
  sun.shadow.camera.top = 8
  sun.shadow.camera.bottom = -8
  sun.shadow.bias = -0.0008
  scene.add(sun)
  scene.add(sun.target)
  const fill = new THREE.DirectionalLight(0xdfe8ee, 0.5)
  fill.position.set(4, 4, 6)
  scene.add(fill)

  const looks = []
  const cams = []

  scenes.forEach((station, index) => {
    const x = Math.sin(index * 0.5) * 0.55
    const z = -index * SPACING
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    stations.add(group)
    tag(group, index)

    const plate = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.16, 1.7)), plateMat)
    plate.position.y = 0.08
    plate.castShadow = true
    plate.receiveShadow = true
    const rim = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.03, 1.8)), rimMat)
    rim.position.y = 0.16
    const inner = new THREE.Mesh(track(new THREE.BoxGeometry(2.34, 0.032, 1.64)), plateMat)
    inner.position.y = 0.162
    plate.add(rim, inner)
    group.add(plate)

    if (station.stack?.length) {
      const count = station.stack.length
      const gap = 0.34
      station.stack.forEach((label, tileIndex) => {
        const card = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.2, 0.05)), cardMat)
        card.castShadow = true
        const side = count > 1 ? (tileIndex / (count - 1) - 0.5) : 0
        card.position.set(side * 1.5, 0.45 + tileIndex * gap, -0.1 - tileIndex * 0.06)
        card.rotation.x = -0.16
        card.rotation.y = -side * 0.3
        const border = new THREE.Mesh(track(new THREE.BoxGeometry(1.19, 0.022, 0.055)), rimMat)
        border.position.y = 0.11
        card.add(border)
        const label3d = textSprite(label)
        label3d.position.set(0, 0.14, 0.04)
        card.add(label3d)
        group.add(card)
      })
    }

    looks.push(new THREE.Vector3(x, 0.9, z - 0.2))
    cams.push(new THREE.Vector3(x, 1.75, z + 4.6))
  })

  const length = (scenes.length - 1) * SPACING + 30
  const midZ = -((scenes.length - 1) * SPACING) / 2
  const ground = new THREE.Mesh(track(new THREE.PlaneGeometry(40, length)), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.set(0, 0, midZ)
  ground.receiveShadow = true
  scene.add(ground)

  const pathCurve = new THREE.CatmullRomCurve3(
    looks.map((point) => new THREE.Vector3(point.x, 0.02, point.z + 0.5)),
    false,
    'centripetal',
  )
  const path = new THREE.Mesh(
    track(new THREE.TubeGeometry(pathCurve, 120, 0.014, 5, false)),
    track(new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.4, metalness: 0.3 })),
  )
  scene.add(path)

  const cameraCurve = new THREE.CatmullRomCurve3(cams, false, 'centripetal')
  const lookCurve = new THREE.CatmullRomCurve3(looks, false, 'centripetal')

  const pointer = new THREE.Vector2()
  const raycaster = new THREE.Raycaster()
  let progress = 0
  let running = false
  let raf = 0

  function track(resource) {
    owned.push(resource)
    return resource
  }

  function tag(object, index) {
    object.traverse((child) => {
      child.userData.sceneIndex = index
    })
  }

  function applyProgress(value) {
    progress = Math.min(1, Math.max(0, value))
    const camPos = cameraCurve.getPointAt(progress)
    const lookPos = lookCurve.getPointAt(Math.min(1, progress + 0.05))
    camera.position.copy(camPos)
    camera.lookAt(lookPos)
    const frame = lookCurve.getPointAt(progress)
    sun.target.position.set(frame.x, 0, frame.z)
  }

  function resize() {
    const width = canvas.clientWidth || window.innerWidth
    const height = canvas.clientHeight || window.innerHeight
    if (!width || !height) return
    const mobile = window.matchMedia('(max-width: 760px)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 2 : 1.5))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function loop() {
    if (!running) return
    renderer.render(scene, camera)
    raf = requestAnimationFrame(loop)
  }

  function setRunning(value) {
    if (value) {
      resize()
      applyProgress(progress)
      if (!running) {
        running = true
        raf = requestAnimationFrame(loop)
      }
      return
    }
    running = false
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects(stations.children, true)
    return hits.find((hit) => hit.object.userData.sceneIndex !== undefined) || null
  }

  function onPointerDown(event) {
    const hit = pick(event)
    if (hit) onPick(hit.object.userData.sceneIndex)
  }

  function onPointerMove(event) {
    canvas.style.cursor = pick(event) ? 'pointer' : 'default'
  }

  function onVisibility() {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      return
    }
    if (running) raf = requestAnimationFrame(loop)
  }

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  document.addEventListener('visibilitychange', onVisibility)
  const observer = new ResizeObserver(() => resize())
  observer.observe(canvas)
  resize()
  applyProgress(0)

  function destroy() {
    setRunning(false)
    observer.disconnect()
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    document.removeEventListener('visibilitychange', onVisibility)
    owned.forEach((resource) => {
      if (resource.isTexture) resource.dispose()
      else if (resource.dispose) resource.dispose()
    })
    renderer.dispose()
  }

  return {
    setProgress: applyProgress,
    setRunning,
    resize,
    destroy,
  }
}
