import * as THREE from 'three';

export function createCivicBuilding(type, width = 10, height = 8, depth = 10) {
  const group = new THREE.Group();

  // Shared materials
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.65,
    roughness: 0.1,
    metalness: 0.1,
  });

  // Base structure
  const baseGeo = new THREE.BoxGeometry(width, height, depth);
  const baseMesh = new THREE.Mesh(baseGeo, concreteMat);
  baseMesh.position.y = height / 2;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  switch (type.toLowerCase()) {
    case 'police': {
      // Police Blue accent band + glowing light bar
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, height * 0.18, depth + 0.2), stripeMat);
      stripe.position.y = height * 0.75;
      group.add(stripe);

      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        emissive: 0x2563eb,
        emissiveIntensity: 1.5,
      });
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(width * 0.3, 0.5, 0.8), beaconMat);
      beacon.position.set(0, height + 0.25, depth / 2 - 0.5);
      group.add(beacon);
      break;
    }

    case 'fire': {
      // Fire Red facade accents + double bay doors
      const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
      const header = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, height * 0.25, depth + 0.2), redMat);
      header.position.y = height * 0.85;
      group.add(header);

      const bayGeo = new THREE.BoxGeometry(width * 0.35, height * 0.55, 0.3);
      [-width * 0.22, width * 0.22].forEach((xOffset) => {
        const door = new THREE.Mesh(bayGeo, redMat);
        door.position.set(xOffset, (height * 0.55) / 2, depth / 2 + 0.05);
        group.add(door);
      });
      break;
    }

    case 'hospital': {
      // Clean white/teal clinical trim + prominent 3D Red Cross symbol
      baseMesh.material = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

      const crossMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x991b1b,
        emissiveIntensity: 0.4,
      });
      const crossGroup = new THREE.Group();
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.6, 0.3), crossMat);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.8, 0.3), crossMat);
      crossGroup.add(vBar, hBar);
      crossGroup.position.set(0, height * 0.72, depth / 2 + 0.15);
      group.add(crossGroup);
      break;
    }

    case 'courthouse': {
      // Neoclassical steps, colonnade columns, and triangular pediment
      const stepMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.8 });
      const steps = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.8, 2.2), stepMat);
      steps.position.set(0, 0.4, depth / 2 + 0.8);
      group.add(steps);

      const colGeo = new THREE.CylinderGeometry(0.35, 0.4, height * 0.8, 16);
      const colCount = 4;
      for (let i = 0; i < colCount; i++) {
        const x = ((i / (colCount - 1)) - 0.5) * (width * 0.75);
        const col = new THREE.Mesh(colGeo, concreteMat);
        col.position.set(x, height * 0.4 + 0.8, depth / 2 + 0.9);
        group.add(col);
      }

      // Triangular pediment roof
      const pedimentShape = new THREE.Shape();
      const pWidth = width * 0.95;
      pedimentShape.moveTo(-pWidth / 2, 0);
      pedimentShape.lineTo(pWidth / 2, 0);
      pedimentShape.lineTo(0, height * 0.28);
      pedimentShape.closePath();

      const pedimentGeo = new THREE.ExtrudeGeometry(pedimentShape, { depth: depth + 1.8, bevelEnabled: false });
      const pediment = new THREE.Mesh(pedimentGeo, concreteMat);
      pediment.position.set(0, height, -depth / 2 - 0.2);
      group.add(pediment);
      break;
    }

    case 'library': {
      // Expansive glass curtain wall + cantilevered modern roof
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, height * 0.82, depth + 0.15), glassMat);
      glassWall.position.y = height * 0.48;
      group.add(glassWall);

      // Vertical mullions
      const mullionGeo = new THREE.BoxGeometry(0.15, height * 0.82, depth + 0.25);
      for (let x = -width * 0.35; x <= width * 0.35; x += width * 0.175) {
        const mullion = new THREE.Mesh(mullionGeo, darkTrimMat);
        mullion.position.set(x, height * 0.48, 0);
        group.add(mullion);
      }

      // Overhanging flat roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 1.6, 0.5, depth + 1.6), darkTrimMat);
      roof.position.y = height + 0.25;
      group.add(roof);
      break;
    }

    case 'school': {
      // Clean modern horizontal ribbon windows, warm brick/wood accent, and entrance canopy
      const warmAccentMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 });
      const wing = new THREE.Mesh(new THREE.BoxGeometry(width * 0.35, height * 1.05, depth + 0.4), warmAccentMat);
      wing.position.set(-width * 0.28, (height * 1.05) / 2, 0);
      group.add(wing);

      // Ribbon windows across two stories
      const windowBandGeo = new THREE.BoxGeometry(width * 0.6, height * 0.22, depth + 0.15);
      [height * 0.35, height * 0.72].forEach((yPos) => {
        const band = new THREE.Mesh(windowBandGeo, glassMat);
        band.position.set(width * 0.18, yPos, 0);
        group.add(band);
      });

      // Sleek entrance canopy
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(width * 0.3, 0.25, 2.0), darkTrimMat);
      canopy.position.set(width * 0.18, height * 0.22, depth / 2 + 0.8);
      group.add(canopy);
      break;
    }
  }

  return group;
}
