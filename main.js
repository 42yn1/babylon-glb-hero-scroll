const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);

// Hilangkan loading bawaan Babylon
engine.displayLoadingUI = () => { };
engine.hideLoadingUI = () => { };
engine.loadingScreenEnabled = false;

const createScene = async () => {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color3(0.1, 0.1, 0.1);

  const camera = new BABYLON.FreeCamera("Camera", new BABYLON.Vector3(0, 80, 0), scene);
  camera.fov = 0.8;
  camera.inputs.clear(); // Nonaktifkan interaksi mouse

  // === Cahaya utama ===
  const light = new BABYLON.DirectionalLight("mainLight", new BABYLON.Vector3(-1, -2, -1), scene);
  light.intensity = 1.2;

  // Tambahkan shadow untuk kedalaman
  light.shadowMinZ = 1;
  light.shadowMaxZ = 2500;

  // === Cahaya tambahan (fill light) ===
  const fillLight = new BABYLON.HemisphericLight("fillLight", new BABYLON.Vector3(0, 1, 0), scene);
  fillLight.intensity = 1;

  // Load model
  const result = await BABYLON.SceneLoader.ImportMeshAsync(null, "./models/", "model.glb", scene);
  const model = result.meshes[0];
  model.position = BABYLON.Vector3.Zero();

  // Jalankan semua animasi di model
  scene.executeWhenReady(() => {
    scene.animationGroups.forEach(anim => anim.start(true));
    engine.hideLoadingUI();
  });

  // === Posisi awal & akhir kamera ===
  const topPos = new BABYLON.Vector3(0, 80, 0);
  const frontPos = new BABYLON.Vector3(0, -500, 400);

  // Offset target relatif ke model
  const topOffset = new BABYLON.Vector3(0, 0, 0);
  const frontOffset = new BABYLON.Vector3(0, 150, 0);

  // Fungsi easing yang halus
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // === Update kamera saat scroll ===
  window.addEventListener("scroll", () => {
    const maxScroll = window.innerHeight; // batas 1 layar
    const scrollY = Math.min(window.scrollY, maxScroll);
    const t = scrollY / maxScroll;
    const s = easeInOutCubic(t);

    // Lerp posisi kamera
    camera.position = BABYLON.Vector3.Lerp(topPos, frontPos, s);

    // Hitung target relatif terhadap posisi model
    const targetOffset = BABYLON.Vector3.Lerp(topOffset, frontOffset, s);
    const newTarget = model.position.add(targetOffset);

    // Set target baru (fokus tetap ke model)
    camera.setTarget(newTarget);
  });

  return scene;
};

createScene().then((scene) => {
  engine.runRenderLoop(() => scene.render());
  scene.executeWhenReady(() => {
    engine.resize();
    canvas.focus();
    scene.render(); // render pertama
  });
});


window.addEventListener("resize", () => engine.resize());



