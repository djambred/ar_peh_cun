import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { initScene1 } from './scene1.js';
import { initScene2 } from './scene2.js';
import { initScene3 } from './scene3.js';
import { initScene4 } from './scene4.js';
import { initScene5 } from './scene5.js';
import { initScene6 } from './scene6.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.FogExp2(0xcce0ff, 0.02);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.set(0, 15, 40);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

// Cahaya
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const directionalLight = new THREE.DirectionalLight(0xfff5e1, 1);
directionalLight.position.set(30, 50, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Audio listener
const listener = new THREE.AudioListener();
camera.add(listener);

// Variabel global
const boats = [];
const characters = [];
let currentScene = 1;
let isPlaying = false; // start false
let scenes = [];

// Load semua scene tanpa auto-play
function loadScenes() {
    scenes = [
        initScene1(scene, boats, characters, listener),
        initScene2(scene, boats, characters, listener),
        initScene3(scene, boats, characters, listener),
        initScene4(scene, boats, characters, listener),
        initScene5(scene, boats, characters, listener),
        initScene6(scene, boats, characters, listener)
    ];
}
loadScenes();

// Animasi utama
function animate() {
    requestAnimationFrame(animate);

    if (isPlaying && scenes[currentScene-1].update) {
        scenes[currentScene-1].update();
    }

    // Cahaya cinematic
    const t = Date.now()*0.0001;
    directionalLight.position.x = 50*Math.sin(t);
    directionalLight.position.y = 50*Math.cos(t);
    directionalLight.intensity = 1 + 0.5*Math.sin(t);

    scene.fog.density = 0.02 + 0.01*Math.sin(t*5);

    controls.update();
    renderer.render(scene, camera);
}
animate();

// Tunggu DOM siap
document.addEventListener('DOMContentLoaded', () => {
    const playPauseBtn = document.getElementById('playPause');
    const stopBtn = document.getElementById('stop');
    const nextBtn = document.getElementById('next');

    playPauseBtn.addEventListener('click', async () => {
        const sceneObj = scenes[currentScene-1];

        if (!isPlaying) {
            // Resume AudioContext jika suspended
            if (sceneObj.audio && sceneObj.audio.context.state === 'suspended') {
                await sceneObj.audio.context.resume();
            }
            isPlaying = true;
            if (sceneObj.audio && !sceneObj.audio.isPlaying) sceneObj.audio.play();
            playPauseBtn.textContent = 'Pause';
        } else {
            isPlaying = false;
            if (sceneObj.audio) sceneObj.audio.pause();
            playPauseBtn.textContent = 'Play';
        }
    });

    stopBtn.addEventListener('click', () => {
        const sceneObj = scenes[currentScene-1];
        isPlaying = false;
        if (sceneObj.audio) sceneObj.audio.stop();
        playPauseBtn.textContent = 'Play';
    });

    nextBtn.addEventListener('click', async () => {
        const sceneObj = scenes[currentScene-1];
        if (sceneObj.audio) sceneObj.audio.stop();

        currentScene++;
        if (currentScene > scenes.length) currentScene = 1;

        const newSceneObj = scenes[currentScene-1];
        if (newSceneObj.audio && isPlaying) {
            if (newSceneObj.audio.context.state === 'suspended') {
                await newSceneObj.audio.context.resume();
            }
            newSceneObj.audio.play();
        }

        playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
    });
});
