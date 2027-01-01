/* TIASIK 3D MIRROR — dependency-free WebGL avatar preview.
 * All geometry and face-photo processing run locally in the browser.
 * This is a stylized fit visualization, not a body scan or cloth-physics simulation.
 */
(function (global) {
  'use strict';

  const VERTEX_SHADER = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUv;
    uniform mat4 uMvp;
    uniform mat4 uModel;
    varying vec3 vNormal;
    varying vec2 vUv;
    void main(){
      gl_Position = uMvp * vec4(aPosition, 1.0);
      vNormal = mat3(uModel) * aNormal;
      vUv = aUv;
    }
  `;
  const FRAGMENT_SHADER = `
    precision mediump float;
    uniform vec4 uColor;
    uniform sampler2D uTexture;
    uniform float uUseTexture;
    varying vec3 vNormal;
    varying vec2 vUv;
    void main(){
      vec3 n = normalize(vNormal);
      vec3 lightDir = normalize(vec3(-0.42, 0.78, 0.72));
      float diffuse = max(dot(n, lightDir), 0.0);
      float light = 0.48 + diffuse * 0.56;
      vec4 baseColor = uColor;
      if (uUseTexture > 0.5) {
        vec4 texel = texture2D(uTexture, vUv);
        if (texel.a < 0.08) discard;
        baseColor *= texel;
      }
      gl_FragColor = vec4(baseColor.rgb * light, baseColor.a);
    }
  `;

  let active = null;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const vec3 = (x, y, z) => [x, y, z];
  const normalize = v => {
    const length = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

  function mat4Identity() {
    return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }
  function mat4Multiply(a, b) {
    const out = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        out[col * 4 + row] =
          a[0 * 4 + row] * b[col * 4 + 0] +
          a[1 * 4 + row] * b[col * 4 + 1] +
          a[2 * 4 + row] * b[col * 4 + 2] +
          a[3 * 4 + row] * b[col * 4 + 3];
      }
    }
    return out;
  }
  function mat4Perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }
  function mat4Translation(x, y, z) {
    const m = mat4Identity(); m[12] = x; m[13] = y; m[14] = z; return m;
  }
  function mat4RotationY(radians) {
    const c = Math.cos(radians), s = Math.sin(radians);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }
  function mat4RotationX(radians) {
    const c = Math.cos(radians), s = Math.sin(radians);
    return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
  }

  function makeGeometry() { return { positions: [], normals: [], uvs: [] }; }
  function pushVertex(g, p, n, uv) {
    g.positions.push(p[0], p[1], p[2]);
    g.normals.push(n[0], n[1], n[2]);
    g.uvs.push(uv[0], uv[1]);
  }
  function pushTriangle(g, a, b, c, uva = [0, 0], uvb = [1, 0], uvc = [1, 1], normalOverride = null) {
    const normal = normalOverride || normalize(cross(subtract(b, a), subtract(c, a)));
    pushVertex(g, a, normal, uva); pushVertex(g, b, normal, uvb); pushVertex(g, c, normal, uvc);
  }

  function sphereGeometry(cx, cy, cz, rx, ry, rz, segments = 20, rings = 14) {
    const g = makeGeometry();
    const point = (u, v) => {
      const phi = v * Math.PI;
      const theta = u * Math.PI * 2;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.cos(phi);
      const sz = Math.sin(phi) * Math.sin(theta);
      const p = [cx + sx * rx, cy + sy * ry, cz + sz * rz];
      const n = normalize([sx / Math.max(rx, .0001), sy / Math.max(ry, .0001), sz / Math.max(rz, .0001)]);
      return { p, n, uv: [u, 1 - v] };
    };
    for (let y = 0; y < rings; y++) {
      for (let x = 0; x < segments; x++) {
        const a = point(x / segments, y / rings);
        const b = point((x + 1) / segments, y / rings);
        const c = point((x + 1) / segments, (y + 1) / rings);
        const d = point(x / segments, (y + 1) / rings);
        pushTriangle(g, a.p, b.p, c.p, a.uv, b.uv, c.uv, a.n);
        pushTriangle(g, a.p, c.p, d.p, a.uv, c.uv, d.uv, d.n);
      }
    }
    return g;
  }

  function tubeGeometry(a, b, radiusA, radiusB, segments = 16, depthRatio = 1) {
    const g = makeGeometry();
    const axis = normalize(subtract(b, a));
    const ref = Math.abs(axis[1]) > .92 ? [1, 0, 0] : [0, 1, 0];
    const u = normalize(cross(axis, ref));
    const v = normalize(cross(axis, u));
    const point = (t, angle) => {
      const radius = radiusA + (radiusB - radiusA) * t;
      const radial = [u[0] * Math.cos(angle) + v[0] * Math.sin(angle), u[1] * Math.cos(angle) + v[1] * Math.sin(angle), u[2] * Math.cos(angle) + v[2] * Math.sin(angle)];
      return { p: [a[0] + axis[0] * (b[0] - a[0]) * t + radial[0] * radius, a[1] + axis[1] * (b[1] - a[1]) * t + radial[1] * radius, a[2] + axis[2] * (b[2] - a[2]) * t + radial[2] * radius], n: normalize([radial[0], radial[1], radial[2] / Math.max(depthRatio, .2)]), uv: [angle / (Math.PI * 2), t] };
    };
    for (let i = 0; i < segments; i++) {
      const t0 = i / segments, t1 = (i + 1) / segments;
      const a0 = point(0, t0 * Math.PI * 2), a1 = point(0, t1 * Math.PI * 2);
      const b0 = point(1, t0 * Math.PI * 2), b1 = point(1, t1 * Math.PI * 2);
      pushTriangle(g, a0.p, b0.p, b1.p, a0.uv, b0.uv, b1.uv, a0.n);
      pushTriangle(g, a0.p, b1.p, a1.p, a0.uv, b1.uv, a1.uv, b1.n);
    }
    return g;
  }

  function latheGeometry(profile, centerY = 0, segments = 28) {
    const g = makeGeometry();
    for (let ring = 0; ring < profile.length - 1; ring++) {
      const lower = profile[ring], upper = profile[ring + 1];
      for (let i = 0; i < segments; i++) {
        const a0 = (i / segments) * Math.PI * 2;
        const a1 = ((i + 1) / segments) * Math.PI * 2;
        const point = (r, angle) => [Math.cos(angle) * r[1], r[0] + centerY, Math.sin(angle) * r[2]];
        const p00 = point(lower, a0), p01 = point(lower, a1), p10 = point(upper, a0), p11 = point(upper, a1);
        const n00 = normalize([Math.cos(a0), (upper[1] - lower[1]) * .35, Math.sin(a0)]);
        const n10 = normalize([Math.cos(a0), (upper[1] - lower[1]) * .35, Math.sin(a0)]);
        const n01 = normalize([Math.cos(a1), (upper[1] - lower[1]) * .35, Math.sin(a1)]);
        const n11 = n01;
        pushTriangle(g, p00, p10, p11, [i / segments, ring / (profile.length - 1)], [i / segments, (ring + 1) / (profile.length - 1)], [(i + 1) / segments, (ring + 1) / (profile.length - 1)], n00);
        pushTriangle(g, p00, p11, p01, [i / segments, ring / (profile.length - 1)], [(i + 1) / segments, (ring + 1) / (profile.length - 1)], [(i + 1) / segments, ring / (profile.length - 1)], n01);
      }
    }
    return g;
  }

  function planeGeometry(width, height, z, yCenter) {
    const g = makeGeometry();
    const x = width / 2, y = height / 2;
    const tl = [-x, yCenter + y, z], tr = [x, yCenter + y, z], bl = [-x, yCenter - y, z], br = [x, yCenter - y, z];
    const n = [0, 0, 1];
    pushTriangle(g, bl, br, tr, [0, 0], [1, 0], [1, 1], n);
    pushTriangle(g, bl, tr, tl, [0, 0], [1, 1], [0, 1], n);
    return g;
  }

  function parseColor(value, fallback) {
    const raw = String(value || '').trim();
    const short = /^#([0-9a-f]{3})$/i.exec(raw);
    const full = short ? `#${short[1].split('').map(char => char + char).join('')}` : raw;
    const match = /^#([0-9a-f]{6})$/i.exec(full);
    if (!match) return fallback;
    return [parseInt(match[1].slice(0, 2), 16) / 255, parseInt(match[1].slice(2, 4), 16) / 255, parseInt(match[1].slice(4, 6), 16) / 255, 1];
  }

  function createScene(config) {
    const scene = [];
    const add = (geometry, color, texture = false) => scene.push({ geometry, color: Array.isArray(color) ? color : parseColor(color, [.35, .42, .37, 1]), texture });
    const skin = config.gender === 'female' ? '#d7ac90' : '#c99578';
    const hair = config.age === 'senior' ? '#a8aaa3' : (config.gender === 'female' ? '#282d29' : '#343a35');
    const shape = config.bodyShape || 'regular';
    const widthFactor = shape === 'slim' ? .90 : shape === 'curvy' ? 1.12 : shape === 'athletic' ? 1.07 : 1;
    const ageFactor = config.age === 'child' ? .79 : config.age === 'teen' ? .91 : 1;
    const heightFactor = clamp((Number(config.height) || 170) / 170, .85, 1.15) * ageFactor;
    const genderShoulder = config.gender === 'male' ? 1.10 : .94;
    const hipFactor = config.gender === 'female' ? 1.10 : .96;

    const skinColor = parseColor(skin, [.82, .65, .55, 1]);
    const hairColor = parseColor(hair, [.15, .17, .16, 1]);
    const top = config.top || { type: 'top', color: '#557b62' };
    const bottom = config.bottom || { type: 'pants', color: '#303a34' };
    const topColor = parseColor(top.color, [.25, .43, .32, 1]);
    const bottomColor = parseColor(bottom.color, [.18, .23, .20, 1]);
    const shoeColor = parseColor('#26352d', [.14, .20, .17, 1]);

    // Shoes and lower body.
    add(sphereGeometry(-.16, -1.42, .075, .17, .095, .26, 18, 12), shoeColor);
    add(sphereGeometry(.16, -1.42, .075, .17, .095, .26, 18, 12), shoeColor);
    add(sphereGeometry(0, -.35, 0, .31 * hipFactor, .25, .19, 20, 12), bottomColor);

    if (top.type !== 'dress') {
      const pantWidth = .125;
      [-1, 1].forEach(side => {
        add(tubeGeometry([side * .145 * hipFactor, -.42, 0], [side * .16, -1.30, .005], pantWidth, .087, 18, .85), bottomColor);
        add(tubeGeometry([side * .145 * hipFactor, -.42, 0], [side * .16, -.66, .005], pantWidth * .96, pantWidth * .90, 18, .88), bottomColor);
      });
    } else {
      [-1, 1].forEach(side => add(tubeGeometry([side * .14, -.52, 0], [side * .16, -1.30, .005], .078, .075, 16, .9), skinColor));
    }

    // Torso and selected garment. Ring radii form a stylized fitted garment, not a scanned body.
    const waist = .245 * (config.gender === 'female' ? .94 : 1.02);
    const shoulder = .345 * genderShoulder;
    let topProfile;
    if (top.type === 'dress') {
      topProfile = [[-.60, .43 * widthFactor, .20], [-.22, .34 * widthFactor, .18], [.18, .28 * widthFactor, .17], [.43, waist, .16], [.70, shoulder * .92, .17], [.92, shoulder * .90, .16]];
    } else if (top.type === 'outerwear') {
      topProfile = [[-.18, .34 * widthFactor, .20], [.04, .32 * widthFactor, .19], [.38, waist * 1.05, .17], [.68, shoulder, .19], [.93, shoulder * .94, .17]];
    } else {
      topProfile = [[.12, waist * 1.04, .16], [.38, waist, .16], [.66, shoulder * .98, .18], [.92, shoulder * .93, .16]];
    }
    // Width variation is applied once to the whole mannequin below.
    add(latheGeometry(topProfile, 0, 32), topColor);

    // Neck, arms, hands and skin exposed below sleeves.
    add(tubeGeometry([0, .82, 0], [0, 1.05, 0], .085, .083, 16), skinColor);
    [-1, 1].forEach(side => {
      const shoulderPoint = [side * shoulder * .88, .78, 0];
      const elbow = [side * .47, .33, .015];
      const wrist = [side * .50, -.03, .035];
      add(tubeGeometry(shoulderPoint, elbow, .105, .075, 18, .82), topColor);
      add(tubeGeometry(elbow, wrist, .066, .052, 16, .85), skinColor);
      add(sphereGeometry(wrist[0], -.10, .04, .064, .105, .052, 14, 10), skinColor);
    });

    // Head, hair cap and simple facial features.
    const headY = 1.24;
    add(sphereGeometry(0, headY, 0, .215, .275, .195, 24, 18), skinColor);
    add(sphereGeometry(0, headY + .19, -.015, .222, .145, .205, 20, 12), hairColor);
    add(sphereGeometry(0, headY + .045, -.16, .19, .22, .06, 16, 10), hairColor);
    add(sphereGeometry(-.073, headY + .025, .183, .018, .012, .012, 10, 8), '#3b302b');
    add(sphereGeometry(.073, headY + .025, .183, .018, .012, .012, 10, 8), '#3b302b');
    add(sphereGeometry(0, headY - .01, .195, .016, .035, .018, 10, 8), '#b9856d');
    add(sphereGeometry(0, headY - .105, .184, .045, .012, .012, 12, 8), '#8b5a52');

    // A front-facing photo texture, clipped to an oval and kept entirely local.
    if (config.faceCanvas) {
      add(planeGeometry(.29, .34, .218, headY - .005), [1, 1, 1, 1], true);
    }

    // A small neck/collar detail and shoe soles improve depth cues.
    add(tubeGeometry([0, .91, .012], [0, .86, .016], .094, .095, 24, .9), topColor);
    add(sphereGeometry(-.16, -1.48, .08, .17, .025, .255, 16, 8), shoeColor);
    add(sphereGeometry(.16, -1.48, .08, .17, .025, .255, 16, 8), shoeColor);

    // Scale age/height and body width by preprocessing each vertex.
    const sx = widthFactor;
    const sy = heightFactor;
    for (const mesh of scene) {
      const p = mesh.geometry.positions;
      const n = mesh.geometry.normals;
      for (let i = 0; i < p.length; i += 3) {
        p[i] *= sx; p[i + 1] *= sy;
        n[i] = n[i] / sx; n[i + 1] = n[i + 1] / sy;
        const nn = normalize([n[i], n[i + 1], n[i + 2]]);
        n[i] = nn[0]; n[i + 1] = nn[1]; n[i + 2] = nn[2];
      }
    }
    return scene;
  }

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader) || 'Shader compile failed';
      gl.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }
  function createProgram(gl) {
    const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const message = gl.getProgramInfoLog(program) || 'Program link failed';
      gl.deleteProgram(program); throw new Error(message);
    }
    return program;
  }

  function createFaceCanvas(config) {
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 256;
    if (!config.faceImage) return canvas;
    const ctx = canvas.getContext('2d');
    const image = config.faceImage;
    const zoom = clamp(Number(config.zoom) || 1, .8, 1.8);
    const scale = Math.max(232 / image.naturalWidth, 232 / image.naturalHeight) * zoom;
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const dx = (256 - width) / 2 + clamp(Number(config.offsetX) || 0, -35, 35) * 1.7;
    const dy = (256 - height) / 2 + clamp(Number(config.offsetY) || 0, -35, 35) * 1.7;
    ctx.clearRect(0, 0, 256, 256);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(128, 128, 118, 126, 0, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(image, dx, dy, width, height);
    ctx.restore();
    return canvas;
  }

  function deleteMeshBuffers(gl, mesh) {
    if (!mesh.buffers) return;
    gl.deleteBuffer(mesh.buffers.position); gl.deleteBuffer(mesh.buffers.normal); gl.deleteBuffer(mesh.buffers.uv);
    mesh.buffers = null;
  }
  function uploadMesh(gl, mesh) {
    const create = (data, size) => {
      const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return { buffer, size };
    };
    mesh.buffers = {
      position: create(mesh.geometry.positions, 3),
      normal: create(mesh.geometry.normals, 3),
      uv: create(mesh.geometry.uvs, 2)
    };
    mesh.vertexCount = mesh.geometry.positions.length / 3;
  }

  function disposeScene(instance) {
    if (!instance || !instance.gl) return;
    instance.scene.forEach(mesh => deleteMeshBuffers(instance.gl, mesh));
    instance.scene = [];
    if (instance.texture) { instance.gl.deleteTexture(instance.texture); instance.texture = null; }
  }

  function makeTexture(gl, canvas) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  }

  function draw(instance) {
    if (!instance) return;
    if (instance.mode === 'css') {
      if (instance.host) {
        const angle = ((Number(instance.config.rotation) || 0) % 360 + 360) % 360;
        instance.host.style.setProperty('--avatar-rotation', `${Number(instance.config.rotation) || 0}deg`);
        instance.host.dataset.back = String(angle >= 105 && angle <= 255);
        instance.host.dataset.profile = String((angle > 65 && angle < 115) || (angle > 245 && angle < 295));
      }
      return;
    }
    if (!instance.gl || !instance.canvas || !instance.program) return;
    const { gl, canvas, program } = instance;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(global.devicePixelRatio || 1, 1.75);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(.91, .95, .92, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.CULL_FACE);
    gl.useProgram(program);

    const aspect = canvas.width / Math.max(canvas.height, 1);
    const projection = mat4Perspective(.78, aspect, .1, 30);
    const view = mat4Translation(0, -.04, -4.45);
    const rotY = mat4RotationY((Number(instance.config.rotation) || 0) * Math.PI / 180);
    const rotX = mat4RotationX(-.06);
    const model = mat4Multiply(rotY, rotX);
    const mvp = mat4Multiply(projection, mat4Multiply(view, model));
    gl.uniformMatrix4fv(instance.locations.mvp, false, mvp);
    gl.uniformMatrix4fv(instance.locations.model, false, model);
    gl.uniform1i(instance.locations.sampler, 0);
    for (const mesh of instance.scene) {
      if (!mesh.buffers) uploadMesh(gl, mesh);
      const bindAttribute = (entry, location) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, entry.buffer);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, entry.size, gl.FLOAT, false, 0, 0);
      };
      bindAttribute(mesh.buffers.position, instance.locations.position);
      bindAttribute(mesh.buffers.normal, instance.locations.normal);
      bindAttribute(mesh.buffers.uv, instance.locations.uv);
      gl.uniform4fv(instance.locations.color, mesh.color);
      const hasTexture = !!(mesh.texture && instance.texture);
      gl.uniform1f(instance.locations.useTexture, hasTexture ? 1 : 0);
      if (hasTexture) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, instance.texture); }
      gl.drawArrays(gl.TRIANGLES, 0, mesh.vertexCount);
    }
    gl.disable(gl.BLEND);
  }

  function attachDragEvents(target) {
    target.addEventListener('pointerdown', onPointerDown);
    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerup', onPointerUp);
    target.addEventListener('pointercancel', onPointerUp);
    target.addEventListener('lostpointercapture', onPointerUp);
    target.addEventListener('contextmenu', preventContextMenu);
  }

  function mountCssFallback(canvas, config) {
    const shell = canvas.parentElement;
    if (!shell) return false;
    const host = document.createElement('div');
    host.className = 'tryon-css3d-stage';
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', 'آدمک سه‌بعدی سبک و قابل چرخش با لباس‌های انتخابی؛ پیش‌نمایش تقریبی');
    host.innerHTML = `<div class="tryon-css3d-aura" aria-hidden="true"></div><div class="tryon-css3d-platform" aria-hidden="true"></div><div class="tryon-css3d-model" aria-hidden="true"><div class="css-avatar-hair"></div><div class="css-avatar-head"><div class="css-avatar-face"></div></div><div class="css-avatar-neck"></div><div class="css-avatar-arm css-avatar-arm-left"></div><div class="css-avatar-arm css-avatar-arm-right"></div><div class="css-avatar-forearm css-avatar-forearm-left"></div><div class="css-avatar-forearm css-avatar-forearm-right"></div><div class="css-avatar-hand css-avatar-hand-left"></div><div class="css-avatar-hand css-avatar-hand-right"></div><div class="css-avatar-top"></div><div class="css-avatar-waist"></div><div class="css-avatar-pant css-avatar-pant-left"></div><div class="css-avatar-pant css-avatar-pant-right"></div><div class="css-avatar-shoe css-avatar-shoe-left"></div><div class="css-avatar-shoe css-avatar-shoe-right"></div></div><span class="tryon-css3d-hint">DRAG TO ROTATE · 3D MIRROR</span>`;
    shell.insertBefore(host, canvas.nextSibling);
    canvas.hidden = true;
    active = { mode: 'css', canvas, host, config: {}, scene: [], texture: null, drag: null, resizeObserver: null };
    attachDragEvents(host);
    if ('ResizeObserver' in global) { active.resizeObserver = new ResizeObserver(() => draw(active)); active.resizeObserver.observe(host); }
    else global.addEventListener('resize', onResize);
    update(config || {});
    return true;
  }

  function updateCssFallback(instance) {
    const config = instance.config;
    const topColor = parseColor(config.top?.color, [.25, .43, .32, 1]).slice(0,3).map(v => Math.round(v * 255));
    const bottomColor = parseColor(config.bottom?.color, [.18, .23, .20, 1]).slice(0,3).map(v => Math.round(v * 255));
    const rgb = value => `rgb(${value.join(',')})`;
    const shape = config.bodyShape || 'regular';
    const width = shape === 'slim' ? .94 : shape === 'curvy' ? 1.10 : shape === 'athletic' ? 1.05 : 1;
    const age = config.age === 'child' ? .82 : config.age === 'teen' ? .92 : 1;
    const height = clamp((Number(config.height) || 170) / 170, .86, 1.14) * age;
    instance.host.style.setProperty('--avatar-top', rgb(topColor));
    instance.host.style.setProperty('--avatar-bottom', rgb(bottomColor));
    instance.host.style.setProperty('--avatar-rotation', `${Number(config.rotation) || 0}deg`);
    instance.host.style.setProperty('--avatar-width', String(width));
    instance.host.style.setProperty('--avatar-height', String(height));
    instance.host.dataset.gender = config.gender || 'female';
    const angle = ((Number(config.rotation) || 0) % 360 + 360) % 360;
    instance.host.dataset.back = String(angle >= 105 && angle <= 255);
    instance.host.dataset.profile = String((angle > 65 && angle < 115) || (angle > 245 && angle < 295));
    const shell = instance.host.closest('.tryon-3d-shell');
    if (shell) shell.classList.add('tryon-css-mode');
    const face = instance.host.querySelector('.css-avatar-face');
    if (face) {
      if (config.faceImage) {
        const faceData = createFaceCanvas(config).toDataURL('image/png');
        face.style.backgroundImage = `url("${faceData}")`;
        face.classList.add('has-photo');
      } else {
        face.style.backgroundImage = '';
        face.classList.remove('has-photo');
      }
    }
    const top = instance.host.querySelector('.css-avatar-top');
    if (top) top.dataset.type = config.top?.type || 'top';
    instance.host.classList.toggle('is-senior', config.age === 'senior');
    draw(instance);
  }

  function mount(canvas, config) {
    if (!canvas) return false;
    if (active && active.canvas !== canvas) destroy();
    if (!active) {
      let gl;
      try { gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' }) || canvas.getContext('experimental-webgl'); }
      catch (error) { gl = null; }
      if (!gl) return mountCssFallback(canvas, config || {});
      try {
        const program = createProgram(gl);
        active = {
          mode: 'webgl', canvas, gl, program, config: {}, scene: [], texture: null,
          locations: {
            position: gl.getAttribLocation(program, 'aPosition'), normal: gl.getAttribLocation(program, 'aNormal'), uv: gl.getAttribLocation(program, 'aUv'),
            mvp: gl.getUniformLocation(program, 'uMvp'), model: gl.getUniformLocation(program, 'uModel'), color: gl.getUniformLocation(program, 'uColor'),
            sampler: gl.getUniformLocation(program, 'uTexture'), useTexture: gl.getUniformLocation(program, 'uUseTexture')
          }, drag: null, resizeObserver: null
        };
        attachDragEvents(canvas);
        if ('ResizeObserver' in global) {
          active.resizeObserver = new ResizeObserver(() => draw(active));
          active.resizeObserver.observe(canvas);
        } else global.addEventListener('resize', onResize);
      } catch (error) {
        destroy();
        return mountCssFallback(canvas, config || {});
      }
    }
    update(config || {});
    return true;
  }

  function update(config) {
    if (!active) return false;
    active.config = { ...active.config, ...config };
    if (active.mode === 'css') { updateCssFallback(active); return true; }
    disposeScene(active);
    active.scene = createScene(active.config);
    if (active.config.faceImage) {
      active.texture = makeTexture(active.gl, createFaceCanvas(active.config));
      const faceMesh = active.scene.find(mesh => mesh.texture);
      if (faceMesh) faceMesh.texture = true;
    } else {
      const faceMesh = active.scene.find(mesh => mesh.texture);
      if (faceMesh) faceMesh.texture = false;
    }
    draw(active);
    return true;
  }

  function onPointerDown(event) {
    if (!active) return;
    active.drag = { id: event.pointerId, x: event.clientX, rotation: Number(active.config.rotation) || 0 };
    try { (active.mode === 'css' ? active.host : active.canvas).setPointerCapture(event.pointerId); } catch (error) { /* pointer capture can be unavailable */ }
  }
  function onPointerMove(event) {
    if (!active || !active.drag || active.drag.id !== event.pointerId) return;
    const delta = event.clientX - active.drag.x;
    active.config.rotation = clamp(active.drag.rotation + delta * .75, -180, 180);
    if (typeof active.config.onRotation === 'function') active.config.onRotation(active.config.rotation);
    draw(active);
  }
  function onPointerUp(event) {
    if (!active || !active.drag) return;
    if (event && active.drag.id !== event.pointerId) return;
    active.drag = null;
  }
  function onResize() { draw(active); }
  function preventContextMenu(event) { event.preventDefault(); }

  function destroy() {
    if (!active) return;
    const instance = active;
    const target = instance.mode === 'css' ? instance.host : instance.canvas;
    target.removeEventListener('pointerdown', onPointerDown);
    target.removeEventListener('pointermove', onPointerMove);
    target.removeEventListener('pointerup', onPointerUp);
    target.removeEventListener('pointercancel', onPointerUp);
    target.removeEventListener('lostpointercapture', onPointerUp);
    target.removeEventListener('contextmenu', preventContextMenu);
    if (instance.resizeObserver) instance.resizeObserver.disconnect();
    else global.removeEventListener('resize', onResize);
    if (instance.mode === 'css') {
      const shell = instance.host.closest('.tryon-3d-shell');
      instance.host.remove();
      if (shell) shell.classList.remove('tryon-css-mode');
      if (instance.canvas) instance.canvas.hidden = false;
    } else {
      disposeScene(instance);
      if (instance.program) instance.gl.deleteProgram(instance.program);
    }
    active = null;
  }

  function toBlob(callback) {
    if (!active || active.mode !== 'webgl') { callback(null); return; }
    draw(active);
    active.canvas.toBlob(callback, 'image/png');
  }

  global.TIASIK3DFitting = { mount, update, draw, destroy, toBlob, isAvailable: () => !!active, getMode: () => active?.mode || 'none' };
})(window);
