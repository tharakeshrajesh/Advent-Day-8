const file = document.getElementById("file"); 
const audio = document.getElementById("audio"); 
const canvas = document.getElementById("canvas"); 
const ctx = canvas.getContext("2d"); 

let audioCtx; 
let analyzer; 
let data; 

let radius = 60;

file.onchange = () => { 
    if (!file.files.length) return; 

    audio.src = URL.createObjectURL(file.files[0]); 
};

audio.onplay = () => { 
    if (!audioCtx) { 
        audioCtx = new AudioContext(); 

        const source = audioCtx.createMediaElementSource(audio); 
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); 
        analyzer.connect(audioCtx.destination); 

        analyzer.fftSize = 128; 

        data = new Uint8Array(analyzer.frequencyBinCount); 

        ctx.translate(canvas.width /2, canvas.height / 2);
        draw();
    }

    audioCtx.resume();
};

function draw() {
    analyzer.getByteFrequencyData(data);

    const angleStep = (Math.PI * 2) / data.length;
    const barWidth = radius * angleStep * 0.8;
    const maxBar = Math.min(canvas.width, canvas.height) / 2 - radius;

    ctx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
    ctx.fillStyle = "#18af3e";

    for (let i = 0; i < data.length; i++) {
        const barHeight = (data[i] / 255) * maxBar;

        ctx.save();
        ctx.rotate(i * angleStep);
        ctx.fillRect(
            -barWidth / 2,
            radius,
            barWidth,
            barHeight
        );
        ctx.restore();
    }

    requestAnimationFrame(draw);
    
}

const frameTimes = [];
let fps = 0;

function updateFPS(now) {
  while (frameTimes.length && frameTimes[0] <= now - 1000) {
    frameTimes.shift();
  }

  frameTimes.push(now);
  fps = frameTimes.length;
  document.getElementById("fps").innerHTML = "FPS: " + fps;
  requestAnimationFrame(updateFPS);
}

requestAnimationFrame(updateFPS);