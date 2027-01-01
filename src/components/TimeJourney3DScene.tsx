import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Moon, Pause, Play, RotateCcw, Sun, Sunrise, Sunset } from 'lucide-react';
import { Scene3DPreset } from '../data/timeJourneyData';
import { useLanguage } from '../i18n/LanguageContext';

export type LightingMood = 'dawn' | 'day' | 'sunset' | 'night';

const _defaultCamPos = new THREE.Vector3(10.5, 6.2, 12.2);
const _defaultTarget = new THREE.Vector3(0, 1.9, 0);
const _tmpMat4 = new THREE.Matrix4();
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function buildStarfield(): { mesh: THREE.InstancedMesh; mat: THREE.MeshBasicMaterial } {
  const count = 260;
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random distribution on upper sky dome
    const u = Math.sin(i * 12.9898) * 43758.5453;
    const v = Math.sin(i * 78.233) * 43758.5453;
    const w = Math.sin(i * 39.425) * 43758.5453;
    const r1 = u - Math.floor(u);
    const r2 = v - Math.floor(v);
    const r3 = w - Math.floor(w);

    const theta = r1 * Math.PI * 2;
    const phi = r2 * Math.PI * 0.44;
    const radius = 38 + r3 * 22;

    _tmpPos.set(
      Math.sin(phi) * Math.cos(theta) * radius,
      Math.cos(phi) * radius + 3,
      Math.sin(phi) * Math.sin(theta) * radius
    );
    const s = 0.55 + r3 * 1.15;
    _tmpScale.set(s, s, s);
    _tmpMat4.compose(_tmpPos, _tmpQuat, _tmpScale);
    mesh.setMatrixAt(i, _tmpMat4);

    if (r2 > 0.78) _tmpColor.setHex(0xfde68a);
    else if (r2 < 0.22) _tmpColor.setHex(0xbae6fd);
    else _tmpColor.setHex(0xffffff);
    mesh.setColorAt(i, _tmpColor);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return { mesh, mat };
}

interface TimeJourney3DSceneProps {
  preset: Scene3DPreset;
  onSelectPreset?: (preset: Scene3DPreset) => void;
  title: string;
  subtitle: string;
}

const MOOD_COLORS: Record<
  LightingMood,
  { bg: number; fog: number; key: number; keyInt: number; hemiSky: number; hemiGround: number; hemiInt: number }
> = {
  dawn: { bg: 0x1c3a44, fog: 0x1c3a44, key: 0xffd194, keyInt: 2.3, hemiSky: 0x9ac7e8, hemiGround: 0x3b2c1d, hemiInt: 1.0 },
  day: { bg: 0x87b7cc, fog: 0x9bc4d6, key: 0xfff3d6, keyInt: 2.8, hemiSky: 0xdff2ff, hemiGround: 0x7d6d53, hemiInt: 1.25 },
  sunset: { bg: 0x2f2536, fog: 0x3d2a3a, key: 0xffa462, keyInt: 2.4, hemiSky: 0xf4a261, hemiGround: 0x2a1c17, hemiInt: 0.9 },
  night: { bg: 0x071a14, fog: 0x071a14, key: 0xd9e8ff, keyInt: 1.35, hemiSky: 0x2a4f4a, hemiGround: 0x0d1712, hemiInt: 0.7 },
};

function createEarthTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  // Ocean base
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#0a3d52');
  g.addColorStop(0.5, '#0c5c75');
  g.addColorStop(1, '#093445');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle stylized continents in emerald/gold-ochre
  ctx.fillStyle = '#2d8a64';
  const blobs = [
    [125, 78, 42, 28], [148, 128, 22, 16], [160, 175, 24, 38], // Americas
    [255, 78, 30, 18], [268, 130, 28, 34], // Europe & Africa
    [325, 92, 58, 28], [358, 138, 24, 18], [395, 182, 24, 16], // Asia & Australia
  ];
  for (const [x, y, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Golden grid lines
  ctx.strokeStyle = 'rgba(229, 193, 94, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= c.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, c.height);
    ctx.stroke();
  }
  for (let y = 32; y < c.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(c.width, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0,0,0,0.45)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function buildPalmTree(trunkMat: THREE.Material, leafMat: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.4, 7), trunkMat);
  trunk.position.y = 0.7;
  trunk.castShadow = true;
  g.add(trunk);

  for (let i = 0; i < 6; i++) {
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4), leafMat);
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(Math.cos(angle) * 0.3, 1.42, Math.sin(angle) * 0.3);
    frond.rotation.z = -Math.cos(angle) * 1.1;
    frond.rotation.x = Math.sin(angle) * 1.1;
    frond.castShadow = true;
    g.add(frond);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildAncientScene(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd4a96a, roughness: 0.92, metalness: 0.02 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xc99a5b, roughness: 0.85, metalness: 0.05 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6be54, roughness: 0.22, metalness: 0.92 });
  const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x16808a, roughness: 0.1, metalness: 0.1, clearcoat: 1.0 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3c, roughness: 0.8 });

  // Ground plateau
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 1.2, 48), sandMat);
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  group.add(ground);

  // Soft perimeter dune mounds
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const dune = new THREE.Mesh(new THREE.SphereGeometry(4.5, 16, 12), sandMat);
    dune.scale.set(1.6, 0.36, 1.2);
    dune.position.set(Math.cos(a) * 13.5, -0.35, Math.sin(a) * 13.5);
    dune.receiveShadow = true;
    group.add(dune);
  }

  // Great Stepped Pyramid + Capstone
  const pGroup = new THREE.Group();
  for (let lvl = 0; lvl < 4; lvl++) {
    const r = 3.2 - lvl * 0.68;
    const h = 0.95;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.62, r, h, 4), stoneMat);
    tier.rotation.y = Math.PI / 4;
    tier.position.y = lvl * 0.9 + h / 2;
    tier.castShadow = true;
    tier.receiveShadow = true;
    pGroup.add(tier);
  }
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.9, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 4.0;
  cap.castShadow = true;
  pGroup.add(cap);
  pGroup.position.set(-1.1, 0, -0.9);
  group.add(pGroup);

  // Companion pyramid
  const p2 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.1, 4), stoneMat);
  p2.rotation.y = Math.PI / 4;
  p2.position.set(3.2, 1.55, -2.1);
  p2.castShadow = true;
  p2.receiveShadow = true;
  group.add(p2);

  // Obelisk with golden tip
  const obelisk = new THREE.Group();
  const oBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), stoneMat);
  oBase.position.y = 0.225;
  const oShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.1, 4), stoneMat);
  oShaft.rotation.y = Math.PI / 4;
  oShaft.position.y = 1.98;
  const oTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 4), goldMat);
  oTip.rotation.y = Math.PI / 4;
  oTip.position.y = 3.78;
  obelisk.add(oBase, oShaft, oTip);
  obelisk.position.set(2.4, 0, 2.2);
  obelisk.traverse((m) => { if ((m as THREE.Mesh).isMesh) m.castShadow = true; });
  group.add(obelisk);

  // Oasis pool + palms
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.08, 32), waterMat);
  pool.position.set(-1.6, 0.04, 3.4);
  pool.receiveShadow = true;
  group.add(pool);

  const palmPos = [
    [-3.7, 2.8, 1.0],
    [-3.1, 4.7, 0.85],
    [0.5, 4.2, 0.95],
  ];
  for (const [px, pz, s] of palmPos) {
    const palm = buildPalmTree(trunkMat, leafMat, s);
    palm.position.set(px, 0, pz);
    group.add(palm);
  }

  return {
    group,
    update: (t: number) => {
      cap.rotation.y = Math.PI / 4 + Math.sin(t * 0.6) * 0.04;
      group.rotation.y = Math.sin(t * 0.14) * 0.08;
    },
  };
}

function buildIslamicScene(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf0eadf, roughness: 0.42, metalness: 0.05 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x046a50, roughness: 0.35, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.2, metalness: 0.92 });
  const poolMat = new THREE.MeshPhysicalMaterial({ color: 0x0c7c73, roughness: 0.08, metalness: 0.1, clearcoat: 1.0 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1e5c3e, roughness: 0.78 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.9 });

  // Courtyard base
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 1.0, 48), new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.78 }));
  floor.position.y = -0.5;
  floor.receiveShadow = true;
  group.add(floor);

  // Raised sanctuary plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 5.8), marbleMat);
  plinth.position.set(0, 0.2, -1.0);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  group.add(plinth);

  // Main Sanctuary Hall
  const hall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 4.2), marbleMat);
  hall.position.set(0, 1.7, -1.2);
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  // Portico columns
  for (let i = -2; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.2, 12), marbleMat);
    col.position.set(i * 1.15, 1.5, 1.15);
    col.castShadow = true;
    group.add(col);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.42, 0.55), emeraldMat);
  archBeam.position.set(0, 2.68, 1.15);
  archBeam.castShadow = true;
  group.add(archBeam);

  // Octagonal drum + ribbed Emerald Dome + Golden Crescent Finial
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.75, 8), marbleMat);
  drum.position.set(0, 3.35, -1.2);
  drum.castShadow = true;
  group.add(drum);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.82, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), emeraldMat);
  dome.position.set(0, 3.7, -1.2);
  dome.castShadow = true;
  group.add(dome);

  const goldBand = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.06, 10, 40), goldMat);
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.set(0, 3.72, -1.2);
  group.add(goldBand);

  const finial = new THREE.Group();
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.8, 8), goldMat);
  spire.position.y = 0.4;
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 10, 24, Math.PI * 1.5), goldMat);
  crescent.position.y = 0.95;
  crescent.rotation.z = Math.PI * 0.4;
  finial.add(spire, crescent);
  finial.position.set(0, 5.45, -1.2);
  group.add(finial);

  // Twin Minarets
  for (const sx of [-3.6, 3.6]) {
    const m = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 1.0), marbleMat);
    base.position.y = 0.6;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 4.6, 12), marbleMat);
    shaft.position.y = 3.5;
    const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.48, 0.25, 12), goldMat);
    balc.position.y = 5.3;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.2, 12), emeraldMat);
    tip.position.y = 6.35;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), goldMat);
    orb.position.y = 7.05;
    m.add(base, shaft, balc, tip, orb);
    m.position.set(sx, 0, -2.5);
    m.traverse((obj) => { if ((obj as THREE.Mesh).isMesh) obj.castShadow = true; });
    group.add(m);
  }

  // Courtyard Reflecting Pool
  const rim = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 2.2), marbleMat);
  rim.position.set(0, 0.11, 3.8);
  rim.receiveShadow = true;
  group.add(rim);
  const water = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 1.7), poolMat);
  water.position.set(0, 0.2, 3.8);
  group.add(water);

  // Decorative Cypress Trees
  for (const [cx, cz] of [[-4.8, 2.8], [4.8, 2.8], [-5.2, 0.0], [5.2, 0.0]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), trunkMat);
    t.position.set(cx, 0.3, cz);
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.1, 10), foliageMat);
    c.position.set(cx, 1.55, cz);
    c.castShadow = true;
    group.add(t, c);
  }

  return {
    group,
    update: (t: number) => {
      finial.rotation.y = t * 0.4;
      group.rotation.y = Math.sin(t * 0.12) * 0.07;
    },
  };
}

function buildPresentScene(maxAniso: number): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4aa32, roughness: 0.2, metalness: 0.92 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x1e2c28, roughness: 0.35, metalness: 0.85 });

  // Ground disc
  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 0.6, 48), new THREE.MeshStandardMaterial({ color: 0x0f2b23, roughness: 0.72 }));
  baseDisc.position.y = -0.3;
  baseDisc.receiveShadow = true;
  group.add(baseDisc);

  // Astrolabe-inspired brass stand
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 0.55, 24), darkMetal);
  pedestal.position.y = 0.28;
  pedestal.castShadow = true;
  group.add(pedestal);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.09, 12, 64), goldMat);
  ring.position.y = 3.2;
  ring.rotation.z = 0.41;
  ring.castShadow = true;
  group.add(ring);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.05, 10, 64), goldMat);
  ring2.position.y = 3.2;
  ring2.rotation.x = Math.PI / 2 - 0.3;
  group.add(ring2);

  // Textured Earth Globe
  const earthTex = createEarthTexture(maxAniso);
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 48, 36),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.12 })
  );
  earth.position.y = 3.2;
  earth.castShadow = true;
  group.add(earth);

  // Orbiting satellite beacon group
  const satOrbit = new THREE.Group();
  satOrbit.position.y = 3.2;
  const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.18), goldMat);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.24), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.7 }));
  wingL.position.x = -0.45;
  const wingR = wingL.clone();
  wingR.position.x = 0.45;
  const sat = new THREE.Group();
  sat.add(satBody, wingL, wingR);
  sat.position.set(3.85, 0.5, 0);
  satOrbit.add(sat);
  group.add(satOrbit);

  return {
    group,
    update: (t: number) => {
      earth.rotation.y = t * 0.25;
      satOrbit.rotation.y = t * 0.55;
      ring2.rotation.z = t * 0.18;
    },
  };
}

function buildFutureScene(): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x162b26, roughness: 0.55, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x8fe3cf, roughness: 0.12, metalness: 0.15, clearcoat: 1.0 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xe6c255, roughness: 0.22, metalness: 0.9 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72 });

  // Ground plateau
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(18, 22, 0.9, 48), baseMat);
  floor.position.y = -0.45;
  floor.receiveShadow = true;
  group.add(floor);

  // Central eco-tower with stepped sky gardens
  const towerPositions: [number, number, number, number][] = [
    [0, 0, 5.8, 1.0],
    [-3.1, -1.5, 4.1, 0.78],
    [3.2, -1.1, 4.6, 0.82],
    [-1.8, 2.5, 3.0, 0.65],
    [2.1, 2.3, 3.4, 0.68],
  ];

  for (const [tx, tz, height, radius] of towerPositions) {
    const tGroup = new THREE.Group();
    const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.68, radius, height, 12), glassMat);
    core.position.y = height / 2;
    core.castShadow = true;
    tGroup.add(core);

    const tiers = Math.floor(height / 1.4);
    for (let k = 1; k <= tiers; k++) {
      const y = k * 1.25;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, 0.14, 16), greenMat);
      ring.position.y = y;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.04, 8, 24), accentMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = y + 0.06;
      tGroup.add(ring, rim);
    }
    const crown = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.72, 0.07, 10, 28), accentMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = height + 0.1;
    tGroup.add(crown);

    tGroup.position.set(tx, 0, tz);
    group.add(tGroup);
  }

  // Elevated skybridge ring
  const skyRing = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.16, 12, 64), accentMat);
  skyRing.rotation.x = Math.PI / 2;
  skyRing.position.y = 2.65;
  group.add(skyRing);

  // Orbiting quiet transit pods
  const podOrbit = new THREE.Group();
  podOrbit.position.y = 2.9;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 12), glassMat);
    pod.rotation.z = Math.PI / 2;
    pod.rotation.y = -a;
    pod.position.set(Math.cos(a) * 4.0, 0, Math.sin(a) * 4.0);
    podOrbit.add(pod);
  }
  group.add(podOrbit);

  return {
    group,
    update: (t: number) => {
      podOrbit.rotation.y = t * 0.45;
      group.rotation.y = Math.sin(t * 0.12) * 0.06;
    },
  };
}

export const TimeJourney3DScene: React.FC<TimeJourney3DSceneProps> = ({
  preset,
  onSelectPreset,
  title,
  subtitle,
}) => {
  const { lang } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mood, setMood] = useState<LightingMood>('dawn');
  const [dockOpen, setDockOpen] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);

  const apiRef = useRef<{
    setPreset: (p: Scene3DPreset) => void;
    setMood: (m: LightingMood) => void;
    setAutoRotate: (enabled: boolean) => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(MOOD_COLORS.dawn.bg);
    scene.fog = new THREE.FogExp2(MOOD_COLORS.dawn.fog, 0.024);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(10.5, 6.2, 12.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    // Studio RoomEnvironment reflection map on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Ground contact shadow plane
    const shadowTex = createRadialShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.45 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // Lighting rig (warm key + cool hemi fill + subtle rim)
    const keyLight = new THREE.DirectionalLight(MOOD_COLORS.dawn.key, MOOD_COLORS.dawn.keyInt);
    keyLight.position.set(11, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      MOOD_COLORS.dawn.hemiSky,
      MOOD_COLORS.dawn.hemiGround,
      MOOD_COLORS.dawn.hemiInt
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffe19c, 0.55);
    rimLight.position.set(-10, 8, -10);
    scene.add(rimLight);

    // Instanced sky starfield
    const starfield = buildStarfield();
    scene.add(starfield.mesh);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && autoRotate;
    controls.autoRotateSpeed = 0.55;
    controls.minDistance = 6;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.update();

    let resettingCamera = false;
    controls.addEventListener('start', () => {
      resettingCamera = false;
    });

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    let currentScene = buildAncientScene();
    scene.add(currentScene.group);

    const applyPreset = (next: Scene3DPreset) => {
      scene.remove(currentScene.group);
      currentScene.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      if (next === 'ancient') currentScene = buildAncientScene();
      else if (next === 'islamic') currentScene = buildIslamicScene();
      else if (next === 'present') currentScene = buildPresentScene(maxAniso);
      else currentScene = buildFutureScene();
      scene.add(currentScene.group);
    };

    const applyMood = (next: LightingMood) => {
      const m = MOOD_COLORS[next];
      scene.background = new THREE.Color(m.bg);
      scene.fog = new THREE.FogExp2(m.fog, 0.024);
      keyLight.color.setHex(m.key);
      keyLight.intensity = m.keyInt;
      hemiLight.color.setHex(m.hemiSky);
      hemiLight.groundColor.setHex(m.hemiGround);
      hemiLight.intensity = m.hemiInt;
      starfield.mat.opacity = next === 'night' ? 0.92 : next === 'sunset' ? 0.45 : next === 'dawn' ? 0.35 : 0;
      starfield.mesh.visible = next !== 'day';
    };

    const setAutoRotateMode = (enabled: boolean) => {
      controls.autoRotate = !isSoftwareGl && enabled;
    };

    const resetView = () => {
      resettingCamera = true;
    };

    applyPreset(preset);
    applyMood(mood);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    apiRef.current = {
      setPreset: applyPreset,
      setMood: applyMood,
      setAutoRotate: setAutoRotateMode,
      resetView,
    };

    const resizeObs = new ResizeObserver(() => {
      if (!mount) return;
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(mount);

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      if (resettingCamera) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _defaultCamPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _defaultCamPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _defaultCamPos.z, 5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _defaultTarget.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _defaultTarget.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _defaultTarget.z, 5, delta);
        if (
          camera.position.distanceToSquared(_defaultCamPos) < 0.01 &&
          controls.target.distanceToSquared(_defaultTarget) < 0.01
        ) {
          camera.position.copy(_defaultCamPos);
          controls.target.copy(_defaultTarget);
          resettingCamera = false;
        }
      }
      currentScene.update(elapsed);
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObs.disconnect();
      controls.dispose();
      starfield.mesh.geometry.dispose();
      starfield.mat.dispose();
      currentScene.group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    apiRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    apiRef.current?.setMood(mood);
  }, [mood]);

  useEffect(() => {
    apiRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  const presetLabels: { id: Scene3DPreset; label: string }[] = [
    { id: 'ancient', label: lang === 'ar' ? 'الحضارات' : lang === 'fr' ? 'Antiquité' : 'Ancient' },
    { id: 'islamic', label: lang === 'ar' ? 'العصر الذهبي' : lang === 'fr' ? 'Âge d’or' : 'Islamic' },
    { id: 'present', label: lang === 'ar' ? 'الحاضر' : lang === 'fr' ? 'Présent' : 'Present' },
    { id: 'future', label: lang === 'ar' ? 'المستقبل' : lang === 'fr' ? 'Futur' : 'Future' },
  ];

  const moodBtns: { id: LightingMood; icon: React.ReactNode; label: string }[] = [
    { id: 'dawn', icon: <Sunrise className="w-3.5 h-3.5" />, label: lang === 'ar' ? 'فجر' : 'Dawn' },
    { id: 'day', icon: <Sun className="w-3.5 h-3.5" />, label: lang === 'ar' ? 'نهار' : 'Day' },
    { id: 'sunset', icon: <Sunset className="w-3.5 h-3.5" />, label: lang === 'ar' ? 'غروب' : 'Sunset' },
    { id: 'night', icon: <Moon className="w-3.5 h-3.5" />, label: lang === 'ar' ? 'ليل' : 'Night' },
  ];

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#C9A227]/45 bg-[#071A14] shadow-xl">
      {/* Unobstructed 3D WebGL Canvas Mount */}
      <div ref={mountRef} className="w-full h-[380px] sm:h-[460px] lg:h-[500px] cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left / Top-Start Spec Badge (solid translucent, NO backdrop-blur over WebGL) */}
      <div className="absolute top-3.5 start-3.5 pointer-events-none rounded-xl bg-[#04241B]/85 border border-[#C9A227]/45 px-3.5 py-2 text-white max-w-[75%]">
        <div className="text-[11px] font-bold text-[#F3D77A]">{subtitle}</div>
        <div className="text-sm font-bold leading-snug truncate">{title}</div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 max-w-[94%] flex flex-col items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="px-3 py-1 rounded-full bg-[#04241B]/90 border border-[#C9A227]/45 text-[#F3D77A] text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-[#043628]"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>
            {dockOpen
              ? lang === 'ar' ? 'إخفاء التحكم' : 'Hide'
              : lang === 'ar' ? 'إظهار التحكم' : 'Controls'}
          </span>
        </button>

        {dockOpen && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#04241B]/92 border border-[#C9A227]/45 px-3 py-2 shadow-lg">
            {onSelectPreset && (
              <div className="flex items-center gap-1">
                {presetLabels.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPreset(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                      preset === p.id
                        ? 'bg-[#C9A227] text-[#052319]'
                        : 'text-emerald-50 hover:bg-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            <div className="h-4 w-px bg-[#C9A227]/30 hidden sm:block" />

            <div className="flex items-center gap-1">
              {moodBtns.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  title={m.label}
                  aria-label={m.label}
                  className={`p-1.5 rounded-lg transition-colors ${
                    mood === m.id
                      ? 'bg-[#046A50] text-[#F3D77A]'
                      : 'text-emerald-100/80 hover:bg-white/10'
                  }`}
                >
                  {m.icon}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title={
                autoRotate
                  ? lang === 'ar' ? 'إيقاف الدوران التلقائي' : 'Pause Auto-Rotate'
                  : lang === 'ar' ? 'تشغيل الدوران التلقائي' : 'Auto-Rotate'
              }
              aria-label="Toggle auto rotate"
              className={`p-1.5 rounded-lg transition-colors ${
                autoRotate ? 'bg-[#046A50] text-[#F3D77A]' : 'text-emerald-100/80 hover:bg-white/10'
              }`}
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => apiRef.current?.resetView()}
              title={lang === 'ar' ? 'إعادة ضبط الكاميرا' : 'Reset Camera'}
              aria-label="Reset camera"
              className="p-1.5 rounded-lg text-[#F3D77A] hover:bg-white/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
