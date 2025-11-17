const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Arquivo para armazenar os dados de rastreamento
const DATA_FILE = path.join(__dirname, 'tracking-data.json');

// Garantir que o arquivo existe
async function ensureDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2));
    }
}

// Endpoint para receber dados de rastreamento
app.post('/api/track', async (req, res) => {
    try {
        const trackingData = req.body;

        // Adicionar informações do servidor
        trackingData.serverTimestamp = new Date().toISOString();
        trackingData.ipFromServer = req.ip || req.connection.remoteAddress;
        trackingData.headers = {
            userAgent: req.headers['user-agent'],
            acceptLanguage: req.headers['accept-language'],
            referer: req.headers['referer']
        };

        // Ler dados existentes
        await ensureDataFile();
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const trackingArray = JSON.parse(data);

        // Adicionar novo registro
        trackingArray.push(trackingData);

        // Salvar de volta
        await fs.writeFile(DATA_FILE, JSON.stringify(trackingArray, null, 2));

        console.log('\n=== NOVA LOCALIZAÇÃO CAPTURADA ===');
        console.log('Timestamp:', trackingData.timestamp || trackingData.serverTimestamp);
        if (trackingData.geolocation) {
            console.log('Coordenadas:', trackingData.geolocation.latitude, trackingData.geolocation.longitude);
            console.log('Google Maps:', `https://www.google.com/maps?q=${trackingData.geolocation.latitude},${trackingData.geolocation.longitude}`);
        }
        if (trackingData.ipInfo) {
            console.log('Localização (IP):', `${trackingData.ipInfo.city}, ${trackingData.ipInfo.region}, ${trackingData.ipInfo.country}`);
        }
        console.log('IP:', trackingData.ip || trackingData.ipFromServer);
        console.log('User Agent:', trackingData.userAgent);
        console.log('===================================\n');

        res.json({
            success: true,
            message: 'Dados de rastreamento salvos com sucesso',
            id: trackingArray.length - 1
        });
    } catch (error) {
        console.error('Erro ao salvar dados de rastreamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao salvar dados de rastreamento'
        });
    }
});

// Endpoint para obter todos os dados de rastreamento
app.get('/api/tracks', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const trackingArray = JSON.parse(data);
        res.json(trackingArray);
    } catch (error) {
        console.error('Erro ao ler dados de rastreamento:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao ler dados de rastreamento'
        });
    }
});

// Endpoint para obter estatísticas
app.get('/api/stats', async (req, res) => {
    try {
        await ensureDataFile();
        const data = await fs.readFile(DATA_FILE, 'utf8');
        const trackingArray = JSON.parse(data);

        const stats = {
            totalVisits: trackingArray.length,
            withGeolocation: trackingArray.filter(t => t.geolocation).length,
            withoutGeolocation: trackingArray.filter(t => !t.geolocation).length,
            uniqueIPs: [...new Set(trackingArray.map(t => t.ip || t.ipFromServer))].length,
            countries: [...new Set(trackingArray.filter(t => t.ipInfo).map(t => t.ipInfo.country))],
            lastVisit: trackingArray.length > 0 ? trackingArray[trackingArray.length - 1].serverTimestamp : null
        };

        res.json(stats);
    } catch (error) {
        console.error('Erro ao calcular estatísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Erro ao calcular estatísticas'
        });
    }
});

// Página do dashboard
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/dashboard.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║     VIDEO LOCATION TRACKER - Sistema Ativo            ║');
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log(`║  Servidor rodando em: http://localhost:${PORT}         ║`);
    console.log(`║  Página de vídeo:     http://localhost:${PORT}/        ║`);
    console.log(`║  Dashboard:           http://localhost:${PORT}/dashboard ║`);
    console.log('╠════════════════════════════════════════════════════════╣');
    console.log('║  Aguardando visitantes...                              ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');

    ensureDataFile();
});
