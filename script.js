const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 4096;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        console.log(data);
        draw();
    }

    audioCtx.resume();
};



function getFrequencyRange(minFreq, maxFreq) { //returns avg value
    const sampleRate = audioCtx.sampleRate;
    const fftSize = analyzer.fftSize;

    const minIndex = Math.floor(minFreq * fftSize / sampleRate);
    const maxIndex = Math.ceil(maxFreq * fftSize / sampleRate);

    let sum = 0;
    let count = 0;

    for (let i = minIndex; i <= maxIndex; i++) {
        if (i >= data.length) continue;

        sum += data[i];
        count++;
    }

    return count ? sum / count : 0;
}






ctx.fillRect(0,0,50,100);
function draw() {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Extract frequency bands
    const subBass = getFrequencyRange(20, 60);
    const bass = getFrequencyRange(60, 250);
    const mids = getFrequencyRange(250, 2000);
    const highs = getFrequencyRange(2000, 8000);
    const brilliance = getFrequencyRange(8000, 20000);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

   
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20 + subBass * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20, 6, 63, 0.5)`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
ctx.lineWidth = 1;
ctx.stroke();
    

ctx.beginPath();
    ctx.arc(centerX, centerY, 20 + bass * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(20, 6, 63, 0.5)`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
ctx.lineWidth = 1;
ctx.stroke();

    
    const lineCount = 3;
    const sampleCount = 150;
    const signalHeight = 100;
    const lineSpacing = 30;

    for (let line = 0; line < lineCount; line++) {
        const layerOffset = (line - (lineCount - 1) / 2) * lineSpacing;

        ctx.beginPath();
        for (let sample = 0; sample < sampleCount; sample++) {
            const dataIndex = Math.min(
                data.length - 1,
                Math.floor(sample * data.length / sampleCount)
            );
            const waveform = new Uint8Array(analyzer.fftSize);

            analyzer.getByteTimeDomainData(waveform);

            const normalized = (waveform[dataIndex] - 128) / 128;
            const x = sample * canvas.width / (sampleCount - 1);
            const y = centerY + layerOffset + normalized * signalHeight;

            if (sample === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        const hue = 255;
        ctx.strokeStyle = `hsla(${hue}, 70%, 65%, 0.5)`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
    }

    
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10 + mids * 0.3, 0, Math.PI * 2);
    ctx.strokeStyle = "#0b602aa3";
    ctx.lineWidth = 2;
    ctx.stroke();

    
    ctx.fillStyle = "#d1e5ed";

    for (let i = 0; i < 10; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, highs / 50, 0, Math.PI * 2);
        ctx.fill();
    }

    
    ctx.strokeStyle = `rgba(236, 72, 153, ${brilliance / 255})`;
    ctx.lineWidth = 5;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(draw);
}
