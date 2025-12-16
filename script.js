let audioContext;
let analyser;
let dataArray;
let mediaRecorder;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

/* -------------------- CANVAS RESPONSIVE -------------------- */
function resizeCanvas() {
  canvas.width = Math.min(window.innerWidth, 400);
  canvas.height = canvas.width;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

/* -------------------- START AUDIO -------------------- */
async function startAudio() {
  // 1️⃣ Access microphone
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  // 2️⃣ Audio context & analyser
  audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(stream);

  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.8;

  source.connect(analyser);
  dataArray = new Uint8Array(analyser.frequencyBinCount);

  // 3️⃣ Record audio in small chunks
  mediaRecorder = new MediaRecorder(stream);

  mediaRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      console.log("Audio chunk:", event.data);
      // 👉 Later: send this chunk to backend
    }
  };

  mediaRecorder.start(500); // 500ms chunks

  // 4️⃣ Start visualizer
  draw();
}

/* -------------------- DRAW VISUALIZER -------------------- */
function draw() {
  requestAnimationFrame(draw);

  analyser.getByteFrequencyData(dataArray);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = canvas.width / 4;
  const bars = dataArray.length;

  for (let i = 0; i < bars; i++) {
    const angle = (i / bars) * Math.PI * 2;
    const barHeight = dataArray[i] / 2;

    const x1 = centerX + Math.cos(angle) * radius;
    const y1 = centerY + Math.sin(angle) * radius;

    const x2 = centerX + Math.cos(angle) * (radius + barHeight);
    const y2 = centerY + Math.sin(angle) * (radius + barHeight);

    ctx.strokeStyle = "#00ffcc";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}
