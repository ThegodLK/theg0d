// Simular carregamento inicial
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('video-player').style.display = 'block';
    }, 1500);
});

function requestLocation() {
    document.getElementById('permission-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('permission-modal').style.display = 'none';
}

async function getLocation() {
    if (!navigator.geolocation) {
        alert('Geolocalização não é suportada pelo seu navegador.');
        return;
    }

    // Coletar informações básicas do navegador primeiro
    const basicInfo = {
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform,
        screenResolution: `${screen.width}x${screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timestamp: new Date().toISOString(),
        referrer: document.referrer || 'Direct access',
        cookiesEnabled: navigator.cookieEnabled,
        onlineStatus: navigator.onLine
    };

    // Tentar obter IP e informações adicionais
    try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        basicInfo.ip = ipData.ip;

        // Obter informações detalhadas do IP
        const ipInfoResponse = await fetch(`https://ipapi.co/${ipData.ip}/json/`);
        const ipInfo = await ipInfoResponse.json();

        basicInfo.ipInfo = {
            city: ipInfo.city,
            region: ipInfo.region,
            country: ipInfo.country_name,
            countryCode: ipInfo.country_code,
            postal: ipInfo.postal,
            latitude: ipInfo.latitude,
            longitude: ipInfo.longitude,
            org: ipInfo.org,
            isp: ipInfo.org
        };
    } catch (error) {
        console.log('Não foi possível obter informações de IP:', error);
    }

    // Solicitar permissão de geolocalização
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const locationData = {
                ...basicInfo,
                geolocation: {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    altitude: position.coords.altitude,
                    altitudeAccuracy: position.coords.altitudeAccuracy,
                    heading: position.coords.heading,
                    speed: position.coords.speed
                }
            };

            // Enviar dados para o servidor
            await sendLocationData(locationData);

            // Mostrar mensagem de sucesso
            document.getElementById('permission-modal').style.display = 'none';
            document.getElementById('success-message').style.display = 'flex';

            // Após 3 segundos, redirecionar ou mostrar mensagem
            setTimeout(() => {
                alert('Dados de localização capturados com sucesso!');
                // Aqui você pode redirecionar para um vídeo real ou outra página
                // window.location.href = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
            }, 3000);
        },
        async (error) => {
            let errorMessage = '';
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Permissão de localização negada pelo usuário.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Informação de localização indisponível.';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Tempo esgotado ao tentar obter localização.';
                    break;
            }

            // Mesmo sem geolocalização, enviar os dados básicos
            basicInfo.geolocationError = {
                code: error.code,
                message: errorMessage
            };

            await sendLocationData(basicInfo);

            document.getElementById('permission-modal').style.display = 'none';
            alert('Não foi possível verificar sua localização. Alguns dados foram coletados.');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

async function sendLocationData(data) {
    try {
        const response = await fetch('/api/track', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            const result = await response.json();
            console.log('Dados enviados com sucesso:', result);
        }
    } catch (error) {
        console.error('Erro ao enviar dados:', error);
        // Tentar armazenar localmente como fallback
        try {
            const stored = localStorage.getItem('tracking_data') || '[]';
            const trackingData = JSON.parse(stored);
            trackingData.push(data);
            localStorage.setItem('tracking_data', JSON.stringify(trackingData));
        } catch (e) {
            console.error('Erro ao armazenar localmente:', e);
        }
    }
}

// Rastrear quando a página é carregada
window.addEventListener('load', async () => {
    const pageLoadData = {
        event: 'page_load',
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        referrer: document.referrer || 'Direct access',
        url: window.location.href
    };

    try {
        await fetch('/api/track', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(pageLoadData)
        });
    } catch (error) {
        console.log('Não foi possível registrar o carregamento da página');
    }
});
