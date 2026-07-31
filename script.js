// 1. CONFIGURAÇÃO DO FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyCl-0S9OGfk9AIuhDoU1LH1u4G4CQOoVh8",
  authDomain: "projetochat-eb396.firebaseapp.com",
  projectId: "projetochat-eb396",
  storageBucket: "projetochat-eb396.firebasestorage.app",
  messagingSenderId: "63868834752",
  appId: "1:63868834752:web:71c21ffe5a1e09a5c2ae25"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// 2. ELEMENTOS DO DOM
const campoNome = document.getElementById('username');
const campoTexto = document.getElementById('message');
const btnEnviar = document.getElementById('send-btn');
const caixaMensagens = document.getElementById('chat-box');

// Recupera o último nome digitado pelo usuário (salvo no navegador)
campoNome.value = localStorage.getItem('chat_username') || '';

// 3. ENVIAR MENSAGEM
function enviarMensagem() {
  const nome = campoNome.value.trim();
  const texto = campoTexto.value.trim();

  if (!nome || !texto) {
    alert('Por favor, preencha seu nome e a mensagem!');
    return;
  }

  // Lembrar o nome do usuário
  localStorage.setItem('chat_username', nome);

  db.collection("mensagens").add({
    autor: nome,
    texto: texto,
    criadoEm: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(() => {
    campoTexto.value = '';
    campoTexto.focus();
  })
  .catch((error) => {
    console.error("Erro ao enviar mensagem: ", error);
  });
}

// 4. EVENTOS DE DISPARO
btnEnviar.addEventListener('click', enviarMensagem);

campoTexto.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    enviarMensagem();
  }
});

// 5. ESCUTAR MENSAGENS EM TEMPO REAL
db.collection("mensagens")
  .orderBy("criadoEm", "asc")
  .onSnapshot((snapshot) => {
    caixaMensagens.innerHTML = '';
    const meuNome = campoNome.value.trim();

    snapshot.forEach((doc) => {
      const mensagem = doc.data();

      if (mensagem.autor && mensagem.texto) {
        const divMsg = document.createElement('div');
        divMsg.classList.add('msg');

        // Se o autor for o próprio usuário, adiciona classe 'minha-msg'
        if (mensagem.autor.toLowerCase() === meuNome.toLowerCase() && meuNome !== '') {
          divMsg.classList.add('minha-msg');
        } else {
          divMsg.classList.add('outra-msg');
        }

        divMsg.innerHTML = `
          <span class="msg-user">${mensagem.autor}</span>
          <p class="msg-texto">${mensagem.texto}</p>
        `;
        caixaMensagens.appendChild(divMsg);
      }
    });

    // Rolar automaticamente para o final
    caixaMensagens.scrollTop = caixaMensagens.scrollHeight;
  });