// Edit titles here. "file" must match the file name in your folder exactly.
const certificates = [
  { file: "CertificateOfCompletion_Career Essentials in Generative AI by Microsoft and LinkedIn.pdf", title: "Career Essentials in Generative AI" },
  { file: "CertificateOfCompletion_Generative AI The Evolution of Thoughtful Online Search.pdf", title: "Generative AI: The Evolution of Thoughtful Online Search" },
  { file: "CertificateOfCompletion_What Is Generative AI.pdf", title: "What Is Generative AI" },
  { file: "TechNov-24hoursHackthon.jpg", title: "TechNov 24-Hour Hackathon" },
  { file: "IGL_RJP_Participation Cert-49.pdf", title: "IGL RJP Participation" },
  { file: "certificate.pdf", title: "Certificate" },
  { file: "RaveendraK.pdf", title: "Raveendra K" }
];

const $ = id => document.getElementById(id);
const viewer = $("viewer"), stage = $("stage"), dark = $("dark");
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

// Returns an element showing page 1 of a certificate
async function preview(file, width) {
  const url = encodeURIComponent(file);
  if (!file.toLowerCase().endsWith(".pdf")) {
    const img = new Image();
    img.src = url;
    img.alt = file;
    return img;
  }
  try {
    const pdf = await pdfjsLib.getDocument({ url, isEvalSupported: false }).promise;
    const page = await pdf.getPage(1);
    const scale = width / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
    return canvas;
  } catch {
    // Opened by double-click (file://): use the browser's own PDF viewer
    const frame = document.createElement("iframe");
    frame.src = url + "#toolbar=0&navpanes=0&view=Fit";
    frame.title = file;
    return frame;
  }
}

certificates.forEach(({ file, title }, i) => {
  const card = document.createElement("button");
  card.className = "card";
  card.innerHTML = '<span class="frame"></span><span class="title"></span>';
  card.querySelector(".title").textContent = title;
  preview(file, 700).then(el => card.querySelector(".frame").append(el));

  card.onpointermove = e => {
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
    card.style.setProperty("--rx", `${(0.5 - y) * 16}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };
  card.onpointerleave = () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };
  card.onclick = () => { viewer.showModal(); show(i); };
  $("gallery").append(card);
});

// Torch viewer
let current = 0, radius = 220;

async function show(i) {
  current = (i + certificates.length) % certificates.length;
  const { file, title } = certificates[current];
  stage.replaceChildren();
  $("caption").textContent = title;
  $("open").href = encodeURIComponent(file);
  const mine = current;
  const el = await preview(file, 1800);
  if (mine === current) stage.replaceChildren(el);
}

function aim(e) {
  dark.style.setProperty("--x", e.clientX + "px");
  dark.style.setProperty("--y", e.clientY + "px");
}
function resize(step) {
  radius = Math.min(600, Math.max(90, radius + step));
  dark.style.setProperty("--r", radius + "px");
}
function toggleLights() {
  const lit = viewer.classList.toggle("lit");
  $("lights").textContent = lit ? "Lights off" : "Lights on";
}

viewer.addEventListener("pointermove", aim);
viewer.addEventListener("pointerdown", aim);
viewer.addEventListener("wheel", e => resize(e.deltaY < 0 ? 30 : -30), { passive: true });
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
  if (e.key.toLowerCase() === "l") toggleLights();
  if (e.key === "+" || e.key === "=") resize(30);
  if (e.key === "-") resize(-30);
});
$("prev").onclick = () => show(current - 1);
$("next").onclick = () => show(current + 1);
$("lights").onclick = toggleLights;
$("close").onclick = () => viewer.close();

// Twinkling stars
const canvas = $("sky"), ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stars = Array.from({ length: 260 }, () => ({
  x: Math.random(), y: Math.random(),
  r: Math.random() ** 3 * 1.6 + 0.4,
  phase: Math.random() * 6.3, speed: Math.random() + 0.5
}));

function draw(time = 0) {
  if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const s of stars) {
    const glow = 0.6 + 0.4 * Math.sin(s.phase + time * 0.0015 * s.speed);
    ctx.fillStyle = `rgba(225,235,255,${glow})`;
    ctx.beginPath();
    ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!still) requestAnimationFrame(draw);
}
draw();
addEventListener("resize", () => still && draw());
