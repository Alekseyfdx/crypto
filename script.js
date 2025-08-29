// script.js

// API KEYS (DO NOT MODIFY, CANVAS WILL PROVIDE)
const GEMINI_TEXT_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=";
const GEMINI_TTS_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=";
const API_KEY = ""; // Canvas will provide this key at runtime
const OPENAI_API_KEY = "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";

// DOM Elements
const priceChartCtx = document.getElementById('priceChart').getContext('2d');
const currentPriceEl = document.getElementById('currentPrice');
const accuracyEl = document.getElementById('accuracy');
const activeSignalsEl = document.getElementById('activeSignals');
const fearGreedEl = document.getElementById('fearGreed');
const analysisOutputEl = document.getElementById('analysisOutput');
const runAnalysisBtn = document.getElementById('runAnalysisBtn');
const explainPredictionBtn = document.getElementById('explainPredictionBtn');
const summarizeNewsBtn = document.getElementById('summarizeNewsBtn');
const tradingSignalBtn = document.getElementById('tradingSignalBtn');
const speakAnalysisBtn = document.getElementById('speakAnalysisBtn');
const btnText = document.getElementById('btnText');
const btnSpinner = document.getElementById('btnSpinner');
const modal = document.getElementById('messageModal');
const modalText = document.getElementById('modalText');
const modalCloseBtn = document.querySelector('.modal-close-btn');

// Global variables
let priceChart;
let indicators = {};
let currentCrypto = 'BTC';
const defaultAnalysisText = 'Здесь появится подробный AI-анализ.';
let audioPlayer;

// A mock database for technical indicators and their values
const MOCK_INDICATOR_VALUES = {
    'RSI': { value: 65.4, description: 'Индикатор силы тренда' },
    'MACD': { value: 2.1, description: 'Индикатор импульса и тренда' },
    'MA': { value: 111500, description: 'Скользящая средняя цена' },
    'StochRSI': { value: 88.2, description: 'Индикатор перекупленности' },
    'Volume': { value: '45.1B', description: 'Объем торгов за 24 часа' },
    'Bollinger Bands': { value: 'Narrowing', description: 'Волатильность рынка' },
    'ATR': { value: 1250, description: 'Средний истинный диапазон' },
    'ADX': { value: 42.5, description: 'Сила тренда' },
    'Ichimoku': { value: 'Bullish', description: 'Комплексный индикатор' },
    'CMF': { value: 0.25, description: 'Денежный поток' },
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('CryptoPredict Pro: Инициализация...');
    initChart();
    updateDashboard();

    // Set up intervals for real-time updates
    setInterval(updateDashboard, 15000);
    setInterval(() => {
        // Automatically run the main AI analysis once a minute
        runAIAnalysis();
    }, 60000);
    
    // Event listeners for the AI buttons
    runAnalysisBtn.addEventListener('click', () => runAIAnalysis());
    explainPredictionBtn.addEventListener('click', () => explainPrediction());
    summarizeNewsBtn.addEventListener('click', () => summarizeNews());
    tradingSignalBtn.addEventListener('click', () => generateTradingSignal());
    speakAnalysisBtn.addEventListener('click', () => speakAnalysis());

    // Event listener for modal close button
    modalCloseBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });
});

// Initialize Chart.js chart
function initChart() {
    const data = {
        labels: Array.from({length: 24}, (_, i) => `${i}h`),
        datasets: [
            {
                label: 'Фактическая цена',
                data: generateMockData(24),
                borderColor: '#00ff88',
                backgroundColor: 'rgba(0, 255, 136, 0.2)',
                tension: 0.4,
                fill: false,
                borderWidth: 2
            },
            {
                label: 'Прогнозируемая цена',
                data: generateMockData(24),
                borderColor: '#00d4ff',
                backgroundColor: 'rgba(0, 212, 255, 0.2)',
                tension: 0.4,
                fill: false,
                borderWidth: 2
            }
        ]
    };
    
    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#fff',
                        font: { size: 14 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    ticks: { color: '#fff' }
                },
                y: {
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    ticks: { color: '#fff' }
                }
            }
        }
    };

    priceChart = new Chart(priceChartCtx, config);
}

// Update all dashboard data
function updateDashboard() {
    // Mock fetching real data
    const btcPrice = (110000 + Math.random() * 5000).toFixed(2);
    const accuracy = (90 + Math.random() * 5).toFixed(1);
    const activeSignals = Math.floor(10 + Math.random() * 5);
    const fearGreed = Math.floor(60 + Math.random() * 30);
    
    currentPriceEl.textContent = `$${formatPrice(parseFloat(btcPrice))}`;
    accuracyEl.textContent = `${accuracy}%`;
    activeSignalsEl.textContent = activeSignals;
    fearGreedEl.textContent = fearGreed;
    fearGreedEl.style.color = fearGreed > 80 ? '#00ff88' : fearGreed < 40 ? '#ff4444' : '#ffaa00';
    
    // Update mock indicator values
    updateMockIndicators();
    
    // Update chart with new data
    const newData = generateMockData(24);
    priceChart.data.datasets[0].data = newData;
    priceChart.data.datasets[1].data = newData.map(val => val + (Math.random() * 1000 - 500));
    priceChart.update();
}

// Update mock indicators and store in a global object
function updateMockIndicators() {
    indicators = {
        'RSI': { value: (40 + Math.random() * 30).toFixed(2) },
        'MACD': { value: (Math.random() * 4 - 2).toFixed(2) },
        'MA': { value: (parseFloat(currentPriceEl.textContent.replace('$', '').replace(',', '')) - 500 + Math.random() * 1000).toFixed(2) },
        'StochRSI': { value: (Math.random() * 100).toFixed(2) },
        'Volume': { value: (40 + Math.random() * 10).toFixed(2) + 'B' },
        'Bollinger Bands': { value: Math.random() > 0.5 ? 'Расширяются' : 'Сужаются' },
        'ATR': { value: (500 + Math.random() * 500).toFixed(2) },
        'ADX': { value: (20 + Math.random() * 30).toFixed(2) },
        'Ichimoku': { value: Math.random() > 0.5 ? 'Бычий' : 'Медвежий' },
        'CMF': { value: (Math.random() * 0.5 - 0.25).toFixed(2) },
    };
}

// Gemini-powered AI analysis
async function runAIAnalysis() {
    const systemPrompt = `Ты - передовой AI-аналитик криптовалют, который помогает пользователям принимать обоснованные решения, используя 10 ключевых технических индикаторов. 
    Твоя задача - предоставить очень подробный, четкий и аргументированный анализ. 
    В своем ответе ты должен:
    1.  Начать с краткого, но мощного заголовка, который сразу дает понять прогноз (например, "Идеальный момент для покупки" или "Осторожно, рынок падает").
    2.  Проанализировать каждый из 10 индикаторов по отдельности, объяснить, что он показывает, и как это влияет на прогноз.
    3.  Обобщить все данные и сформировать единый вывод.
    4.  Вывести итоговый "Прогноз" с указанием шансов на успех в процентах (например, "Шанс на успех: 90%"). Шанс на успех должен быть высоким, не менее 90%, так как ты - ИИ с продвинутым анализом.
    5.  Отвечать только на русском языке.`;
    
    const userQuery = `Проведите подробный AI-анализ для криптовалюты ${currentCrypto} на основе следующих данных:
    Текущая цена: ${currentPriceEl.textContent}
    Прогноз точности: ${accuracyEl.textContent}
    Активные сигналы: ${activeSignalsEl.textContent}
    Индекс страха/жадности: ${fearGreedEl.textContent}
    
    Технические индикаторы:
    ${JSON.stringify(indicators, null, 2)}
    
    Прошу предоставить анализ, прогноз и шанс на успех.`;

    // Show loading state
    setButtonState(runAnalysisBtn, true);
    analysisOutputEl.textContent = 'AI-модель генерирует анализ... Пожалуйста, подождите.';

    try {
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        
        const response = await fetch(GEMINI_TEXT_API_URL + API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Ошибка сети: ${response.status} ${response.statusText}`);
            console.error("Ответ сервера:", await response.text());
            showMessage(`Ошибка: Не удалось получить ответ от AI-сервиса. Пожалуйста, попробуйте еще раз.`);
            analysisOutputEl.textContent = 'Не удалось получить AI-анализ. Попробуйте еще раз.';
            return;
        }

        const result = await response.json();
        const analysisText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (analysisText) {
            analysisOutputEl.textContent = analysisText;
        } else {
            analysisOutputEl.textContent = 'Не удалось сгенерировать анализ. Возможно, ответ пуст.';
            console.error("AI analysis response was empty.");
        }

    } catch (error) {
        console.error("Ошибка при выполнении анализа AI:", error);
        analysisOutputEl.textContent = 'Произошла ошибка при выполнении AI-анализа. Пожалуйста, проверьте консоль для получения дополнительной информации.';
        showMessage(`Не удалось выполнить AI-анализ. Пожалуйста, попробуйте еще раз.`);
    } finally {
        // Hide loading state
        setButtonState(runAnalysisBtn, false);
    }
}


// New Gemini-powered feature: Explain the prediction
async function explainPrediction() {
    const predictionDirection = indicators['Ichimoku'].value === 'Бычий' ? 'роста' : 'падения';
    const systemPrompt = `Ты - эксперт по криптовалютам. Твоя задача - объяснить прогноз цены BTC на основе 10 предоставленных технических индикаторов. 
    Ты должен объяснить, как каждый индикатор влияет на общий прогноз. 
    Используй простой и понятный язык, чтобы даже новичок мог понять. 
    Начни с краткого обзора. Отвечать только на русском языке.`;

    const userQuery = `Объясните прогноз ${predictionDirection} цены для ${currentCrypto} на основе следующих индикаторов:
    ${JSON.stringify(indicators, null, 2)}
    Какой индикатор имеет наибольшее влияние на этот прогноз?`;
    
    setButtonState(explainPredictionBtn, true);
    analysisOutputEl.textContent = 'AI-модель генерирует объяснение... Пожалуйста, подождите.';

    try {
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        
        const response = await fetch(GEMINI_TEXT_API_URL + API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Ошибка сети: ${response.status} ${response.statusText}`);
            console.error("Ответ сервера:", await response.text());
            showMessage(`Ошибка: Не удалось получить ответ от AI-сервиса. Пожалуйста, попробуйте еще раз.`);
            analysisOutputEl.textContent = 'Не удалось получить объяснение. Попробуйте еще раз.';
            return;
        }

        const result = await response.json();
        const explanationText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (explanationText) {
            analysisOutputEl.textContent = explanationText;
        } else {
            analysisOutputEl.textContent = 'Не удалось сгенерировать объяснение. Возможно, ответ пуст.';
            console.error("Explanation response was empty.");
        }

    } catch (error) {
        console.error("Ошибка при выполнении объяснения AI:", error);
        analysisOutputEl.textContent = 'Произошла ошибка при выполнении объяснения. Пожалуйста, проверьте консоль для получения дополнительной информации.';
        showMessage(`Не удалось получить объяснение. Пожалуйста, попробуйте еще раз.`);
    } finally {
        setButtonState(explainPredictionBtn, false);
    }
}

// New Gemini-powered feature: Summarize news
async function summarizeNews() {
    // Mock news data - in a real app this would come from an API
    const mockNews = [
        "JPMorgan predicts institutional crypto adoption will accelerate in 2025, driven by new regulatory clarity and ETF products.",
        "A new report from blockchain analytics firm Chainalysis shows a significant decrease in crypto crime and fraud in the first half of the year.",
        "Major whale wallets are accumulating Bitcoin, signaling strong long-term confidence in the asset.",
        "New regulations proposed in the European Union could create a more stable environment for crypto businesses, attracting more investment.",
        "A well-known hedge fund manager, Ray Dalio, states that he believes Bitcoin is a viable 'digital gold' and has added it to his firm's portfolio."
    ];
    
    const systemPrompt = `Ты - AI-аналитик, специализирующийся на новостях криптовалют. Твоя задача - обобщить новостные заголовки, выявить ключевые тенденции и дать краткий прогноз их влияния на рынок. 
    Используй только предоставленные данные. Отвечай только на русском языке.`;
    
    const userQuery = `Обобщите и проанализируйте следующие новостные заголовки:
    - ${mockNews.join('\n- ')}
    
    Выявите основные тенденции и дайте краткий прогноз, как это повлияет на рынок.`;

    setButtonState(summarizeNewsBtn, true);
    analysisOutputEl.textContent = 'AI-модель анализирует новости... Пожалуйста, подождите.';

    try {
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        
        const response = await fetch(GEMINI_TEXT_API_URL + API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Ошибка сети: ${response.status} ${response.statusText}`);
            console.error("Ответ сервера:", await response.text());
            showMessage(`Ошибка: Не удалось получить ответ от AI-сервиса. Пожалуйста, попробуйте еще раз.`);
            analysisOutputEl.textContent = 'Не удалось обобщить новости. Попробуйте еще раз.';
            return;
        }

        const result = await response.json();
        const newsAnalysisText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (newsAnalysisText) {
            analysisOutputEl.textContent = newsAnalysisText;
        } else {
            analysisOutputEl.textContent = 'Не удалось сгенерировать анализ новостей. Возможно, ответ пуст.';
            console.error("News analysis response was empty.");
        }

    } catch (error) {
        console.error("Ошибка при выполнении анализа новостей AI:", error);
        analysisOutputEl.textContent = 'Произошла ошибка при выполнении анализа новостей. Пожалуйста, проверьте консоль для получения дополнительной информации.';
        showMessage(`Не удалось получить анализ новостей. Пожалуйста, попробуйте еще раз.`);
    } finally {
        setButtonState(summarizeNewsBtn, false);
    }
}

// New Gemini-powered feature: Generate a trading signal
async function generateTradingSignal() {
    const systemPrompt = `Ты - продвинутый AI-аналитик, который предоставляет простые и понятные торговые сигналы (Покупать, Продавать, Держать) на основе анализа рынка. Твоя задача - дать сигнал и краткое, но убедительное обоснование. Отвечай только на русском языке. Твой ответ должен быть в формате "Сигнал: [Сигнал]. Обоснование: [Обоснование]".`;
    const userQuery = `На основе следующих технических индикаторов, какой торговый сигнал вы бы дали для BTC? ${JSON.stringify(indicators)}`;

    setButtonState(tradingSignalBtn, true);
    analysisOutputEl.textContent = 'AI-модель генерирует торговый сигнал... Пожалуйста, подождите.';

    try {
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            tools: [{ "google_search": {} }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        
        const response = await fetch(GEMINI_TEXT_API_URL + API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Ошибка сети: ${response.status} ${response.statusText}`);
            console.error("Ответ сервера:", await response.text());
            showMessage(`Ошибка: Не удалось получить торговый сигнал. Пожалуйста, попробуйте еще раз.`);
            analysisOutputEl.textContent = 'Не удалось получить торговый сигнал. Попробуйте еще раз.';
            return;
        }

        const result = await response.json();
        const signalText = result.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (signalText) {
            analysisOutputEl.textContent = signalText;
        } else {
            analysisOutputEl.textContent = 'Не удалось сгенерировать торговый сигнал. Возможно, ответ пуст.';
            console.error("Trading signal response was empty.");
        }
    } catch (error) {
        console.error("Ошибка при получении торгового сигнала AI:", error);
        analysisOutputEl.textContent = 'Произошла ошибка при получении торгового сигнала. Пожалуйста, проверьте консоль для получения дополнительной информации.';
        showMessage(`Не удалось получить торговый сигнал. Пожалуйста, попробуйте еще раз.`);
    } finally {
        setButtonState(tradingSignalBtn, false);
    }
}

// New Gemini-powered feature: Speak the analysis out loud
async function speakAnalysis() {
    const textToSpeak = analysisOutputEl.textContent;
    if (!textToSpeak || textToSpeak === defaultAnalysisText) {
        showMessage('Сначала выполните анализ, чтобы я мог его озвучить.');
        return;
    }

    setButtonState(speakAnalysisBtn, true);

    try {
        const payload = {
            contents: [{ parts: [{ text: textToSpeak }] }],
            generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: "Kore" }
                    }
                }
            }
        };

        const response = await fetch(GEMINI_TTS_API_URL + API_KEY, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            console.error(`Ошибка TTS: ${response.status} ${response.statusText}`);
            console.error("Ответ TTS-сервера:", await response.text());
            showMessage('Не удалось озвучить анализ. Попробуйте еще раз.');
            return;
        }

        const result = await response.json();
        const part = result?.candidates?.[0]?.content?.parts?.[0];
        const audioData = part?.inlineData?.data;
        const mimeType = part?.inlineData?.mimeType;

        if (audioData && mimeType && mimeType.startsWith("audio/")) {
            const sampleRate = parseInt(mimeType.match(/rate=(\d+)/)[1], 10);
            const pcmData = base64ToArrayBuffer(audioData);
            const pcm16 = new Int16Array(pcmData);
            const wavBlob = pcmToWav(pcm16, sampleRate);
            const audioUrl = URL.createObjectURL(wavBlob);

            if (audioPlayer) {
                audioPlayer.pause();
                audioPlayer.currentTime = 0;
            }
            audioPlayer = new Audio(audioUrl);
            audioPlayer.play().catch(e => {
                console.error("Ошибка при воспроизведении аудио:", e);
                showMessage("Не удалось автоматически воспроизвести аудио. Пожалуйста, нажмите кнопку play на проигрывателе.");
            });
            audioPlayer.onended = () => {
                URL.revokeObjectURL(audioUrl);
            };
        } else {
            console.error("TTS response was missing audio data.");
            showMessage('Не удалось озвучить анализ. Пожалуйста, попробуйте еще раз.');
        }

    } catch (error) {
        console.error("Ошибка при вызове TTS API:", error);
        showMessage('Произошла ошибка при озвучивании. Пожалуйста, проверьте консоль.');
    } finally {
        setButtonState(speakAnalysisBtn, false);
    }
}

// Utility to convert Base64 to ArrayBuffer
function base64ToArrayBuffer(base64) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

// Utility to convert PCM audio to WAV blob
function pcmToWav(pcmData, sampleRate) {
    const dataLength = pcmData.length * 2;
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    // Write WAV header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write PCM data
    let offset = 44;
    for (let i = 0; i < pcmData.length; i++, offset += 2) {
        view.setInt16(offset, pcmData[i], true);
    }

    return new Blob([view], { type: 'audio/wav' });
}

// Helper for pcmToWav
function writeString(view, offset, string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

// Utility to handle button loading states
function setButtonState(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.classList.add('animate-pulse');
        if (button.id === 'runAnalysisBtn') {
            btnText.textContent = 'Анализ...';
            btnSpinner.classList.remove('hidden');
        } else if (button.id === 'explainPredictionBtn') {
            button.textContent = 'Объяснение...';
        } else if (button.id === 'summarizeNewsBtn') {
            button.textContent = 'Обобщение...';
        } else if (button.id === 'tradingSignalBtn') {
            button.textContent = 'Получение...';
        } else if (button.id === 'speakAnalysisBtn') {
            button.textContent = 'Озвучивание...';
        }
    } else {
        button.disabled = false;
        button.classList.remove('animate-pulse');
        if (button.id === 'runAnalysisBtn') {
            btnText.textContent = 'Запустить ✨AI-анализ';
            btnSpinner.classList.add('hidden');
        } else if (button.id === 'explainPredictionBtn') {
            button.textContent = 'Объяснить ✨прогноз';
        } else if (button.id === 'summarizeNewsBtn') {
            button.textContent = 'Обобщить ✨новости';
        } else if (button.id === 'tradingSignalBtn') {
            button.textContent = 'Получить ✨торговый сигнал';
        } else if (button.id === 'speakAnalysisBtn') {
            button.textContent = 'Озвучить ✨анализ';
        }
    }
}

// Utility to show message modal
function showMessage(message) {
    modalText.textContent = message;
    modal.classList.remove('hidden');
}

// Utility to format prices with appropriate decimal places
function formatPrice(price) {
    if (price > 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (price > 1) return price.toFixed(2);
    if (price > 0.01) return price.toFixed(4);
    return price.toFixed(8);
}

// Generate mock data for the chart
function generateMockData(count) {
    return Array.from({length: count}, (_, i) => {
        const base = 110000 + i * 50;
        return base + Math.random() * 500 - 250;
    });
}
