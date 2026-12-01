const connectButton = document.querySelector('#connect');
const brainVisual = document.querySelector('.brain-visual');

brainVisual.addEventListener('pointermove', (event) => {
  const bounds = brainVisual.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;

  brainVisual.style.setProperty('--pointer-x', `${x}%`);
  brainVisual.style.setProperty('--pointer-y', `${y}%`);
  brainVisual.classList.add('is-active');
});

brainVisual.addEventListener('pointerleave', () => {
  brainVisual.classList.remove('is-active');
});

connectButton.addEventListener('click', () => {
  const isExploring = connectButton.textContent === 'EXPLORAR';
  const status = document.querySelector('.statusline span');

  connectButton.textContent = isExploring ? 'CERRAR' : 'EXPLORAR';
  connectButton.classList.toggle('active', isExploring);
  status.innerHTML = isExploring
    ? '<i class="led"></i>GUÍA ABIERTA'
    : '<i class="led"></i>GUÍA DEL KÁAN';
});

document.querySelectorAll('.key').forEach((key) => {
  key.addEventListener('click', () => {
    document.querySelectorAll('.key').forEach((item) => item.classList.remove('active'));
    key.classList.add('active');
    document.querySelector('#chip-detail').textContent = key.dataset.detail;
    if (key.dataset.action === 'memories') openMemory(0);
  });
});

const imageViewer = document.querySelector('#image-viewer');
const viewerImage = document.querySelector('#viewer-image');
const viewerCaption = document.querySelector('#viewer-caption');
const memoryPosition = document.querySelector('#memory-position');
const memories = [
  {
    src: 'img/Gemini_Generated_Image_hfe2xdhfe2xdhfe2.jpg',
    alt: 'Anuncio de Ixán con el chip Káan en una ciudad de noche',
    caption: 'El anuncio de Ixán ilumina la noche desde la ventana del protagonista.'
  },
  {
    src: 'img/Gemini_Generated_Image_hfe2xdhfe2xdhfe2-2.jpg',
    alt: 'Maletín tecnológico abierto con el chip Káan',
    caption: 'El maletín refrigerado que protege el chip durante su traslado.'
  },
  {
    src: 'img/Gemini_Generated_Image_hfe2xdhfe2xdhfe2-3.jpg',
    alt: 'Roberto Lang frente a una ventana con vista a la ciudad',
    caption: 'Roberto Lang aparece frente a la ciudad desde la torre de Ixán.'
  },
  {
    src: 'img/Gemini_Generated_Image_hfe2xdhfe2xdhfe2-4.jpg',
    alt: 'Torre de Ixán humeando tras el atentado, con gente evacuando',
    caption: 'El caos en el centro tras el atentado a la torre de Ixán.'
  }
];
let currentMemory = 0;

function openMemory(index) {
  currentMemory = index;
  const memory = memories[currentMemory];
  viewerImage.src = memory.src;
  viewerImage.alt = memory.alt;
  viewerCaption.textContent = memory.caption;
  memoryPosition.textContent = `${currentMemory + 1} / ${memories.length}`;
  imageViewer.hidden = false;
  document.body.classList.add('viewer-open');
  document.querySelector('.viewer-close').focus();
}

function changeMemory(direction) {
  currentMemory = (currentMemory + direction + memories.length) % memories.length;
  const memory = memories[currentMemory];
  viewerImage.src = memory.src;
  viewerImage.alt = memory.alt;
  viewerCaption.textContent = memory.caption;
  memoryPosition.textContent = `${currentMemory + 1} / ${memories.length}`;
}

document.querySelector('#memory-previous').addEventListener('click', () => changeMemory(-1));
document.querySelector('#memory-next').addEventListener('click', () => changeMemory(1));

function closeMemory() {
  imageViewer.hidden = true;
  document.body.classList.remove('viewer-open');
  document.querySelector('[data-action="memories"]').focus();
}

document.querySelector('.viewer-close').addEventListener('click', closeMemory);

imageViewer.addEventListener('click', (event) => {
  if (event.target === imageViewer) closeMemory();
});

document.addEventListener('keydown', (event) => {
  if (imageViewer.hidden) return;
  if (event.key === 'Escape') closeMemory();
  if (event.key === 'ArrowLeft') changeMemory(-1);
  if (event.key === 'ArrowRight') changeMemory(1);
});
