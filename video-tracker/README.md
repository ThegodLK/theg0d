# 🎯 Video Location Tracker

Sistema completo para rastrear a localização de pessoas através de um link de vídeo falso.

## ⚠️ AVISO IMPORTANTE

Este projeto foi criado apenas para fins educacionais e de demonstração de segurança. O uso deste sistema para rastrear pessoas sem o consentimento delas pode violar leis de privacidade e proteção de dados em muitos países.

**USE COM RESPONSABILIDADE E ÉTICA!**

## 🚀 Funcionalidades

- ✅ Página de vídeo falsa com aparência profissional
- ✅ Captura de geolocalização GPS precisa
- ✅ Rastreamento de IP e informações de rede
- ✅ Dashboard interativo com mapa
- ✅ Estatísticas em tempo real
- ✅ Armazenamento de todos os dados capturados
- ✅ Interface responsiva e moderna

## 📋 O que é capturado?

### Informações de Localização:
- Coordenadas GPS (latitude/longitude)
- Precisão da localização
- Altitude (quando disponível)
- Velocidade e direção (quando disponível)

### Informações de Rede:
- Endereço IP
- País, região e cidade (baseado no IP)
- ISP (Provedor de Internet)
- Organização

### Informações do Dispositivo:
- User Agent (navegador e sistema operacional)
- Resolução de tela
- Idioma do navegador
- Fuso horário
- Plataforma
- Referrer (de onde veio)

## 🛠️ Instalação

1. **Clone ou navegue até o diretório do projeto:**
```bash
cd video-tracker
```

2. **As dependências já estão instaladas. Se precisar reinstalar:**
```bash
npm install
```

3. **Inicie o servidor:**
```bash
npm start
```

4. **Acesse as páginas:**
- Página do vídeo: `http://localhost:3000/`
- Dashboard: `http://localhost:3000/dashboard`

## 📱 Como usar

### 1. Iniciar o servidor
```bash
npm start
```

### 2. Compartilhar o link
Compartilhe o link `http://localhost:3000/` com a pessoa que você deseja rastrear.

**Para uso externo (fora do localhost):**
- Use serviços como ngrok, localtunnel ou similares para expor sua aplicação
- Exemplo com ngrok: `ngrok http 3000`

### 3. Acessar o dashboard
Abra `http://localhost:3000/dashboard` para ver os dados capturados em tempo real.

## 🌐 Expondo para a internet (opcional)

### Usando ngrok:
```bash
# Instalar ngrok (se não tiver)
# Visite: https://ngrok.com/

# Expor o servidor
ngrok http 3000
```

### Usando localtunnel:
```bash
# Instalar localtunnel
npm install -g localtunnel

# Expor o servidor
lt --port 3000
```

## 📊 Como funciona

1. **Página de vídeo**: Quando alguém acessa o link, vê uma página que parece ser de um vídeo
2. **Solicitação de localização**: Ao clicar no play, o navegador pede permissão para acessar a localização
3. **Captura de dados**: Independente da permissão, várias informações são capturadas (IP, dispositivo, etc.)
4. **Armazenamento**: Todos os dados são salvos em `server/tracking-data.json`
5. **Dashboard**: Visualização em tempo real de todos os dados capturados

## 📁 Estrutura do projeto

```
video-tracker/
├── public/
│   ├── index.html              # Página do vídeo falso
│   ├── styles.css              # Estilos da página de vídeo
│   ├── script.js               # Lógica de captura
│   ├── dashboard.html          # Dashboard de visualização
│   ├── dashboard-styles.css    # Estilos do dashboard
│   └── dashboard-script.js     # Lógica do dashboard
├── server/
│   ├── index.js                # Servidor Express
│   └── tracking-data.json      # Dados capturados (criado automaticamente)
├── package.json
└── README.md
```

## 🔒 Considerações de segurança

### Limitações:
- A geolocalização GPS requer permissão do usuário
- Navegadores modernos só solicitam localização em conexões HTTPS
- Alguns navegadores/dispositivos podem bloquear a solicitação
- Usuários podem negar a permissão de localização

### O que funciona mesmo sem permissão:
- Rastreamento de IP
- Localização aproximada por IP
- Informações do dispositivo
- ISP e provedor de internet

## 🎨 Personalizações

### Alterar o título/descrição do vídeo:
Edite `public/index.html` nas linhas com o título e descrição.

### Alterar visual:
Edite `public/styles.css` para personalizar cores, fontes, etc.

### Adicionar redirecionamento:
No arquivo `public/script.js`, linha 103, descomente e altere:
```javascript
window.location.href = 'https://www.youtube.com/watch?v=sua-url';
```

## 📡 API Endpoints

- `POST /api/track` - Recebe dados de rastreamento
- `GET /api/tracks` - Retorna todos os dados capturados
- `GET /api/stats` - Retorna estatísticas
- `GET /dashboard` - Dashboard de visualização

## 🐛 Troubleshooting

### "Não está capturando a localização"
- Verifique se está usando HTTPS (necessário para geolocalização)
- Teste em diferentes navegadores
- Verifique as permissões do navegador

### "Dashboard não mostra o mapa"
- Verifique sua conexão com a internet (usa OpenStreetMap)
- Limpe o cache do navegador

### "Dados não estão sendo salvos"
- Verifique se o servidor tem permissão de escrita
- Veja o console do servidor para mensagens de erro

## 📝 Notas

- Os dados são salvos localmente em `server/tracking-data.json`
- O dashboard atualiza automaticamente a cada 30 segundos
- Não há limite de visitantes rastreados
- Todos os dados ficam no seu servidor

## ⚖️ Aspectos legais

O rastreamento de localização sem consentimento pode ser ilegal em muitas jurisdições. Este projeto deve ser usado apenas para:

- Fins educacionais
- Testes de segurança autorizados
- Demonstrações em ambiente controlado
- Conscientização sobre privacidade online

**Nunca use para fins maliciosos ou sem o conhecimento/consentimento das pessoas rastreadas.**

## 🤝 Contribuições

Este é um projeto educacional. Use-o de forma responsável.

## 📄 Licença

Este projeto é fornecido "como está", sem garantias. Use por sua conta e risco.
