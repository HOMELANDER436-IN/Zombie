let scene, camera, renderer, human, zombie;
let drinks = [];
let score = 0;
let speed = 0.05;
let clock = new THREE.Clock();
let gameOver = false;

// === SETUP ===
scene = new THREE.Scene();
camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 8);

renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("world").appendChild(renderer.domElement);

// LIGHTS
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 5);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040));

// GROUND
const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// HUMAN (player)
const humanGeo = new THREE.BoxGeometry(1, 2, 1);
const humanMat = new THREE.MeshStandardMaterial({ color: 0x00aaff });
human = new THREE.Mesh(humanGeo, humanMat);
human.position.y = 1;
scene.add(human);

// ZOMBIE (chaser)
const zombieGeo = new THREE.BoxGeometry(1.2, 2.2, 1.2);
const zombieMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
zombie = new THREE.Mesh(zombieGeo, zombieMat);
zombie.position.set(0, 1, -10);
scene.add(zombie);

// === FUNCTIONS ===
function spawnDrink() {
  const drinkGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.6, 8);
  const drinkMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
  const drink = new THREE.Mesh(drinkGeo, drinkMat);
  drink.position.set((Math.random() - 0.5) * 6, 0.3, -50 + Math.random() * -100);
  scene.add(drink);
  drinks.push(drink);
}

// Spawn 20 drinks
for (let i = 0; i < 20; i++) spawnDrink();

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") human.position.x -= 0.5;
  if (e.key === "ArrowRight") human.position.x += 0.5;
});

// === GAME LOOP ===
function animate() {
  if (gameOver) return;

  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  // Move all objects
  human.position.z -= speed;
  zombie.position.z -= speed * 0.9; // chaser slower but catching up over time

  // Move camera to follow human
  camera.position.z = human.position.z + 8;
  camera.position.x = human.position.x;
  camera.lookAt(human.position);

  // Move drinks toward player
  drinks.forEach((drink, i) => {
    drink.position.z += speed * 1.5;
    if (drink.position.z > human.position.z + 5) {
      drink.position.z = -100 - Math.random() * 100;
    }

    // Collision detection
    const dist = drink.position.distanceTo(human.position);
    if (dist < 1) {
      scene.remove(drink);
      drinks.splice(i, 1);
      score++;
      document.getElementById("score").innerText = score;
      speed += 0.002; // Increase speed
      spawnDrink();
    }
  });

  // Zombie catches player
  if (Math.abs(human.position.z - zombie.position.z) < 1.5) {
    gameOver = true;
    const hud = document.getElementById("hud");
    hud.innerHTML = `<span style="color:red;font-size:28px;">Game Over! Final Score: ${score}</span>`;
  }

  // Zombie gradually speeds up
  zombie.position.z += 0.02 * delta;

  renderer.render(scene, camera);
}

animate();