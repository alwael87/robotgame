// Robot State
const robotState = {
    exists: false,
    color: null,
    character: 'robot',
    x: 0,
    y: 0,
    scale: 1,
    currentAnimation: null,
    sittingOffsetY: 0,
    laughIntervalId: null
};

// Get DOM elements
const canvas = document.getElementById('robot-canvas');
const statusText = document.getElementById('status-text');
const btnPink = document.getElementById('btn-pink');
const btnBlue = document.getElementById('btn-blue');
const btnKitty = document.getElementById('btn-kitty');
const btnKuromi = document.getElementById('btn-kuromi');
const btnTom = document.getElementById('btn-tom');
const btnJerry = document.getElementById('btn-jerry');
const btnSpider = document.getElementById('btn-spider');
const btnHulk = document.getElementById('btn-hulk');
const btnBat = document.getElementById('btn-bat');
const btnUnicorn = document.getElementById('btn-unicorn');
const btnPrincess = document.getElementById('btn-princess');
const btnMermaid = document.getElementById('btn-mermaid');
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
const btnUp = document.getElementById('btn-up');
const btnDown = document.getElementById('btn-down');
const btnEat = document.getElementById('btn-eat');
const btnDance = document.getElementById('btn-dance');
const btnJump = document.getElementById('btn-jump');
const btnAngry = document.getElementById('btn-angry');
const btnSitting = document.getElementById('btn-sitting');
const btnShouting = document.getElementById('btn-shouting');
const btnBoxing = document.getElementById('btn-boxing');
const btnLaugh = document.getElementById('btn-laugh');
const btnBigger = document.getElementById('btn-bigger');
const btnSmaller = document.getElementById('btn-smaller');
const btnReset = document.getElementById('btn-reset');
const btnSound = document.getElementById('btn-sound');

const actionButtons = [btnLeft, btnRight, btnUp, btnDown, btnEat, btnDance, btnJump, btnAngry, btnSitting, btnShouting, btnBoxing, btnLaugh, btnBigger, btnSmaller, btnReset];

const BASE_WIDTH = 120;
const BASE_HEIGHT = 160;
const MIN_SCALE = 0.7;
const MAX_SCALE = 1.8;
const SCALE_STEP = 0.15;

const soundState = {
    enabled: true,
    audioContext: null
};

function ensureAudioContext() {
    if (!soundState.enabled) return null;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!soundState.audioContext) {
        soundState.audioContext = new AudioContextClass();
    }

    if (soundState.audioContext.state === 'suspended') {
        soundState.audioContext.resume().catch(() => {});
    }

    return soundState.audioContext;
}

function playTone(frequency, duration = 0.12, type = 'sine', volume = 0.04, when = 0) {
    const audioContext = ensureAudioContext();
    if (!audioContext) return;

    const now = audioContext.currentTime + when;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
}

function playSequence(tones) {
    tones.forEach((tone) => {
        playTone(tone.frequency, tone.duration, tone.type, tone.volume, tone.when);
    });
}

function playActionSound(action) {
    switch (action) {
        case 'create':
            playSequence([
                { frequency: 523.25, duration: 0.09, type: 'triangle', volume: 0.05, when: 0 },
                { frequency: 659.25, duration: 0.1, type: 'triangle', volume: 0.05, when: 0.09 }
            ]);
            break;
        case 'walk':
            playSequence([
                { frequency: 180, duration: 0.06, type: 'square', volume: 0.035, when: 0 },
                { frequency: 160, duration: 0.06, type: 'square', volume: 0.03, when: 0.08 }
            ]);
            break;
        case 'fly':
            playSequence([
                { frequency: 420, duration: 0.1, type: 'sine', volume: 0.035, when: 0 },
                { frequency: 620, duration: 0.14, type: 'sine', volume: 0.03, when: 0.08 }
            ]);
            break;
        case 'eat':
            playTone(760, 0.08, 'triangle', 0.035, 0);
            playTone(600, 0.08, 'triangle', 0.03, 0.1);
            break;
        case 'dance':
            playSequence([
                { frequency: 330, duration: 0.08, type: 'square', volume: 0.03, when: 0 },
                { frequency: 392, duration: 0.08, type: 'square', volume: 0.03, when: 0.1 },
                { frequency: 494, duration: 0.08, type: 'square', volume: 0.03, when: 0.2 }
            ]);
            break;
        case 'jump':
            playSequence([
                { frequency: 280, duration: 0.08, type: 'sine', volume: 0.035, when: 0 },
                { frequency: 560, duration: 0.1, type: 'sine', volume: 0.03, when: 0.1 }
            ]);
            break;
        case 'angry':
            playTone(120, 0.22, 'sawtooth', 0.04, 0);
            break;
        case 'sitting':
            playTone(240, 0.12, 'triangle', 0.03, 0);
            break;
        case 'shouting':
            playTone(820, 0.12, 'sawtooth', 0.04, 0);
            playTone(700, 0.1, 'sawtooth', 0.03, 0.12);
            break;
        case 'boxing':
            playSequence([
                { frequency: 150, duration: 0.07, type: 'square', volume: 0.04, when: 0 },
                { frequency: 130, duration: 0.07, type: 'square', volume: 0.04, when: 0.12 },
                { frequency: 110, duration: 0.08, type: 'square', volume: 0.04, when: 0.24 }
            ]);
            break;
        case 'laugh':
            playSequence([
                { frequency: 520, duration: 0.07, type: 'triangle', volume: 0.035, when: 0 },
                { frequency: 620, duration: 0.07, type: 'triangle', volume: 0.035, when: 0.09 },
                { frequency: 740, duration: 0.08, type: 'triangle', volume: 0.03, when: 0.18 }
            ]);
            break;
        case 'resize':
            playTone(700, 0.06, 'sine', 0.025, 0);
            break;
        case 'reset':
            playSequence([
                { frequency: 400, duration: 0.07, type: 'sine', volume: 0.03, when: 0 },
                { frequency: 260, duration: 0.1, type: 'sine', volume: 0.03, when: 0.08 }
            ]);
            break;
        default:
            break;
    }
}

function toggleSound() {
    soundState.enabled = !soundState.enabled;
    btnSound.textContent = soundState.enabled ? '🔊 Sound On' : '🔇 Sound Off';
}

// Create robot SVG
function createRobotSVG(color) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', `robot ${color}`);

    // Head
    const head = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('r', '20');
    head.setAttribute('fill', 'var(--robot-primary)');
    head.setAttribute('stroke', 'var(--robot-secondary)');
    head.setAttribute('stroke-width', '2');

    // Left Eye
    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '48');
    leftEye.setAttribute('cy', '25');
    leftEye.setAttribute('r', '3');
    leftEye.setAttribute('fill', '#000');

    // Right Eye
    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '62');
    rightEye.setAttribute('cy', '25');
    rightEye.setAttribute('r', '3');
    rightEye.setAttribute('fill', '#000');

    // Mouth
    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 35 Q 55 38 60 35');
    mouth.dataset.baseMouth = 'M 50 35 Q 55 38 60 35';
    mouth.dataset.openMouth = 'M 50 34 Q 55 46 60 34';
    mouth.setAttribute('stroke', '#000');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '37');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    // Body
    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '40');
    body.setAttribute('y', '55');
    body.setAttribute('width', '30');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '5');
    body.setAttribute('fill', 'var(--robot-primary)');
    body.setAttribute('stroke', 'var(--robot-secondary)');
    body.setAttribute('stroke-width', '2');

    // Buttons on body
    const button1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    button1.setAttribute('cx', '50');
    button1.setAttribute('cy', '65');
    button1.setAttribute('r', '2');
    button1.setAttribute('fill', 'var(--robot-secondary)');

    const button2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    button2.setAttribute('cx', '60');
    button2.setAttribute('cy', '65');
    button2.setAttribute('r', '2');
    button2.setAttribute('fill', 'var(--robot-secondary)');

    const button3 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    button3.setAttribute('cx', '50');
    button3.setAttribute('cy', '80');
    button3.setAttribute('r', '2');
    button3.setAttribute('fill', 'var(--robot-secondary)');

    const button4 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    button4.setAttribute('cx', '60');
    button4.setAttribute('cy', '80');
    button4.setAttribute('r', '2');
    button4.setAttribute('fill', 'var(--robot-secondary)');

    // Left Arm
    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '60');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '12');
    leftArm.setAttribute('rx', '6');
    leftArm.setAttribute('fill', 'var(--robot-primary)');
    leftArm.setAttribute('stroke', 'var(--robot-secondary)');
    leftArm.setAttribute('stroke-width', '2');

    // Right Arm
    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '60');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '12');
    rightArm.setAttribute('rx', '6');
    rightArm.setAttribute('fill', 'var(--robot-primary)');
    rightArm.setAttribute('stroke', 'var(--robot-secondary)');
    rightArm.setAttribute('stroke-width', '2');

    // Arms group
    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '66');
    leftGlove.setAttribute('r', '5');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '66');
    rightGlove.setAttribute('r', '5');
    rightGlove.setAttribute('fill', '#8c8c8c');

    // Left Leg
    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '45');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '10');
    leftLeg.setAttribute('height', '40');
    leftLeg.setAttribute('rx', '5');
    leftLeg.setAttribute('fill', 'var(--robot-primary)');
    leftLeg.setAttribute('stroke', 'var(--robot-secondary)');
    leftLeg.setAttribute('stroke-width', '2');

    // Right Leg
    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '55');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '10');
    rightLeg.setAttribute('height', '40');
    rightLeg.setAttribute('rx', '5');
    rightLeg.setAttribute('fill', 'var(--robot-primary)');
    rightLeg.setAttribute('stroke', 'var(--robot-secondary)');
    rightLeg.setAttribute('stroke-width', '2');

    // Legs group
    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    // Left Foot
    const leftFoot = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftFoot.setAttribute('x', '42');
    leftFoot.setAttribute('y', '142');
    leftFoot.setAttribute('width', '16');
    leftFoot.setAttribute('height', '8');
    leftFoot.setAttribute('rx', '4');
    leftFoot.setAttribute('fill', 'var(--robot-secondary)');

    // Right Foot
    const rightFoot = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightFoot.setAttribute('x', '52');
    rightFoot.setAttribute('y', '142');
    rightFoot.setAttribute('width', '16');
    rightFoot.setAttribute('height', '8');
    rightFoot.setAttribute('rx', '4');
    rightFoot.setAttribute('fill', 'var(--robot-secondary)');

    // Assemble SVG
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(button1);
    svg.appendChild(button2);
    svg.appendChild(button3);
    svg.appendChild(button4);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);
    svg.appendChild(leftFoot);
    svg.appendChild(rightFoot);

    return svg;
}

function createHelloKittySVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot kitty');

    const leftEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    leftEar.setAttribute('points', '36,20 46,3 52,24');
    leftEar.setAttribute('fill', '#fff');
    leftEar.setAttribute('stroke', '#222');
    leftEar.setAttribute('stroke-width', '2');

    const rightEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    rightEar.setAttribute('points', '58,24 64,3 74,20');
    rightEar.setAttribute('fill', '#fff');
    rightEar.setAttribute('stroke', '#222');
    rightEar.setAttribute('stroke-width', '2');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '23');
    head.setAttribute('ry', '20');
    head.setAttribute('fill', '#fff');
    head.setAttribute('stroke', '#222');
    head.setAttribute('stroke-width', '2');

    const bowLeft = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bowLeft.setAttribute('cx', '73');
    bowLeft.setAttribute('cy', '16');
    bowLeft.setAttribute('r', '5');
    bowLeft.setAttribute('fill', '#ff5ca8');

    const bowRight = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bowRight.setAttribute('cx', '81');
    bowRight.setAttribute('cy', '16');
    bowRight.setAttribute('r', '5');
    bowRight.setAttribute('fill', '#ff5ca8');

    const bowCenter = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bowCenter.setAttribute('cx', '77');
    bowCenter.setAttribute('cy', '16');
    bowCenter.setAttribute('r', '3.2');
    bowCenter.setAttribute('fill', '#e93d93');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '47');
    leftEye.setAttribute('cy', '30');
    leftEye.setAttribute('rx', '2.4');
    leftEye.setAttribute('ry', '3.6');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '63');
    rightEye.setAttribute('cy', '30');
    rightEye.setAttribute('rx', '2.4');
    rightEye.setAttribute('ry', '3.6');
    rightEye.setAttribute('fill', '#000');

    const nose = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    nose.setAttribute('cx', '55');
    nose.setAttribute('cy', '34');
    nose.setAttribute('rx', '3.3');
    nose.setAttribute('ry', '2.4');
    nose.setAttribute('fill', '#ffdb3a');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 51 39 Q 55 42 59 39');
    mouth.dataset.baseMouth = 'M 51 39 Q 55 42 59 39';
    mouth.dataset.openMouth = 'M 50 38 Q 55 49 60 38';
    mouth.setAttribute('stroke', '#222');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '38');
    body.setAttribute('rx', '7');
    body.setAttribute('fill', '#ff75b9');
    body.setAttribute('stroke', '#8a1f56');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#fff');
    leftArm.setAttribute('stroke', '#222');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#fff');
    rightArm.setAttribute('stroke', '#222');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '5');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '5');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '45');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '9');
    leftLeg.setAttribute('height', '38');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#fff');
    leftLeg.setAttribute('stroke', '#222');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '9');
    rightLeg.setAttribute('height', '38');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#fff');
    rightLeg.setAttribute('stroke', '#222');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(leftEar);
    svg.appendChild(rightEar);
    svg.appendChild(head);
    svg.appendChild(bowLeft);
    svg.appendChild(bowRight);
    svg.appendChild(bowCenter);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(nose);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createKuromiSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot kuromi');

    const hoodLeft = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    hoodLeft.setAttribute('points', '34,22 18,4 44,16');
    hoodLeft.setAttribute('fill', '#1e1e1e');

    const hoodRight = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    hoodRight.setAttribute('points', '66,16 92,4 76,22');
    hoodRight.setAttribute('fill', '#1e1e1e');

    const hood = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    hood.setAttribute('cx', '55');
    hood.setAttribute('cy', '30');
    hood.setAttribute('rx', '25');
    hood.setAttribute('ry', '21');
    hood.setAttribute('fill', '#1e1e1e');

    const face = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    face.setAttribute('cx', '55');
    face.setAttribute('cy', '33');
    face.setAttribute('rx', '17');
    face.setAttribute('ry', '14');
    face.setAttribute('fill', '#f9f2ff');

    const skull = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    skull.setAttribute('cx', '55');
    skull.setAttribute('cy', '18');
    skull.setAttribute('r', '4');
    skull.setAttribute('fill', '#ff79c6');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '32');
    leftEye.setAttribute('rx', '2.2');
    leftEye.setAttribute('ry', '3.2');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '32');
    rightEye.setAttribute('rx', '2.2');
    rightEye.setAttribute('ry', '3.2');
    rightEye.setAttribute('fill', '#000');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 51 38 Q 55 41 59 38');
    mouth.dataset.baseMouth = 'M 51 38 Q 55 41 59 38';
    mouth.dataset.openMouth = 'M 50 37 Q 55 47 60 37';
    mouth.setAttribute('stroke', '#000');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '39');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#2e2e2e');
    body.setAttribute('stroke', '#a855f7');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#f9f2ff');
    leftArm.setAttribute('stroke', '#2b2b2b');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#f9f2ff');
    rightArm.setAttribute('stroke', '#2b2b2b');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '5');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '5');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '45');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '9');
    leftLeg.setAttribute('height', '38');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#f9f2ff');
    leftLeg.setAttribute('stroke', '#2b2b2b');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '9');
    rightLeg.setAttribute('height', '38');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#f9f2ff');
    rightLeg.setAttribute('stroke', '#2b2b2b');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(hoodLeft);
    svg.appendChild(hoodRight);
    svg.appendChild(hood);
    svg.appendChild(face);
    svg.appendChild(skull);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createTomSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot tom');

    const leftEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    leftEar.setAttribute('points', '36,22 44,4 52,22');
    leftEar.setAttribute('fill', '#9aa4b3');
    leftEar.setAttribute('stroke', '#3d4653');
    leftEar.setAttribute('stroke-width', '2');

    const rightEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    rightEar.setAttribute('points', '58,22 66,4 74,22');
    rightEar.setAttribute('fill', '#9aa4b3');
    rightEar.setAttribute('stroke', '#3d4653');
    rightEar.setAttribute('stroke-width', '2');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '23');
    head.setAttribute('ry', '20');
    head.setAttribute('fill', '#8f9cad');
    head.setAttribute('stroke', '#3d4653');
    head.setAttribute('stroke-width', '2');

    const snout = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    snout.setAttribute('cx', '55');
    snout.setAttribute('cy', '35');
    snout.setAttribute('rx', '12');
    snout.setAttribute('ry', '8');
    snout.setAttribute('fill', '#f3f4f6');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '29');
    leftEye.setAttribute('rx', '2.2');
    leftEye.setAttribute('ry', '3.3');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '29');
    rightEye.setAttribute('rx', '2.2');
    rightEye.setAttribute('ry', '3.3');
    rightEye.setAttribute('fill', '#000');

    const nose = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    nose.setAttribute('cx', '55');
    nose.setAttribute('cy', '34');
    nose.setAttribute('rx', '3');
    nose.setAttribute('ry', '2.2');
    nose.setAttribute('fill', '#f287b9');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 42 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 42 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 49 61 38';
    mouth.setAttribute('stroke', '#222');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#7d8a9b');
    body.setAttribute('stroke', '#3d4653');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#8f9cad');
    leftArm.setAttribute('stroke', '#3d4653');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#8f9cad');
    rightArm.setAttribute('stroke', '#3d4653');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '5');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '5');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '45');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '9');
    leftLeg.setAttribute('height', '38');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#8f9cad');
    leftLeg.setAttribute('stroke', '#3d4653');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '9');
    rightLeg.setAttribute('height', '38');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#8f9cad');
    rightLeg.setAttribute('stroke', '#3d4653');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(leftEar);
    svg.appendChild(rightEar);
    svg.appendChild(head);
    svg.appendChild(snout);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(nose);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createJerrySVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot jerry');

    const leftEar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEar.setAttribute('cx', '42');
    leftEar.setAttribute('cy', '20');
    leftEar.setAttribute('r', '10');
    leftEar.setAttribute('fill', '#b57a4a');
    leftEar.setAttribute('stroke', '#6e4123');
    leftEar.setAttribute('stroke-width', '2');

    const rightEar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEar.setAttribute('cx', '68');
    rightEar.setAttribute('cy', '20');
    rightEar.setAttribute('r', '10');
    rightEar.setAttribute('fill', '#b57a4a');
    rightEar.setAttribute('stroke', '#6e4123');
    rightEar.setAttribute('stroke-width', '2');

    const leftInnerEar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftInnerEar.setAttribute('cx', '42');
    leftInnerEar.setAttribute('cy', '20');
    leftInnerEar.setAttribute('r', '5');
    leftInnerEar.setAttribute('fill', '#efb1b8');

    const rightInnerEar = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightInnerEar.setAttribute('cx', '68');
    rightInnerEar.setAttribute('cy', '20');
    rightInnerEar.setAttribute('r', '5');
    rightInnerEar.setAttribute('fill', '#efb1b8');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '33');
    head.setAttribute('rx', '18');
    head.setAttribute('ry', '16');
    head.setAttribute('fill', '#a5673b');
    head.setAttribute('stroke', '#6e4123');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '50');
    leftEye.setAttribute('cy', '31');
    leftEye.setAttribute('rx', '2.1');
    leftEye.setAttribute('ry', '3.1');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '60');
    rightEye.setAttribute('cy', '31');
    rightEye.setAttribute('rx', '2.1');
    rightEye.setAttribute('ry', '3.1');
    rightEye.setAttribute('fill', '#000');

    const nose = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    nose.setAttribute('cx', '55');
    nose.setAttribute('cy', '35');
    nose.setAttribute('rx', '2.6');
    nose.setAttribute('ry', '2');
    nose.setAttribute('fill', '#4a2a14');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 40 Q 55 43 60 40');
    mouth.dataset.baseMouth = 'M 50 40 Q 55 43 60 40';
    mouth.dataset.openMouth = 'M 49 39 Q 55 49 61 39';
    mouth.setAttribute('stroke', '#2d1a0d');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '41');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '41');
    body.setAttribute('y', '56');
    body.setAttribute('width', '28');
    body.setAttribute('height', '38');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#a5673b');
    body.setAttribute('stroke', '#6e4123');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '22');
    leftArm.setAttribute('y', '63');
    leftArm.setAttribute('width', '18');
    leftArm.setAttribute('height', '9');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#a5673b');
    leftArm.setAttribute('stroke', '#6e4123');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '63');
    rightArm.setAttribute('width', '18');
    rightArm.setAttribute('height', '9');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#a5673b');
    rightArm.setAttribute('stroke', '#6e4123');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '46');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '8');
    leftLeg.setAttribute('height', '36');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#a5673b');
    leftLeg.setAttribute('stroke', '#6e4123');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '8');
    rightLeg.setAttribute('height', '36');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#a5673b');
    rightLeg.setAttribute('stroke', '#6e4123');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(leftEar);
    svg.appendChild(rightEar);
    svg.appendChild(leftInnerEar);
    svg.appendChild(rightInnerEar);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(nose);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createSpiderHeroSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot spider-hero');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '22');
    head.setAttribute('ry', '20');
    head.setAttribute('fill', '#cf1f2e');
    head.setAttribute('stroke', '#102a54');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '29');
    leftEye.setAttribute('rx', '4.3');
    leftEye.setAttribute('ry', '3');
    leftEye.setAttribute('fill', '#fff');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '29');
    rightEye.setAttribute('rx', '4.3');
    rightEye.setAttribute('ry', '3');
    rightEye.setAttribute('fill', '#fff');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 41 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 41 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 48 61 38';
    mouth.setAttribute('stroke', '#0f1933');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '7');
    body.setAttribute('fill', '#1f4d9f');
    body.setAttribute('stroke', '#0f2a54');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#cf1f2e');
    leftArm.setAttribute('stroke', '#0f2a54');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#cf1f2e');
    rightArm.setAttribute('stroke', '#0f2a54');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '46');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '8');
    leftLeg.setAttribute('height', '36');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#1f4d9f');
    leftLeg.setAttribute('stroke', '#0f2a54');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '8');
    rightLeg.setAttribute('height', '36');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#1f4d9f');
    rightLeg.setAttribute('stroke', '#0f2a54');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createGreenGiantSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot green-giant');

    const hair = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hair.setAttribute('d', 'M 35 24 Q 55 4 75 24 L 75 29 Q 55 20 35 29 Z');
    hair.setAttribute('fill', '#1e1e1e');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    head.setAttribute('x', '35');
    head.setAttribute('y', '20');
    head.setAttribute('width', '40');
    head.setAttribute('height', '24');
    head.setAttribute('rx', '5');
    head.setAttribute('fill', '#53b54a');
    head.setAttribute('stroke', '#246e26');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '48');
    leftEye.setAttribute('cy', '31');
    leftEye.setAttribute('r', '2.6');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '62');
    rightEye.setAttribute('cy', '31');
    rightEye.setAttribute('r', '2.6');
    rightEye.setAttribute('fill', '#000');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 49 38 Q 55 42 61 38');
    mouth.dataset.baseMouth = 'M 49 38 Q 55 42 61 38';
    mouth.dataset.openMouth = 'M 48 37 Q 55 49 62 37';
    mouth.setAttribute('stroke', '#1c351a');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '36');
    body.setAttribute('y', '52');
    body.setAttribute('width', '38');
    body.setAttribute('height', '44');
    body.setAttribute('rx', '7');
    body.setAttribute('fill', '#48a941');
    body.setAttribute('stroke', '#246e26');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '17');
    leftArm.setAttribute('y', '60');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '12');
    leftArm.setAttribute('rx', '6');
    leftArm.setAttribute('fill', '#53b54a');
    leftArm.setAttribute('stroke', '#246e26');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '73');
    rightArm.setAttribute('y', '60');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '12');
    rightArm.setAttribute('rx', '6');
    rightArm.setAttribute('fill', '#53b54a');
    rightArm.setAttribute('stroke', '#246e26');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '20');
    leftGlove.setAttribute('cy', '66');
    leftGlove.setAttribute('r', '5.5');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '90');
    rightGlove.setAttribute('cy', '66');
    rightGlove.setAttribute('r', '5.5');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '44');
    leftLeg.setAttribute('y', '98');
    leftLeg.setAttribute('width', '10');
    leftLeg.setAttribute('height', '40');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#4b2d74');
    leftLeg.setAttribute('stroke', '#2b1a45');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '98');
    rightLeg.setAttribute('width', '10');
    rightLeg.setAttribute('height', '40');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#4b2d74');
    rightLeg.setAttribute('stroke', '#2b1a45');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(hair);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createDarkKnightSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot dark-knight');

    const leftEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    leftEar.setAttribute('points', '42,20 46,5 51,20');
    leftEar.setAttribute('fill', '#1d2430');

    const rightEar = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    rightEar.setAttribute('points', '59,20 64,5 68,20');
    rightEar.setAttribute('fill', '#1d2430');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '21');
    head.setAttribute('ry', '18');
    head.setAttribute('fill', '#2a3242');
    head.setAttribute('stroke', '#121821');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '29');
    leftEye.setAttribute('rx', '3.8');
    leftEye.setAttribute('ry', '2.2');
    leftEye.setAttribute('fill', '#ffd54f');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '29');
    rightEye.setAttribute('rx', '3.8');
    rightEye.setAttribute('ry', '2.2');
    rightEye.setAttribute('fill', '#ffd54f');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 41 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 41 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 48 61 38';
    mouth.setAttribute('stroke', '#d9d9d9');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '7');
    body.setAttribute('fill', '#232c3b');
    body.setAttribute('stroke', '#121821');
    body.setAttribute('stroke-width', '2');

    const emblem = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    emblem.setAttribute('d', 'M 47 73 L 50 70 L 53 73 L 55 70 L 57 73 L 60 70 L 63 73 L 55 78 Z');
    emblem.setAttribute('fill', '#ffd54f');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#2a3242');
    leftArm.setAttribute('stroke', '#121821');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#2a3242');
    rightArm.setAttribute('stroke', '#121821');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '46');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '8');
    leftLeg.setAttribute('height', '36');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#2a3242');
    leftLeg.setAttribute('stroke', '#121821');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '8');
    rightLeg.setAttribute('height', '36');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#2a3242');
    rightLeg.setAttribute('stroke', '#121821');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(leftEar);
    svg.appendChild(rightEar);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(emblem);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createUnicornSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot unicorn');

    const horn = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    horn.setAttribute('points', '55,4 61,19 49,19');
    horn.setAttribute('fill', '#f5d547');
    horn.setAttribute('stroke', '#b8961f');
    horn.setAttribute('stroke-width', '1.5');

    const mane = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mane.setAttribute('d', 'M 34 34 Q 30 20 42 14 Q 52 20 46 36 Z');
    mane.setAttribute('fill', '#ff7cc8');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '22');
    head.setAttribute('ry', '20');
    head.setAttribute('fill', '#ffffff');
    head.setAttribute('stroke', '#8a8a8a');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '28');
    leftEye.setAttribute('r', '2.7');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '28');
    rightEye.setAttribute('r', '2.7');
    rightEye.setAttribute('fill', '#000');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 42 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 42 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 49 61 38';
    mouth.setAttribute('stroke', '#555');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#fff');
    body.setAttribute('stroke', '#8a8a8a');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#fff');
    leftArm.setAttribute('stroke', '#8a8a8a');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#fff');
    rightArm.setAttribute('stroke', '#8a8a8a');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '46');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '8');
    leftLeg.setAttribute('height', '36');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#fff');
    leftLeg.setAttribute('stroke', '#8a8a8a');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '8');
    rightLeg.setAttribute('height', '36');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#fff');
    rightLeg.setAttribute('stroke', '#8a8a8a');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(horn);
    svg.appendChild(mane);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createLongHairPrincessSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot long-hair-princess');

    const crown = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    crown.setAttribute('points', '45,14 50,8 55,14 60,8 65,14 65,20 45,20');
    crown.setAttribute('fill', '#f5d547');
    crown.setAttribute('stroke', '#b8961f');
    crown.setAttribute('stroke-width', '1.2');

    const hair = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hair.setAttribute('d', 'M 34 24 Q 55 6 76 24 L 72 62 Q 55 70 38 62 Z');
    hair.setAttribute('fill', '#f1c13d');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '20');
    head.setAttribute('ry', '17');
    head.setAttribute('fill', '#f6d2b8');
    head.setAttribute('stroke', '#b47f5f');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '29');
    leftEye.setAttribute('r', '2.4');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '29');
    rightEye.setAttribute('r', '2.4');
    rightEye.setAttribute('fill', '#000');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 42 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 42 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 49 61 38';
    mouth.setAttribute('stroke', '#7a4b5a');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '40');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#b67be1');
    body.setAttribute('stroke', '#73459d');
    body.setAttribute('stroke-width', '2');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#f6d2b8');
    leftArm.setAttribute('stroke', '#b47f5f');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#f6d2b8');
    rightArm.setAttribute('stroke', '#b47f5f');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '46');
    leftLeg.setAttribute('y', '100');
    leftLeg.setAttribute('width', '8');
    leftLeg.setAttribute('height', '36');
    leftLeg.setAttribute('rx', '4');
    leftLeg.setAttribute('fill', '#b67be1');
    leftLeg.setAttribute('stroke', '#73459d');
    leftLeg.setAttribute('stroke-width', '2');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '100');
    rightLeg.setAttribute('width', '8');
    rightLeg.setAttribute('height', '36');
    rightLeg.setAttribute('rx', '4');
    rightLeg.setAttribute('fill', '#b67be1');
    rightLeg.setAttribute('stroke', '#73459d');
    rightLeg.setAttribute('stroke-width', '2');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(crown);
    svg.appendChild(hair);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function createMermaidPrincessSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 110 160');
    svg.setAttribute('class', 'robot mermaid-princess');

    const hair = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hair.setAttribute('d', 'M 34 26 Q 42 8 56 12 Q 69 9 76 24 L 72 48 Q 56 56 38 48 Z');
    hair.setAttribute('fill', '#e74a4a');

    const head = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    head.setAttribute('cx', '55');
    head.setAttribute('cy', '30');
    head.setAttribute('rx', '20');
    head.setAttribute('ry', '17');
    head.setAttribute('fill', '#f6d2b8');
    head.setAttribute('stroke', '#b47f5f');
    head.setAttribute('stroke-width', '2');

    const leftEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftEye.setAttribute('class', 'eye');
    leftEye.setAttribute('cx', '49');
    leftEye.setAttribute('cy', '29');
    leftEye.setAttribute('r', '2.4');
    leftEye.setAttribute('fill', '#000');

    const rightEye = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightEye.setAttribute('class', 'eye');
    rightEye.setAttribute('cx', '61');
    rightEye.setAttribute('cy', '29');
    rightEye.setAttribute('r', '2.4');
    rightEye.setAttribute('fill', '#000');

    const mouth = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    mouth.setAttribute('class', 'mouth');
    mouth.setAttribute('d', 'M 50 39 Q 55 42 60 39');
    mouth.dataset.baseMouth = 'M 50 39 Q 55 42 60 39';
    mouth.dataset.openMouth = 'M 49 38 Q 55 49 61 38';
    mouth.setAttribute('stroke', '#7a4b5a');
    mouth.setAttribute('stroke-width', '2');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');

    const teeth = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    teeth.setAttribute('class', 'teeth');
    teeth.setAttribute('x', '51');
    teeth.setAttribute('y', '40');
    teeth.setAttribute('width', '8');
    teeth.setAttribute('height', '4');
    teeth.setAttribute('rx', '1.2');
    teeth.setAttribute('fill', '#ffffff');
    teeth.setAttribute('stroke', '#222');
    teeth.setAttribute('stroke-width', '0.8');

    const body = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    body.setAttribute('x', '39');
    body.setAttribute('y', '56');
    body.setAttribute('width', '32');
    body.setAttribute('height', '32');
    body.setAttribute('rx', '8');
    body.setAttribute('fill', '#5cbfba');
    body.setAttribute('stroke', '#2c7c78');
    body.setAttribute('stroke-width', '2');

    const tailTop = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tailTop.setAttribute('d', 'M 43 88 Q 55 100 67 88 L 63 120 Q 55 132 47 120 Z');
    tailTop.setAttribute('fill', '#4eb3ad');
    tailTop.setAttribute('stroke', '#2c7c78');
    tailTop.setAttribute('stroke-width', '2');

    const tailFinLeft = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tailFinLeft.setAttribute('d', 'M 46 120 Q 38 136 50 142 Q 53 132 54 122 Z');
    tailFinLeft.setAttribute('fill', '#7ad7d1');

    const tailFinRight = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tailFinRight.setAttribute('d', 'M 64 120 Q 72 136 60 142 Q 57 132 56 122 Z');
    tailFinRight.setAttribute('fill', '#7ad7d1');

    const leftArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftArm.setAttribute('class', 'arm-left');
    leftArm.setAttribute('x', '20');
    leftArm.setAttribute('y', '62');
    leftArm.setAttribute('width', '20');
    leftArm.setAttribute('height', '10');
    leftArm.setAttribute('rx', '5');
    leftArm.setAttribute('fill', '#f6d2b8');
    leftArm.setAttribute('stroke', '#b47f5f');
    leftArm.setAttribute('stroke-width', '2');

    const rightArm = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightArm.setAttribute('class', 'arm-right');
    rightArm.setAttribute('x', '70');
    rightArm.setAttribute('y', '62');
    rightArm.setAttribute('width', '20');
    rightArm.setAttribute('height', '10');
    rightArm.setAttribute('rx', '5');
    rightArm.setAttribute('fill', '#f6d2b8');
    rightArm.setAttribute('stroke', '#b47f5f');
    rightArm.setAttribute('stroke-width', '2');

    const arms = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    arms.setAttribute('class', 'arms');
    arms.appendChild(leftArm);
    arms.appendChild(rightArm);

    const leftGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    leftGlove.setAttribute('class', 'glove glove-left');
    leftGlove.setAttribute('cx', '22');
    leftGlove.setAttribute('cy', '67');
    leftGlove.setAttribute('r', '4.8');
    leftGlove.setAttribute('fill', '#8c8c8c');

    const rightGlove = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    rightGlove.setAttribute('class', 'glove glove-right');
    rightGlove.setAttribute('cx', '88');
    rightGlove.setAttribute('cy', '67');
    rightGlove.setAttribute('r', '4.8');
    rightGlove.setAttribute('fill', '#8c8c8c');

    const leftLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    leftLeg.setAttribute('x', '50');
    leftLeg.setAttribute('y', '108');
    leftLeg.setAttribute('width', '4');
    leftLeg.setAttribute('height', '26');
    leftLeg.setAttribute('rx', '2');
    leftLeg.setAttribute('fill', '#4eb3ad');
    leftLeg.setAttribute('stroke', '#2c7c78');
    leftLeg.setAttribute('stroke-width', '1.5');

    const rightLeg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rightLeg.setAttribute('x', '56');
    rightLeg.setAttribute('y', '108');
    rightLeg.setAttribute('width', '4');
    rightLeg.setAttribute('height', '26');
    rightLeg.setAttribute('rx', '2');
    rightLeg.setAttribute('fill', '#4eb3ad');
    rightLeg.setAttribute('stroke', '#2c7c78');
    rightLeg.setAttribute('stroke-width', '1.5');

    const legs = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    legs.setAttribute('class', 'legs');
    legs.appendChild(leftLeg);
    legs.appendChild(rightLeg);

    svg.appendChild(hair);
    svg.appendChild(head);
    svg.appendChild(leftEye);
    svg.appendChild(rightEye);
    svg.appendChild(mouth);
    svg.appendChild(teeth);
    svg.appendChild(body);
    svg.appendChild(tailTop);
    svg.appendChild(tailFinLeft);
    svg.appendChild(tailFinRight);
    svg.appendChild(arms);
    svg.appendChild(leftGlove);
    svg.appendChild(rightGlove);
    svg.appendChild(legs);

    return svg;
}

function drawHelloKitty() {
    playActionSound('create');
    canvas.innerHTML = '';
    const kittySVG = createHelloKittySVG();
    canvas.appendChild(kittySVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'hello-kitty';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();

    enableActionButtons();
    updateStatus('Hello Kitty created!');
}

function drawKuromi() {
    playActionSound('create');
    canvas.innerHTML = '';
    const kuromiSVG = createKuromiSVG();
    canvas.appendChild(kuromiSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'kuromi';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();

    enableActionButtons();
    updateStatus('Kuromi created!');
}

function drawTom() {
    playActionSound('create');
    canvas.innerHTML = '';
    const tomSVG = createTomSVG();
    canvas.appendChild(tomSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'tom';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();

    enableActionButtons();
    updateStatus('Tom created!');
}

function drawJerry() {
    playActionSound('create');
    canvas.innerHTML = '';
    const jerrySVG = createJerrySVG();
    canvas.appendChild(jerrySVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'jerry';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();

    enableActionButtons();
    updateStatus('Jerry created!');
}

function drawSpiderHero() {
    playActionSound('create');
    canvas.innerHTML = '';
    const spiderHeroSVG = createSpiderHeroSVG();
    canvas.appendChild(spiderHeroSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'spider-hero';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Spider hero created!');
}

function drawGreenGiant() {
    playActionSound('create');
    canvas.innerHTML = '';
    const greenGiantSVG = createGreenGiantSVG();
    canvas.appendChild(greenGiantSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'green-giant';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Green giant created!');
}

function drawDarkKnight() {
    playActionSound('create');
    canvas.innerHTML = '';
    const darkKnightSVG = createDarkKnightSVG();
    canvas.appendChild(darkKnightSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'dark-knight';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Dark knight created!');
}

function drawUnicorn() {
    playActionSound('create');
    canvas.innerHTML = '';
    const unicornSVG = createUnicornSVG();
    canvas.appendChild(unicornSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'unicorn';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Unicorn created!');
}

function drawLongHairPrincess() {
    playActionSound('create');
    canvas.innerHTML = '';
    const princessSVG = createLongHairPrincessSVG();
    canvas.appendChild(princessSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'long-hair-princess';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Long-hair princess created!');
}

function drawMermaidPrincess() {
    playActionSound('create');
    canvas.innerHTML = '';
    const mermaidSVG = createMermaidPrincessSVG();
    canvas.appendChild(mermaidSVG);

    robotState.exists = true;
    robotState.color = null;
    robotState.character = 'mermaid-princess';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();
    enableActionButtons();
    updateStatus('Mermaid princess created!');
}

// Draw robot
function drawRobot(color) {
    playActionSound('create');
    canvas.innerHTML = '';
    const robotSVG = createRobotSVG(color);
    canvas.appendChild(robotSVG);

    robotState.exists = true;
    robotState.color = color;
    robotState.character = 'robot';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    applyRobotScale();

    enableActionButtons();
    updateStatus(`${color.charAt(0).toUpperCase() + color.slice(1)} robot created!`);
}

// Remove robot
function removeRobot() {
    canvas.innerHTML = '';
    robotState.exists = false;
    robotState.color = null;
    robotState.character = 'robot';
    robotState.x = 0;
    robotState.y = 0;
    robotState.scale = 1;
    robotState.currentAnimation = null;
    robotState.sittingOffsetY = 0;

    if (robotState.laughIntervalId) {
        clearInterval(robotState.laughIntervalId);
        robotState.laughIntervalId = null;
    }

    disableActionButtons();
    updateStatus('');
}

// Enable action buttons
function enableActionButtons() {
    actionButtons.forEach(btn => btn.disabled = false);
}

// Disable action buttons
function disableActionButtons() {
    actionButtons.forEach(btn => btn.disabled = true);
}

// Update status text
function updateStatus(text) {
    statusText.textContent = text;
}

function clearCanvasEffects() {
    const effects = canvas.querySelectorAll('.action-effect, .chair-effect');
    effects.forEach((effect) => effect.remove());
}

function spawnChair() {
    const existingChair = canvas.querySelector('.chair-effect');
    if (existingChair) return;

    const chair = document.createElement('div');
    chair.className = 'chair-effect';
    chair.style.left = `calc(50% + ${robotState.x}px)`;
    chair.style.top = `calc(66% + ${robotState.y}px)`;
    canvas.appendChild(chair);
}

function spawnCanvasEffect(type, label) {
    const effect = document.createElement('div');
    effect.className = `action-effect ${type}`;
    effect.textContent = label;
    canvas.appendChild(effect);

    setTimeout(() => {
        effect.remove();
    }, 1000);
}

// Clear animation
function clearAnimation() {
    if (!robotState.exists) return;
    const robot = canvas.querySelector('svg');
    if (!robot) return;

    robot.classList.remove('walk', 'walk-right', 'fly', 'eat', 'dance', 'jump', 'angry', 'sitting', 'shouting', 'boxing', 'laugh');
    clearCanvasEffects();

    if (robotState.sittingOffsetY !== 0) {
        moveRobot(0, -robotState.sittingOffsetY);
        robotState.sittingOffsetY = 0;
    }

    if (robotState.laughIntervalId) {
        clearInterval(robotState.laughIntervalId);
        robotState.laughIntervalId = null;
    }

    const eyes = robot.querySelectorAll('.eye');
    eyes.forEach((eye) => {
        eye.setAttribute('fill', '#000');
    });

    const mouth = robot.querySelector('.mouth');
    if (mouth) {
        const baseMouth = mouth.dataset.baseMouth || 'M 50 35 Q 55 38 60 35';
        mouth.setAttribute('d', baseMouth);
        mouth.setAttribute('fill', 'none');
    }

    const teeth = robot.querySelector('.teeth');
    if (teeth) {
        teeth.style.display = 'none';
    }

    robotState.currentAnimation = null;
}

// Move robot
function moveRobot(deltaX, deltaY) {
    robotState.x += deltaX;
    robotState.y += deltaY;

    const robot = canvas.querySelector('svg');
    robot.style.transform = `translate(${robotState.x}px, ${robotState.y}px)`;
}

function applyRobotScale() {
    if (!robotState.exists) return;
    const robot = canvas.querySelector('svg');
    if (!robot) return;

    robot.style.width = `${BASE_WIDTH * robotState.scale}px`;
    robot.style.height = `${BASE_HEIGHT * robotState.scale}px`;
}

function bigger() {
    if (!robotState.exists) return;
    robotState.scale = Math.min(MAX_SCALE, robotState.scale + SCALE_STEP);
    applyRobotScale();
    playActionSound('resize');
    updateStatus(`🔎 Size: ${Math.round(robotState.scale * 100)}%`);
}

function smaller() {
    if (!robotState.exists) return;
    robotState.scale = Math.max(MIN_SCALE, robotState.scale - SCALE_STEP);
    applyRobotScale();
    playActionSound('resize');
    updateStatus(`🔍 Size: ${Math.round(robotState.scale * 100)}%`);
}

// Walk left
function walkLeft() {
    clearAnimation();
    playActionSound('walk');
    const robot = canvas.querySelector('svg');
    robot.classList.add('walk');
    robotState.currentAnimation = 'walk';
    updateStatus('🚶 Robot is walking left...');

    // Simulate walking movement
    setTimeout(() => {
        moveRobot(-30, 0);
    }, 100);

    // Keep animation for 2 seconds
    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2000);
}

// Walk right
function walkRight() {
    clearAnimation();
    playActionSound('walk');
    const robot = canvas.querySelector('svg');
    robot.classList.add('walk-right');
    robotState.currentAnimation = 'walk-right';
    updateStatus('🚶 Robot is walking right...');

    // Simulate walking movement
    setTimeout(() => {
        moveRobot(30, 0);
    }, 100);

    // Keep animation for 2 seconds
    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2000);
}

// Fly up
function flyUp() {
    clearAnimation();
    playActionSound('fly');
    const robot = canvas.querySelector('svg');
    robot.classList.add('fly');
    robotState.currentAnimation = 'fly';
    updateStatus('✈️ Robot is flying up...');

    // Simulate flying movement
    setTimeout(() => {
        moveRobot(0, -40);
    }, 100);

    // Keep animation for 2 seconds
    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2000);
}

// Fall down
function fallDown() {
    clearAnimation();
    playActionSound('fly');
    const robot = canvas.querySelector('svg');
    robot.classList.add('fly');
    robotState.currentAnimation = 'fly';
    updateStatus('⬇️ Robot is falling down...');

    // Simulate falling movement
    setTimeout(() => {
        moveRobot(0, 40);
    }, 100);

    // Keep animation for 2 seconds
    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2000);
}

// Eat
function eat() {
    clearAnimation();
    playActionSound('eat');
    const robot = canvas.querySelector('svg');
    robot.classList.add('eat');
    robotState.currentAnimation = 'eat';
    updateStatus('🍽️ Robot is eating...');

    spawnCanvasEffect('food', '🍕');
    setTimeout(() => {
        spawnCanvasEffect('food', '🍎');
    }, 350);
    setTimeout(() => {
        spawnCanvasEffect('food', '🍪');
    }, 700);

    setTimeout(() => {
        clearAnimation();
        updateStatus('😋 Yum!');
        setTimeout(() => {
            updateStatus('');
        }, 500);
    }, 1500);
}

// Dance
function dance() {
    clearAnimation();
    playActionSound('dance');
    const robot = canvas.querySelector('svg');
    robot.classList.add('dance');
    robotState.currentAnimation = 'dance';
    updateStatus('💃 Robot is dancing!');

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 3200);
}

// Jump
function jump() {
    clearAnimation();
    playActionSound('jump');
    const robot = canvas.querySelector('svg');
    robot.classList.add('jump');
    robotState.currentAnimation = 'jump';
    updateStatus('🦘 Robot is jumping!');

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 1800);
}

// Angry
function angry() {
    clearAnimation();
    playActionSound('angry');
    const robot = canvas.querySelector('svg');
    robot.classList.add('angry');
    robotState.currentAnimation = 'angry';

    const eyes = robot.querySelectorAll('.eye');
    eyes.forEach((eye) => {
        eye.setAttribute('fill', '#e53935');
    });

    updateStatus('😡 Robot is angry...');

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2400);
}

// Sitting
function sitting() {
    clearAnimation();
    playActionSound('sitting');
    const robot = canvas.querySelector('svg');
    moveRobot(0, 18);
    robotState.sittingOffsetY = 18;
    spawnChair();
    robot.classList.add('sitting');
    robotState.currentAnimation = 'sitting';
    updateStatus('🪑 Robot is sitting on the chair.');

    setTimeout(() => {
        updateStatus('');
    }, 2200);
}

// Shouting
function shouting() {
    clearAnimation();
    playActionSound('shouting');
    const robot = canvas.querySelector('svg');
    robot.classList.add('shouting');
    robotState.currentAnimation = 'shouting';

    const mouth = robot.querySelector('.mouth');
    if (mouth) {
        mouth.setAttribute('d', 'M 49 33 Q 55 46 61 33');
    }

    spawnCanvasEffect('shout', 'AHH!');
    setTimeout(() => {
        spawnCanvasEffect('shout', 'HEY!');
    }, 300);
    setTimeout(() => {
        spawnCanvasEffect('shout', 'WOO!');
    }, 600);

    updateStatus('📢 ROBOT IS SHOUTING!');

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2200);
}

// Boxing
function boxing() {
    clearAnimation();
    playActionSound('boxing');
    const robot = canvas.querySelector('svg');
    robot.classList.add('boxing');
    robotState.currentAnimation = 'boxing';

    spawnCanvasEffect('shout', 'POW!');
    setTimeout(() => {
        spawnCanvasEffect('shout', 'BAM!');
    }, 300);
    setTimeout(() => {
        spawnCanvasEffect('shout', 'WHAM!');
    }, 620);

    updateStatus('🥊 Robot is boxing!');

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2400);
}

// Laugh
function laugh() {
    clearAnimation();
    playActionSound('laugh');
    const robot = canvas.querySelector('svg');
    robot.classList.add('laugh');
    robotState.currentAnimation = 'laugh';

    const mouth = robot.querySelector('.mouth');
    const teeth = robot.querySelector('.teeth');
    const baseMouth = mouth?.dataset.baseMouth || 'M 50 35 Q 55 38 60 35';
    const openMouth = mouth?.dataset.openMouth || 'M 50 34 Q 55 46 60 34';

    let isOpen = false;
    updateStatus('😂 Robot is laughing!');

    robotState.laughIntervalId = setInterval(() => {
        if (!mouth) return;

        isOpen = !isOpen;
        mouth.setAttribute('d', isOpen ? openMouth : baseMouth);
        mouth.setAttribute('fill', isOpen ? '#111' : 'none');

        if (teeth) {
            teeth.style.display = isOpen ? 'block' : 'none';
        }
    }, 220);

    setTimeout(() => {
        clearAnimation();
        updateStatus('');
    }, 2400);
}

// Reset robot
function resetRobot() {
    playActionSound('reset');
    clearAnimation();
    removeRobot();
    updateStatus('Robot reset!');
}

// Event Listeners
btnPink.addEventListener('click', () => drawRobot('pink'));
btnBlue.addEventListener('click', () => drawRobot('blue'));
btnKitty.addEventListener('click', drawHelloKitty);
btnKuromi.addEventListener('click', drawKuromi);
btnTom.addEventListener('click', drawTom);
btnJerry.addEventListener('click', drawJerry);
btnSpider.addEventListener('click', drawSpiderHero);
btnHulk.addEventListener('click', drawGreenGiant);
btnBat.addEventListener('click', drawDarkKnight);
btnUnicorn.addEventListener('click', drawUnicorn);
btnPrincess.addEventListener('click', drawLongHairPrincess);
btnMermaid.addEventListener('click', drawMermaidPrincess);

btnLeft.addEventListener('click', walkLeft);
btnRight.addEventListener('click', walkRight);
btnUp.addEventListener('click', flyUp);
btnDown.addEventListener('click', fallDown);
btnEat.addEventListener('click', eat);
btnDance.addEventListener('click', dance);
btnJump.addEventListener('click', jump);
btnAngry.addEventListener('click', angry);
btnSitting.addEventListener('click', sitting);
btnShouting.addEventListener('click', shouting);
btnBoxing.addEventListener('click', boxing);
btnLaugh.addEventListener('click', laugh);
btnBigger.addEventListener('click', bigger);
btnSmaller.addEventListener('click', smaller);
btnSound.addEventListener('click', toggleSound);
btnReset.addEventListener('click', resetRobot);

// Initialize - disable action buttons on page load
disableActionButtons();
