let map;
let markers = [];
let allData = [];

// Inicializar mapa
function initMap() {
    map = L.map('map').setView([0, 0], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18,
    }).addTo(map);
}

// Formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Carregar estatísticas
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();

        document.getElementById('total-visits').textContent = stats.totalVisits;
        document.getElementById('with-geo').textContent = stats.withGeolocation;
        document.getElementById('unique-ips').textContent = stats.uniqueIPs;
        document.getElementById('countries').textContent = stats.countries.length;
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
    }
}

// Carregar dados de rastreamento
async function loadTracks() {
    try {
        const response = await fetch('/api/tracks');
        allData = await response.json();

        // Limpar marcadores antigos
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];

        // Adicionar marcadores no mapa
        allData.forEach((track, index) => {
            if (track.geolocation) {
                const { latitude, longitude } = track.geolocation;
                const marker = L.marker([latitude, longitude]).addTo(map);

                let popupContent = `<b>Visita #${index + 1}</b><br>`;
                popupContent += `<b>Data:</b> ${formatDate(track.timestamp || track.serverTimestamp)}<br>`;

                if (track.ipInfo) {
                    popupContent += `<b>Local:</b> ${track.ipInfo.city}, ${track.ipInfo.region}<br>`;
                    popupContent += `<b>País:</b> ${track.ipInfo.country}<br>`;
                }

                popupContent += `<b>IP:</b> ${track.ip || track.ipFromServer || 'N/A'}<br>`;
                popupContent += `<b>Precisão:</b> ${Math.round(track.geolocation.accuracy)}m<br>`;
                popupContent += `<a href="https://www.google.com/maps?q=${latitude},${longitude}" target="_blank">Ver no Google Maps</a>`;

                marker.bindPopup(popupContent);
                markers.push(marker);
            }
        });

        // Ajustar visualização do mapa
        if (markers.length > 0) {
            const group = new L.featureGroup(markers);
            map.fitBounds(group.getBounds().pad(0.1));
        }

        displayData(allData);
    } catch (error) {
        console.error('Erro ao carregar dados de rastreamento:', error);
    }
}

// Exibir dados na lista
function displayData(data) {
    const dataList = document.getElementById('data-list');

    if (data.length === 0) {
        dataList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📭</div>
                <div class="empty-state-text">Nenhum dado capturado ainda</div>
                <div class="empty-state-subtext">Os dados aparecerão aqui assim que alguém clicar no link</div>
            </div>
        `;
        return;
    }

    dataList.innerHTML = data.reverse().map((track, index) => {
        const hasGeo = !!track.geolocation;
        const timestamp = track.timestamp || track.serverTimestamp;

        let html = `
            <div class="data-item">
                <div class="data-item-header">
                    <div class="data-item-title">
                        Visita #${data.length - index}
                        ${hasGeo
                            ? '<span class="badge badge-success">Com Localização</span>'
                            : '<span class="badge badge-warning">Sem Localização</span>'}
                    </div>
                    <div class="data-item-time">${formatDate(timestamp)}</div>
                </div>
                <div class="data-item-content">
        `;

        // IP
        html += `
            <div class="data-field">
                <div class="data-field-label">IP</div>
                <div class="data-field-value">${track.ip || track.ipFromServer || 'N/A'}</div>
            </div>
        `;

        // Informações de IP
        if (track.ipInfo) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Localização (IP)</div>
                    <div class="data-field-value">${track.ipInfo.city}, ${track.ipInfo.region}, ${track.ipInfo.country}</div>
                </div>
                <div class="data-field">
                    <div class="data-field-label">ISP</div>
                    <div class="data-field-value">${track.ipInfo.isp || 'N/A'}</div>
                </div>
            `;
        }

        // Geolocalização
        if (track.geolocation) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Coordenadas GPS</div>
                    <div class="data-field-value">
                        <a href="https://www.google.com/maps?q=${track.geolocation.latitude},${track.geolocation.longitude}"
                           target="_blank" class="location-link">
                            ${track.geolocation.latitude.toFixed(6)}, ${track.geolocation.longitude.toFixed(6)}
                        </a>
                    </div>
                </div>
                <div class="data-field">
                    <div class="data-field-label">Precisão</div>
                    <div class="data-field-value">${Math.round(track.geolocation.accuracy)} metros</div>
                </div>
            `;
        }

        // User Agent
        if (track.userAgent) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Dispositivo/Navegador</div>
                    <div class="data-field-value">${track.userAgent}</div>
                </div>
            `;
        }

        // Plataforma
        if (track.platform) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Plataforma</div>
                    <div class="data-field-value">${track.platform}</div>
                </div>
            `;
        }

        // Resolução de tela
        if (track.screenResolution) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Resolução de Tela</div>
                    <div class="data-field-value">${track.screenResolution}</div>
                </div>
            `;
        }

        // Idioma
        if (track.language) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Idioma</div>
                    <div class="data-field-value">${track.language}</div>
                </div>
            `;
        }

        // Timezone
        if (track.timezone) {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Fuso Horário</div>
                    <div class="data-field-value">${track.timezone}</div>
                </div>
            `;
        }

        // Referrer
        if (track.referrer && track.referrer !== 'Direct access') {
            html += `
                <div class="data-field">
                    <div class="data-field-label">Origem</div>
                    <div class="data-field-value">${track.referrer}</div>
                </div>
            `;
        }

        html += `
                </div>
            </div>
        `;

        return html;
    }).join('');
}

// Filtrar dados
function filterData() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    const filterType = document.getElementById('filter-select').value;

    let filteredData = allData;

    // Filtrar por tipo
    if (filterType === 'with-geo') {
        filteredData = filteredData.filter(track => track.geolocation);
    } else if (filterType === 'without-geo') {
        filteredData = filteredData.filter(track => !track.geolocation);
    }

    // Filtrar por termo de busca
    if (searchTerm) {
        filteredData = filteredData.filter(track => {
            const searchableText = JSON.stringify(track).toLowerCase();
            return searchableText.includes(searchTerm);
        });
    }

    displayData(filteredData);
}

// Carregar todos os dados
async function loadData() {
    await loadStats();
    await loadTracks();
}

// Inicializar dashboard
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    loadData();

    // Auto-atualizar a cada 30 segundos
    setInterval(loadData, 30000);
});
