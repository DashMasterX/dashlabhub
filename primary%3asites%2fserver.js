// server.js
const WebSocket = require('ws');
const express = require('express');
const app = express();
const port = 3000;

app.use(express.static('public')); // pasta 'public' terá seu HTML/JS/CSS

const server = app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
});

const wss = new WebSocket.Server({ server });

// Estado global do dashboard
let state = {
  contadores: {Tarefas:5, Metas:3, Projetos:2, Mensagens:4},
  historico: [],
  usuariosOnline: 0
};

// Função para enviar estado para todos
function broadcast() {
  const msg = JSON.stringify({type:'update', state});
  wss.clients.forEach(client => {
    if(client.readyState === WebSocket.OPEN){
      client.send(msg);
    }
  });
}

wss.on('connection', ws => {
  state.usuariosOnline++;
  broadcast(); // envia estado para todos ao conectar

  ws.on('message', message => {
    const data = JSON.parse(message);
    if(data.type === 'increment' && state.contadores[data.key] !== undefined){
      state.contadores[data.key]++;
      state.historico.push(`[Incremento] ${new Date().toLocaleTimeString()}: ${data.key} incrementado`);
      broadcast();
    }
    if(data.type === 'decrement' && state.contadores[data.key] !== undefined){
      if(state.contadores[data.key] > 0) state.contadores[data.key]--;
      state.historico.push(`[Decremento] ${new Date().toLocaleTimeString()}: ${data.key} decrementado`);
      broadcast();
    }
    if(data.type === 'mensagem'){
      state.historico.push(`[Mensagem] ${new Date().toLocaleTimeString()}: ${data.text}`);
      broadcast();
    }
  });

  ws.on('close', () => {
    state.usuariosOnline--;
    broadcast();
  });
});