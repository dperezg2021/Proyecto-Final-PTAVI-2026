// Cliente WebRTC de la sala de control: una peer connection por cámara,
// con un canal de video (solo recepción) y un canal de datos "control".

async function watch(camera) {
  const tile = document.createElement('div');
  tile.className = 'tile';
  tile.innerHTML = `<b>${camera}</b><video autoplay muted playsinline></video>
    <button data-cmd="pausa">Pausa</button>
    <button data-cmd="reanuda">Reanudar</button>
    <button data-cmd="estado">Estado</button><pre>Conectando...</pre>`;
  document.getElementById('grid').appendChild(tile);
  const video = tile.querySelector('video');
  const info = tile.querySelector('pre');

  const pc = new RTCPeerConnection();
  pc.addTransceiver('video', {direction: 'recvonly'});
  pc.ontrack = (event) => { video.srcObject = new MediaStream([event.track]); };
  pc.onconnectionstatechange = () => { info.textContent = 'Conexión: ' + pc.connectionState; };

  const channel = pc.createDataChannel('control');
  channel.onmessage = (event) => {
    const s = JSON.parse(event.data);
    info.textContent = `${s.paused ? 'EN PAUSA' : 'En directo'} · ` +
      `${s.viewers} espectadores · ${s.frames} fotogramas · ${s.uptime} s`;
  };
  tile.querySelectorAll('button').forEach((b) => {
    b.onclick = () => channel.send(JSON.stringify({type: b.dataset.cmd}));
  });

  await pc.setLocalDescription(await pc.createOffer());
  // Espera a tener los candidatos ICE, para enviarlos dentro de la oferta
  await new Promise((resolve) => {
    if (pc.iceGatheringState === 'complete') return resolve();
    pc.addEventListener('icegatheringstatechange', () => {
      if (pc.iceGatheringState === 'complete') resolve();
    });
  });
  const response = await fetch('/offer', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({camera, type: 'offer', sdp: pc.localDescription.sdp}),
  });
  const answer = await response.json();
  if (answer.error) { info.textContent = answer.error; return; }
  await pc.setRemoteDescription(answer);
}

document.getElementById('watch').onclick = () => {
  document.querySelectorAll('#cameras input:checked').forEach((box) => watch(box.value));
};
