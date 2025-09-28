import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function initScene1(scene, boats, characters, listener) {
    const loader = new GLTFLoader();
    const boat = new THREE.Group();

    loader.load('/public/assets/models/chinese_boat.glb', gltf => {
        boat.add(gltf.scene);
        boat.position.set(0, 0, 0);
        scene.add(boat);
    });

    boats.push(boat);

    // Audio
    const audio = new THREE.Audio(listener);
    const audioLoader = new THREE.AudioLoader();
    audioLoader.load('/public/assets/audio/scene1.mp3', buffer => {
        audio.setBuffer(buffer);
        audio.setLoop(false);
        audio.setVolume(0.7);
    });

    // Update animasi scene
    function update() {
        boat.rotation.y += 0.002;
    }

    return { update, audio };
}
