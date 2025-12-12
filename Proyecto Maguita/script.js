// ============================================
// SIMULADOR DE LEY DE OHM - CÓDIGO COMPLETO
// ============================================

// Estado de la aplicación
const appState = {
    mode: 'free',
    isCircuitClosed: false,
    voltage: 9,
    resistance: 50,
    current: 0.18,
    power: 1.62,
    animationSpeed: 1.8,
    measurements: [],
    currentLesson: 0,
    currentChallenge: 0,
    challengeCompleted: false,
    showHint: false,
    particles: []
};

// Lecciones
const lessons = [
    {
        id: 0,
        title: "Introducción al Circuito Básico",
        instruction: "Configura el voltaje en 6V y la resistencia en 30Ω, luego cierra el circuito",
        targetVoltage: 6,
        targetResistance: 30,
        expectedCurrent: 0.2,
        explanation: "En este ejercicio básico, aplicamos la Ley de Ohm directamente: I = V/R = 6V/30Ω = 0.2A"
    },
    {
        id: 1,
        title: "Efecto del Voltaje",
        instruction: "Mantén R=50Ω constante y aumenta V de 3V a 12V. Observa cómo aumenta la corriente",
        targetVoltage: 12,
        targetResistance: 50,
        expectedCurrent: 0.24,
        explanation: "Al aumentar el voltaje manteniendo constante la resistencia, la corriente aumenta proporcionalmente: I = 12V/50Ω = 0.24A"
    },
    {
        id: 2,
        title: "Efecto de la Resistencia",
        instruction: "Mantén V=9V constante y aumenta R de 10Ω a 90Ω. La corriente disminuye",
        targetVoltage: 9,
        targetResistance: 90,
        expectedCurrent: 0.1,
        explanation: "Al aumentar la resistencia manteniendo constante el voltaje, la corriente disminuye: I = 9V/90Ω = 0.1A"
    },
    {
        id: 3,
        title: "Potencia en el Circuito",
        instruction: "Configura V=5V y R=20Ω. Observa cómo la potencia cambia con diferentes configuraciones",
        targetVoltage: 5,
        targetResistance: 20,
        expectedCurrent: 0.25,
        explanation: "La potencia se calcula como P = V²/R = (5V)²/20Ω = 1.25W, o P = V×I = 5V×0.25A = 1.25W"
    }
];

// Desafíos
const challenges = [
    {
        id: 0,
        title: "Corriente Específica",
        question: "Ajusta V y R para obtener exactamente 0.15A de corriente",
        targetCurrent: 0.15,
        tolerance: 0.01,
        difficulty: "Fácil",
        hint: "Usa V=6V y R=40Ω, o V=7.5V y R=50Ω"
    },
    {
        id: 1,
        title: "Potencia Objetivo",
        question: "Configura el circuito para generar exactamente 1.8W de potencia",
        targetPower: 1.8,
        tolerance: 0.1,
        difficulty: "Media",
        hint: "Usa V=9V y R=45Ω, o V=6V y R=20Ω"
    },
    {
        id: 2,
        title: "Resistencia Límite",
        question: "Usando máximo 12V, configura el circuito para obtener exactamente 0.05A",
        targetCurrent: 0.05,
        tolerance: 0.005,
        difficulty: "Media",
        hint: "Usa V=5V y R=100Ω"
    },
    {
        id: 3,
        title: "Máxima Corriente Segura",
        question: "Configura el circuito para obtener la máxima corriente posible sin exceder 0.5A",
        targetCurrent: 0.5,
        tolerance: 0.02,
        difficulty: "Media",
        hint: "Usa V=6V y R=12Ω"
    },
    {
        id: 4,
        title: "Potencia Mínima",
        question: "Configura el circuito para obtener exactamente 0.1W de potencia",
        targetPower: 0.1,
        tolerance: 0.02,
        difficulty: "Difícil",
        hint: "Usa V=2V y R=40Ω"
    },
    {
        id: 5,
        title: "Doble Relación",
        question: "Configura el circuito para que V/I sea exactamente 100",
        targetRatio: 100,
        tolerance: 2,
        difficulty: "Difícil",
        hint: "Usa R=100Ω exactamente"
    }
];

// Ejemplos para calculadora
const examples = [
    "Si tengo un voltaje de 12V y una resistencia de 4Ω, ¿cuál es la corriente?",
    "¿Qué resistencia necesito para obtener 0.5A con 9V?",
    "Calcular la potencia con V=6V y I=2A",
    "Si una resistencia de 100Ω disipa 4W, ¿cuál es el voltaje?"
];

// Variables globales
let canvas, ctx;
let animationId;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log("Inicializando simulador...");
    init();
});

function init() {
    // Configurar canvas
    canvas = document.getElementById('circuitCanvas');
    ctx = canvas.getContext('2d');
    
    // Inicializar partículas
    initParticles();
    
    // Configurar eventos
    setupEventListeners();
    
    // Actualizar cálculos iniciales
    updateCalculations();
    
    // Actualizar UI
    updateUI();
    updateInstructionPanel();
    updateFooter();
    
    // Iniciar animación
    animate();
    
    console.log("Simulador inicializado correctamente");
}

function setupEventListeners() {
    // Botones de modo
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            setMode(this.dataset.mode);
        });
    });
    
    // Sliders
    document.getElementById('voltageSlider').addEventListener('input', function() {
        appState.voltage = parseFloat(this.value);
        updateCalculations();
        updateUI();
        checkConditions();
    });
    
    document.getElementById('resistanceSlider').addEventListener('input', function() {
        appState.resistance = parseFloat(this.value);
        updateCalculations();
        updateUI();
        checkConditions();
    });
    
    // Interruptor
    document.getElementById('circuitSwitch').addEventListener('click', function() {
        appState.isCircuitClosed = !appState.isCircuitClosed;
        updateCalculations();
        updateUI();
        updateInstructionPanel();
        checkConditions();
    });
    
    // Botones de acción
    document.getElementById('saveBtn').addEventListener('click', saveMeasurement);
    document.getElementById('resetBtn').addEventListener('click', resetSimulation);
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
    
    // Calculadora
    document.getElementById('solveBtn').addEventListener('click', solveCalculator);
    document.getElementById('clearCalcBtn').addEventListener('click', clearCalculator);
    document.getElementById('clearResultsBtn').addEventListener('click', clearResults);
    
    // Calculadora avanzada
    document.getElementById('solveProblemBtn').addEventListener('click', solveProblem);
    
    // Ejemplos
    document.querySelectorAll('.example-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            loadExample(parseInt(this.dataset.example));
        });
    });
}

function setMode(mode) {
    appState.mode = mode;
    appState.showHint = false;
    
    // Actualizar botones activos
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });
    
    // Actualizar UI según modo
    updateUI();
    updateInstructionPanel();
    updateCalculatorVisibility();
    updateFooter();
}

function updateCalculations() {
    if (appState.isCircuitClosed && appState.resistance > 0) {
        appState.current = appState.voltage / appState.resistance;
        appState.power = appState.voltage * appState.current;
        appState.animationSpeed = Math.min(appState.current * 10, 5);
    } else {
        appState.current = 0;
        appState.power = 0;
        appState.animationSpeed = 0;
    }
    
    updateFormulas();
}

function updateFormulas() {
    document.getElementById('ohmLawCalc').textContent = 
        `${appState.voltage.toFixed(2)} = ${appState.current.toFixed(4)} × ${appState.resistance}`;
    
    document.getElementById('powerCalc').textContent = 
        `${appState.power.toFixed(3)} = ${appState.voltage.toFixed(2)} × ${appState.current.toFixed(4)}`;
    
    document.getElementById('currentCalc').textContent = 
        `${appState.current.toFixed(4)} = ${appState.voltage.toFixed(2)} / ${appState.resistance}`;
}

function updateUI() {
    // Actualizar valores
    document.getElementById('voltageValue').textContent = `${appState.voltage.toFixed(1)} V`;
    document.getElementById('resistanceValue').textContent = `${appState.resistance.toFixed(0)} Ω`;
    document.getElementById('currentValue').textContent = `${appState.current.toFixed(4)} A`;
    document.getElementById('powerValue').textContent = `${appState.power.toFixed(3)} W`;
    
    // Actualizar interruptor
    const switchBtn = document.getElementById('circuitSwitch');
    if (appState.isCircuitClosed) {
        switchBtn.innerHTML = '<i class="fas fa-play"></i> Circuito Cerrado';
        switchBtn.className = 'switch-btn circuit-closed';
    } else {
        switchBtn.innerHTML = '<i class="fas fa-pause"></i> Circuito Abierto';
        switchBtn.className = 'switch-btn circuit-open';
    }
    
    // Habilitar/deshabilitar botón Guardar
    document.getElementById('saveBtn').disabled = !appState.isCircuitClosed;
}

function updateInstructionPanel() {
    const panel = document.getElementById('instructionsPanel');
    let html = '';
    
    switch(appState.mode) {
        case 'guided':
            html = getLessonHTML();
            break;
        case 'challenge':
            html = getChallengeHTML();
            break;
        case 'calculator':
            html = getCalculatorInstructionHTML();
            break;
        default:
            html = '';
    }
    
    panel.innerHTML = html;
    
    // Reasignar eventos después de actualizar el HTML
    if (appState.mode === 'challenge') {
        const hintBtn = document.getElementById('hintToggleBtn');
        if (hintBtn) {
            hintBtn.addEventListener('click', toggleHint);
        }
        
        const nextChallengeBtn = document.getElementById('nextChallengeInlineBtn');
        if (nextChallengeBtn) {
            nextChallengeBtn.addEventListener('click', nextChallenge);
        }
        
        const retryBtn = document.getElementById('retryChallengeBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', retryChallenge);
        }
    }
}

function getLessonHTML() {
    const lesson = lessons[appState.currentLesson];
    const isComplete = checkLessonComplete();
    
    let html = `
        <div class="lesson-instruction show">
            <h3><i class="fas fa-graduation-cap"></i> Lección ${appState.currentLesson + 1}/${lessons.length}: ${lesson.title}</h3>
            <p>${lesson.instruction}</p>
            <div class="lesson-targets">
                <div class="target-item">
                    <i class="fas fa-bolt"></i>
                    <span>Voltaje objetivo: <strong>${lesson.targetVoltage}V</strong></span>
                </div>
                <div class="target-item">
                    <i class="fas fa-resistance"></i>
                    <span>Resistencia objetivo: <strong>${lesson.targetResistance}Ω</strong></span>
                </div>
            </div>
    `;
    
    if (isComplete) {
        html += `
            <div class="success-message">
                <div class="success-header">
                    <i class="fas fa-check-circle"></i>
                    <span class="success-text">¡Lección completada!</span>
                </div>
                <p class="explanation">${lesson.explanation}</p>
                ${appState.currentLesson < lessons.length - 1 ? 
                    `<button class="next-lesson-btn" onclick="nextLesson()">
                        <i class="fas fa-arrow-right"></i> Siguiente Lección
                    </button>` : 
                    '<div class="completion-badge"><i class="fas fa-trophy"></i> ¡Curso completado!</div>'}
            </div>
        `;
    }
    
    html += '</div>';
    return html;
}

function getChallengeHTML() {
    const challenge = challenges[appState.currentChallenge];
    const isComplete = checkChallengeComplete();
    
    let html = `
        <div class="challenge-instruction show">
            <div class="challenge-header">
                <h3><i class="fas fa-trophy"></i> Desafío ${appState.currentChallenge + 1}/${challenges.length}</h3>
                <div class="challenge-meta">
                    <span class="challenge-difficulty ${challenge.difficulty.toLowerCase()}">
                        ${challenge.difficulty}
                    </span>
                </div>
            </div>
            <h4 class="challenge-title">${challenge.title}</h4>
            <p class="challenge-question">${challenge.question}</p>
            
            <div class="challenge-targets">
    `;
    
    if (challenge.targetCurrent) {
        html += `
            <div class="target-display">
                <i class="fas fa-bolt"></i>
                <span>Corriente objetivo: <strong>${challenge.targetCurrent}A</strong></span>
                <span class="tolerance">(±${challenge.tolerance}A)</span>
            </div>
        `;
    } else if (challenge.targetPower) {
        html += `
            <div class="target-display">
                <i class="fas fa-fire"></i>
                <span>Potencia objetivo: <strong>${challenge.targetPower}W</strong></span>
                <span class="tolerance">(±${challenge.tolerance}W)</span>
            </div>
        `;
    } else if (challenge.targetRatio) {
        html += `
            <div class="target-display">
                <i class="fas fa-divide"></i>
                <span>V/I objetivo: <strong>${challenge.targetRatio}</strong></span>
                <span class="tolerance">(±${challenge.tolerance})</span>
            </div>
        `;
    }
    
    html += `
            </div>
            
            <div class="current-status">
                <div class="status-item">
                    <span>Tu corriente:</span>
                    <span class="status-value ${isCurrentOnTarget() ? 'on-target' : ''}">
                        ${appState.current.toFixed(4)}A
                    </span>
                </div>
                <div class="status-item">
                    <span>Tu potencia:</span>
                    <span class="status-value ${isPowerOnTarget() ? 'on-target' : ''}">
                        ${appState.power.toFixed(3)}W
                    </span>
                </div>
            </div>
            
            <div class="challenge-actions">
                <button class="hint-btn" id="hintToggleBtn">
                    <i class="fas fa-lightbulb"></i> 
                    ${appState.showHint ? 'Ocultar pista' : 'Mostrar pista'}
                </button>
            </div>
    `;
    
    if (appState.showHint) {
        html += `
            <div class="hint-text">
                <div class="hint-header">
                    <i class="fas fa-lightbulb"></i>
                    <strong>Pista:</strong>
                </div>
                <p>${challenge.hint}</p>
            </div>
        `;
    }
    
    if (isComplete) {
        html += `
            <div class="success-message challenge-success">
                <div class="success-header">
                    <i class="fas fa-trophy"></i>
                    <div>
                        <span class="success-text">🎉 ¡Desafío completado!</span>
                        <p class="success-subtext">Excelente trabajo resolviendo este desafío</p>
                    </div>
                </div>
                <div class="success-stats">
                    <div class="stat">
                        <i class="fas fa-bolt"></i>
                        <span>V: ${appState.voltage.toFixed(2)}V</span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-resistance"></i>
                        <span>R: ${appState.resistance}Ω</span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-tachometer-alt"></i>
                        <span>I: ${appState.current.toFixed(4)}A</span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-fire"></i>
                        <span>P: ${appState.power.toFixed(3)}W</span>
                    </div>
                </div>
                <div class="challenge-buttons">
                    ${appState.currentChallenge < challenges.length - 1 ? 
                        `<button class="next-challenge-btn" id="nextChallengeInlineBtn">
                            <i class="fas fa-arrow-right"></i> Siguiente Desafío
                        </button>` : ''}
                    <button class="retry-btn" id="retryChallengeBtn">
                        <i class="fas fa-redo"></i> Intentar de nuevo
                    </button>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    return html;
}

function getCalculatorInstructionHTML() {
    return `
        <div class="calculator-instruction show">
            <h3><i class="fas fa-calculator"></i> Modo Calculadora</h3>
            <p>Resuelve problemas de la Ley de Ohm de dos maneras:</p>
            <div class="calc-tips">
                <div class="calc-tip">
                    <i class="fas fa-calculator"></i>
                    <strong>Calculadora Rápida</strong>
                    <span>Ingresa 2 valores conocidos para calcular los demás</span>
                </div>
                <div class="calc-tip">
                    <i class="fas fa-edit"></i>
                    <strong>Resolvedor de Problemas</strong>
                    <span>Escribe tu problema en texto y obtén la solución paso a paso</span>
                </div>
            </div>
            <p><strong>Fórmulas disponibles:</strong><br>
            • V = I × R (Ley de Ohm)<br>
            • I = V / R<br>
            • R = V / I<br>
            • P = V × I = I² × R = V²/R</p>
        </div>
    `;
}

function updateCalculatorVisibility() {
    const isCalculatorMode = appState.mode === 'calculator';
    
    // Mostrar/ocultar elementos
    document.getElementById('calculatorPanel').style.display = isCalculatorMode ? 'block' : 'none';
    document.getElementById('calculatorResults').style.display = isCalculatorMode ? 'block' : 'none';
    document.getElementById('historyContainer').style.display = isCalculatorMode ? 'none' : 'block';
    document.getElementById('advancedCalculator').style.display = isCalculatorMode ? 'block' : 'none';
    
    // Mostrar/ocultar controles de circuito
    document.getElementById('circuitControl').style.display = isCalculatorMode ? 'none' : 'block';
    document.getElementById('actionButtons').style.display = isCalculatorMode ? 'none' : 'block';
}

function updateFooter() {
    let modeText = '';
    switch(appState.mode) {
        case 'free': modeText = 'Modo Libre'; break;
        case 'guided': modeText = `Modo Guiado - Lección ${appState.currentLesson + 1}`; break;
        case 'challenge': modeText = `Modo Desafío - Nivel ${appState.currentChallenge + 1}`; break;
        case 'calculator': modeText = 'Modo Calculadora'; break;
    }
    document.getElementById('currentMode').textContent = modeText;
}

// Funciones de validación
function checkLessonComplete() {
    const lesson = lessons[appState.currentLesson];
    return appState.isCircuitClosed &&
           Math.abs(appState.voltage - lesson.targetVoltage) < 0.5 &&
           Math.abs(appState.resistance - lesson.targetResistance) < 2 &&
           Math.abs(appState.current - lesson.expectedCurrent) < 0.02;
}

function checkChallengeComplete() {
    const challenge = challenges[appState.currentChallenge];
    
    if (!appState.isCircuitClosed) return false;
    
    if (challenge.targetCurrent) {
        return Math.abs(appState.current - challenge.targetCurrent) < challenge.tolerance;
    } else if (challenge.targetPower) {
        return Math.abs(appState.power - challenge.targetPower) < challenge.tolerance;
    } else if (challenge.targetRatio) {
        const ratio = appState.resistance; // V/I = R
        return Math.abs(ratio - challenge.targetRatio) < challenge.tolerance;
    }
    
    return false;
}

function isCurrentOnTarget() {
    const challenge = challenges[appState.currentChallenge];
    return challenge.targetCurrent && 
           Math.abs(appState.current - challenge.targetCurrent) < challenge.tolerance;
}

function isPowerOnTarget() {
    const challenge = challenges[appState.currentChallenge];
    return challenge.targetPower && 
           Math.abs(appState.power - challenge.targetPower) < challenge.tolerance;
}

function checkConditions() {
    if (appState.mode === 'challenge' && appState.isCircuitClosed) {
        const switchBtn = document.getElementById('circuitSwitch');
        if (isCurrentOnTarget() || isPowerOnTarget()) {
            switchBtn.classList.add('pulse');
        } else {
            switchBtn.classList.remove('pulse');
        }
    }
}

// Funciones de navegación
function nextLesson() {
    if (appState.currentLesson < lessons.length - 1) {
        appState.currentLesson++;
        const lesson = lessons[appState.currentLesson];
        appState.voltage = lesson.targetVoltage;
        appState.resistance = lesson.targetResistance;
        appState.isCircuitClosed = false;
        
        document.getElementById('voltageSlider').value = appState.voltage;
        document.getElementById('resistanceSlider').value = appState.resistance;
        
        updateCalculations();
        updateUI();
        updateInstructionPanel();
    }
}

function toggleHint() {
    appState.showHint = !appState.showHint;
    updateInstructionPanel();
}

function nextChallenge() {
    if (appState.currentChallenge < challenges.length - 1) {
        appState.currentChallenge++;
        appState.challengeCompleted = false;
        appState.showHint = false;
        resetForChallenge();
    }
}

function retryChallenge() {
    appState.challengeCompleted = false;
    appState.showHint = false;
    resetForChallenge();
}

function resetForChallenge() {
    appState.voltage = 9;
    appState.resistance = 50;
    appState.isCircuitClosed = false;
    
    document.getElementById('voltageSlider').value = appState.voltage;
    document.getElementById('resistanceSlider').value = appState.resistance;
    
    updateCalculations();
    updateUI();
    updateInstructionPanel();
}

// Funciones de medición
function saveMeasurement() {
    if (appState.isCircuitClosed) {
        const measurement = {
            time: new Date().toLocaleTimeString(),
            voltage: appState.voltage,
            current: appState.current,
            resistance: appState.resistance,
            power: appState.power
        };
        
        appState.measurements.unshift(measurement);
        if (appState.measurements.length > 10) {
            appState.measurements = appState.measurements.slice(0, 10);
        }
        
        updateHistory();
    }
}

function updateHistory() {
    const historyList = document.getElementById('historyList');
    
    if (appState.measurements.length === 0) {
        historyList.innerHTML = '<p class="empty-history">Sin mediciones guardadas</p>';
        return;
    }
    
    let html = '';
    appState.measurements.forEach((m, i) => {
        html += `
            <div class="history-item">
                <div class="history-time">${m.time}</div>
                <div class="history-values">
                    <div class="history-value">V: ${m.voltage.toFixed(2)}V</div>
                    <div class="history-value">I: ${m.current.toFixed(4)}A</div>
                    <div class="history-value">R: ${m.resistance}Ω</div>
                    <div class="history-value">P: ${m.power.toFixed(3)}W</div>
                </div>
            </div>
        `;
    });
    
    historyList.innerHTML = html;
}

function clearHistory() {
    appState.measurements = [];
    updateHistory();
}

function resetSimulation() {
    appState.voltage = 9;
    appState.resistance = 50;
    appState.isCircuitClosed = false;
    appState.measurements = [];
    appState.currentLesson = 0;
    appState.currentChallenge = 0;
    appState.challengeCompleted = false;
    appState.showHint = false;
    
    document.getElementById('voltageSlider').value = appState.voltage;
    document.getElementById('resistanceSlider').value = appState.resistance;
    
    updateCalculations();
    updateUI();
    updateHistory();
    updateInstructionPanel();
    updateFooter();
}

// Funciones de animación
function initParticles() {
    appState.particles = [];
    for (let i = 0; i < 15; i++) {
        appState.particles.push({
            x: 100,
            y: 150,
            progress: i / 15
        });
    }
}

function animate() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar circuito
    drawCircuit();
    
    // Dibujar partículas si el circuito está cerrado
    if (appState.isCircuitClosed && appState.animationSpeed > 0) {
        drawParticles();
    }
    
    // Continuar animación
    animationId = requestAnimationFrame(animate);
}

function drawCircuit() {
    // Cables del circuito
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    
    ctx.beginPath();
    ctx.moveTo(100, 150);
    ctx.lineTo(500, 150);
    ctx.lineTo(500, 350);
    ctx.lineTo(100, 350);
    ctx.lineTo(100, 150);
    ctx.stroke();
    
    // Batería
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(80, 230, 40, 40);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('+', 95, 245);
    ctx.fillText('-', 95, 265);
    
    // Resistencia (zigzag)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(280, 150);
    for (let i = 0; i < 8; i++) {
        ctx.lineTo(290 + i * 15, i % 2 === 0 ? 140 : 160);
    }
    ctx.stroke();
    
    // Indicador de calor en resistencia
    if (appState.isCircuitClosed && appState.power > 0) {
        const heatIntensity = Math.min(appState.power / 3, 1);
        ctx.fillStyle = `rgba(239, 68, 68, ${heatIntensity * 0.5})`;
        ctx.fillRect(280, 135, 120, 30);
    }
    
    // Interruptor
    ctx.strokeStyle = appState.isCircuitClosed ? '#10b981' : '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(450, 350);
    if (appState.isCircuitClosed) {
        ctx.lineTo(480, 350);
    } else {
        ctx.lineTo(480, 330);
    }
    ctx.stroke();
}

function drawParticles() {
    const path = [
        { x: 100, y: 150 },
        { x: 500, y: 150 },
        { x: 500, y: 350 },
        { x: 100, y: 350 }
    ];
    
    const totalLength = 800;
    
    appState.particles.forEach(particle => {
        particle.progress += 0.002 * appState.animationSpeed;
        if (particle.progress > 1) particle.progress = 0;
        
        const currentLength = particle.progress * totalLength;
        let accumulated = 0;
        let pos = { x: 100, y: 150 };
        
        for (let i = 0; i < path.length; i++) {
            const next = path[(i + 1) % path.length];
            const segmentLength = Math.sqrt(
                Math.pow(next.x - path[i].x, 2) + 
                Math.pow(next.y - path[i].y, 2)
            );
            
            if (accumulated + segmentLength >= currentLength) {
                const ratio = (currentLength - accumulated) / segmentLength;
                pos = {
                    x: path[i].x + (next.x - path[i].x) * ratio,
                    y: path[i].y + (next.y - path[i].y) * ratio
                };
                break;
            }
            accumulated += segmentLength;
        }
        
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

// ============================================
// FUNCIONES DE CALCULADORA - MEJORADAS
// ============================================

function solveCalculator() {
    // Obtener valores
    const v = parseFloat(document.getElementById('calcVoltage').value) || 0;
    const i = parseFloat(document.getElementById('calcCurrent').value) || 0;
    const r = parseFloat(document.getElementById('calcResistance').value) || 0;
    const p = parseFloat(document.getElementById('calcPower').value) || 0;
    
    // Contar valores ingresados
    const enteredValues = [v, i, r, p].filter(val => val > 0).length;
    
    if (enteredValues < 2) {
        showError('Ingresa al menos 2 valores para calcular los demás');
        return;
    }
    
    // Calcular valores faltantes
    const results = calculateMissingValues(v, i, r, p);
    
    // Mostrar resultados
    displayResults(results);
}

function calculateMissingValues(v, i, r, p) {
    const results = { v, i, r, p };
    
    // Usar Ley de Ohm y fórmulas de potencia
    if (v > 0 && r > 0) {
        results.i = v / r;
        results.p = v * results.i;
    } else if (v > 0 && i > 0) {
        results.r = v / i;
        results.p = v * i;
    } else if (i > 0 && r > 0) {
        results.v = i * r;
        results.p = results.v * i;
    } else if (v > 0 && p > 0) {
        results.i = p / v;
        results.r = v / results.i;
    } else if (i > 0 && p > 0) {
        results.v = p / i;
        results.r = results.v / i;
    } else if (r > 0 && p > 0) {
        results.i = Math.sqrt(p / r);
        results.v = results.i * r;
    }
    
    return results;
}

function displayResults(results) {
    let html = '';
    
    html += `
        <div class="result-item highlight">
            <div class="result-equation">V = I × R</div>
            <div class="result-value">${results.v.toFixed(4)} V</div>
            <div class="result-explanation">Voltaje calculado</div>
        </div>
        
        <div class="result-item highlight">
            <div class="result-equation">I = V / R</div>
            <div class="result-value">${results.i.toFixed(4)} A</div>
            <div class="result-explanation">Corriente calculada</div>
        </div>
        
        <div class="result-item highlight">
            <div class="result-equation">R = V / I</div>
            <div class="result-value">${results.r.toFixed(4)} Ω</div>
            <div class="result-explanation">Resistencia calculada</div>
        </div>
        
        <div class="result-item highlight">
            <div class="result-equation">P = V × I</div>
            <div class="result-value">${results.p.toFixed(4)} W</div>
            <div class="result-explanation">Potencia calculada</div>
        </div>
    `;
    
    document.getElementById('resultsContent').innerHTML = html;
    
    // Remover highlight después de 1 segundo
    setTimeout(() => {
        document.querySelectorAll('.result-item').forEach(item => {
            item.classList.remove('highlight');
        });
    }, 1000);
}

function clearCalculator() {
    document.getElementById('calcVoltage').value = '';
    document.getElementById('calcCurrent').value = '';
    document.getElementById('calcResistance').value = '';
    document.getElementById('calcPower').value = '';
    clearResults();
}

function clearResults() {
    document.getElementById('resultsContent').innerHTML = 
        '<p class="empty-results">Ingresa valores y haz clic en "Resolver"</p>';
}

function showError(message) {
    document.getElementById('resultsContent').innerHTML = `
        <div class="result-item" style="border-left-color: #ef4444;">
            <div class="result-equation" style="color: #ef4444;">Error</div>
            <div class="result-explanation">${message}</div>
        </div>
    `;
}

function loadExample(exampleId) {
    if (exampleId >= 1 && exampleId <= 4) {
        document.getElementById('problemText').value = examples[exampleId - 1];
    }
}

function solveProblem() {
    const problem = document.getElementById('problemText').value.trim();
    
    if (!problem) {
        showSolutionError('Por favor, ingresa un problema. Usa los botones de ejemplo si necesitas ayuda.');
        return;
    }
    
    // Análisis del problema
    const solution = analyzeProblemText(problem);
    displaySolution(solution);
}

// FUNCIÓN MEJORADA PARA ANALIZAR PROBLEMAS DE TEXTO
function analyzeProblemText(problem) {
    console.log("Analizando problema:", problem);
    
    const lowerProblem = problem.toLowerCase().trim();
    let steps = [];
    let result = "";
    
    // Extraer todos los números del problema (incluyendo decimales)
    const numberMatches = problem.match(/\d+(\.\d+)?/g);
    const numbers = numberMatches ? numberMatches.map(n => parseFloat(n)) : [];
    
    console.log("Números encontrados:", numbers);
    
    // Intentar detectar unidades y valores
    let v = 0, i = 0, r = 0, p = 0;
    
    // Patrones de búsqueda mejorados
    const voltagePatterns = [
        /\b(\d+(?:\.\d+)?)\s*(?:v|volt|voltios|voltaje)\b/i,
        /\bvoltaje\s*(?:de|es|=\s*)?(\d+(?:\.\d+)?)/i,
        /\bv\s*(?:=|\s)?\s*(\d+(?:\.\d+)?)/i
    ];
    
    const currentPatterns = [
        /\b(\d+(?:\.\d+)?)\s*(?:a|amp|amperios|corriente)\b/i,
        /\bcorriente\s*(?:de|es|=\s*)?(\d+(?:\.\d+)?)/i,
        /\bi\s*(?:=|\s)?\s*(\d+(?:\.\d+)?)/i
    ];
    
    const resistancePatterns = [
        /\b(\d+(?:\.\d+)?)\s*(?:Ω|ohm|ohmios|resistencia)\b/i,
        /\bresistencia\s*(?:de|es|=\s*)?(\d+(?:\.\d+)?)/i,
        /\br\s*(?:=|\s)?\s*(\d+(?:\.\d+)?)/i
    ];
    
    const powerPatterns = [
        /\b(\d+(?:\.\d+)?)\s*(?:w|watt|vatios|potencia)\b/i,
        /\bpotencia\s*(?:de|es|=\s*)?(\d+(?:\.\d+)?)/i,
        /\bp\s*(?:=|\s)?\s*(\d+(?:\.\d+)?)/i
    ];
    
    // Buscar voltaje
    for (const pattern of voltagePatterns) {
        const match = problem.match(pattern);
        if (match && match[1]) {
            v = parseFloat(match[1]);
            break;
        }
    }
    
    // Buscar corriente
    for (const pattern of currentPatterns) {
        const match = problem.match(pattern);
        if (match && match[1]) {
            i = parseFloat(match[1]);
            break;
        }
    }
    
    // Buscar resistencia
    for (const pattern of resistancePatterns) {
        const match = problem.match(pattern);
        if (match && match[1]) {
            r = parseFloat(match[1]);
            break;
        }
    }
    
    // Buscar potencia
    for (const pattern of powerPatterns) {
        const match = problem.match(pattern);
        if (match && match[1]) {
            p = parseFloat(match[1]);
            break;
        }
    }
    
    console.log("Valores detectados con patrones:", { v, i, r, p });
    
    // Si no detectamos valores con patrones, intentar asignar por orden y contexto
    if (numbers.length >= 2 && (v === 0 && i === 0 && r === 0 && p === 0)) {
        // Asignación por contexto
        if (lowerProblem.includes('voltaje') && lowerProblem.includes('resistencia')) {
            v = numbers[0] || 0;
            r = numbers[1] || 0;
        } else if (lowerProblem.includes('corriente') && lowerProblem.includes('resistencia')) {
            i = numbers[0] || 0;
            r = numbers[1] || 0;
        } else if (lowerProblem.includes('voltaje') && lowerProblem.includes('corriente')) {
            v = numbers[0] || 0;
            i = numbers[1] || 0;
        } else if (lowerProblem.includes('potencia') && lowerProblem.includes('resistencia')) {
            p = numbers[0] || 0;
            r = numbers[1] || 0;
        } else if (lowerProblem.includes('potencia') && lowerProblem.includes('corriente')) {
            p = numbers[0] || 0;
            i = numbers[1] || 0;
        } else if (lowerProblem.includes('potencia') && lowerProblem.includes('voltaje')) {
            p = numbers[0] || 0;
            v = numbers[1] || 0;
        } else {
            // Asignar en orden si hay 2 números
            if (numbers.length === 2) {
                v = numbers[0];
                r = numbers[1];
            } else if (numbers.length === 3) {
                v = numbers[0];
                i = numbers[1];
                r = numbers[2];
            }
        }
    }
    
    // Determinar qué se pregunta
    let whatToFind = '';
    
    if (lowerProblem.includes('¿cuál es la corriente') || 
        lowerProblem.includes('calcular la corriente') ||
        lowerProblem.includes('cuál es i') ||
        lowerProblem.includes('hallar la corriente') ||
        lowerProblem.includes('qué corriente')) {
        whatToFind = 'I';
    } else if (lowerProblem.includes('¿cuál es el voltaje') || 
               lowerProblem.includes('calcular el voltaje') ||
               lowerProblem.includes('cuál es v') ||
               lowerProblem.includes('hallar el voltaje') ||
               lowerProblem.includes('qué voltaje')) {
        whatToFind = 'V';
    } else if (lowerProblem.includes('¿qué resistencia') || 
               lowerProblem.includes('calcular la resistencia') ||
               lowerProblem.includes('cuál es r') ||
               lowerProblem.includes('hallar la resistencia') ||
               lowerProblem.includes('qué resistencia')) {
        whatToFind = 'R';
    } else if (lowerProblem.includes('¿cuál es la potencia') || 
               lowerProblem.includes('calcular la potencia') ||
               lowerProblem.includes('cuál es p') ||
               lowerProblem.includes('hallar la potencia') ||
               lowerProblem.includes('qué potencia')) {
        whatToFind = 'P';
    }
    
    console.log("¿Qué buscar?", whatToFind);
    console.log("Valores finales:", { v, i, r, p });
    
    // Resolver según lo que se pide y los valores disponibles
    if (whatToFind === 'I' && v > 0 && r > 0) {
        const calculatedI = v / r;
        result = `La corriente es ${calculatedI.toFixed(4)} A`;
        steps = [
            "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
            `• Voltaje (V) = ${v} V`,
            `• Resistencia (R) = ${r} Ω`,
            "",
            "✅ <strong>Paso 2: Aplicar Ley de Ohm</strong>",
            `Fórmula: I = V / R`,
            `Cálculo: I = ${v} / ${r}`,
            `Resultado: I = ${calculatedI.toFixed(4)} A`,
            "",
            "✅ <strong>Paso 3: Interpretación</strong>",
            `Con un voltaje de ${v}V y una resistencia de ${r}Ω, `,
            `la corriente que circula por el circuito es de ${calculatedI.toFixed(4)}A.`
        ];
    } 
    else if (whatToFind === 'V' && i > 0 && r > 0) {
        const calculatedV = i * r;
        result = `El voltaje es ${calculatedV.toFixed(4)} V`;
        steps = [
            "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
            `• Corriente (I) = ${i} A`,
            `• Resistencia (R) = ${r} Ω`,
            "",
            "✅ <strong>Paso 2: Aplicar Ley de Ohm</strong>",
            `Fórmula: V = I × R`,
            `Cálculo: V = ${i} × ${r}`,
            `Resultado: V = ${calculatedV.toFixed(4)} V`,
            "",
            "✅ <strong>Paso 3: Interpretación</strong>",
            `Con una corriente de ${i}A y una resistencia de ${r}Ω, `,
            `el voltaje necesario es de ${calculatedV.toFixed(4)}V.`
        ];
    }
    else if (whatToFind === 'R' && v > 0 && i > 0) {
        const calculatedR = v / i;
        result = `La resistencia es ${calculatedR.toFixed(4)} Ω`;
        steps = [
            "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
            `• Voltaje (V) = ${v} V`,
            `• Corriente (I) = ${i} A`,
            "",
            "✅ <strong>Paso 2: Aplicar Ley de Ohm</strong>",
            `Fórmula: R = V / I`,
            `Cálculo: R = ${v} / ${i}`,
            `Resultado: R = ${calculatedR.toFixed(4)} Ω`,
            "",
            "✅ <strong>Paso 3: Interpretación</strong>",
            `Con un voltaje de ${v}V y una corriente de ${i}A, `,
            `la resistencia del circuito es de ${calculatedR.toFixed(4)}Ω.`
        ];
    }
    else if (whatToFind === 'P') {
        if (v > 0 && i > 0) {
            const calculatedP = v * i;
            result = `La potencia es ${calculatedP.toFixed(4)} W`;
            steps = [
                "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
                `• Voltaje (V) = ${v} V`,
                `• Corriente (I) = ${i} A`,
                "",
                "✅ <strong>Paso 2: Calcular potencia</strong>",
                `Fórmula: P = V × I`,
                `Cálculo: P = ${v} × ${i}`,
                `Resultado: P = ${calculatedP.toFixed(4)} W`,
                "",
                "✅ <strong>Paso 3: Interpretación</strong>",
                `La potencia disipada en el circuito es de ${calculatedP.toFixed(4)}W.`
            ];
        } else if (v > 0 && r > 0) {
            const calculatedP = (v * v) / r;
            result = `La potencia es ${calculatedP.toFixed(4)} W`;
            steps = [
                "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
                `• Voltaje (V) = ${v} V`,
                `• Resistencia (R) = ${r} Ω`,
                "",
                "✅ <strong>Paso 2: Calcular potencia</strong>",
                `Fórmula: P = V² / R`,
                `Cálculo: P = (${v})² / ${r} = ${v*v} / ${r}`,
                `Resultado: P = ${calculatedP.toFixed(4)} W`,
                "",
                "✅ <strong>Paso 3: Interpretación</strong>",
                `La potencia disipada en la resistencia es de ${calculatedP.toFixed(4)}W.`
            ];
        } else if (i > 0 && r > 0) {
            const calculatedP = i * i * r;
            result = `La potencia es ${calculatedP.toFixed(4)} W`;
            steps = [
                "✅ <strong>Paso 1: Identificar valores conocidos</strong>",
                `• Corriente (I) = ${i} A`,
                `• Resistencia (R) = ${r} Ω`,
                "",
                "✅ <strong>Paso 2: Calcular potencia</strong>",
                `Fórmula: P = I² × R`,
                `Cálculo: P = (${i})² × ${r} = ${i*i} × ${r}`,
                `Resultado: P = ${calculatedP.toFixed(4)} W`,
                "",
                "✅ <strong>Paso 3: Interpretación</strong>",
                `La potencia disipada en la resistencia es de ${calculatedP.toFixed(4)}W.`
            ];
        }
    }
    // Intentar resolver aunque no se especifique claramente qué se busca
    else if (v > 0 && r > 0) {
        const calculatedI = v / r;
        const calculatedP = v * calculatedI;
        result = `Corriente: ${calculatedI.toFixed(4)} A, Potencia: ${calculatedP.toFixed(4)} W`;
        steps = [
            "✅ <strong>Paso 1: Valores proporcionados</strong>",
            `• Voltaje (V) = ${v} V`,
            `• Resistencia (R) = ${r} Ω`,
            "",
            "✅ <strong>Paso 2: Calcular corriente</strong>",
            `Fórmula: I = V / R`,
            `Cálculo: I = ${v} / ${r}`,
            `Resultado: I = ${calculatedI.toFixed(4)} A`,
            "",
            "✅ <strong>Paso 3: Calcular potencia</strong>",
            `Fórmula: P = V × I`,
            `Cálculo: P = ${v} × ${calculatedI.toFixed(4)}`,
            `Resultado: P = ${calculatedP.toFixed(4)} W`,
            "",
            "✅ <strong>Resumen</strong>",
            `Con ${v}V y ${r}Ω:`,
            `• Corriente: ${calculatedI.toFixed(4)}A`,
            `• Potencia: ${calculatedP.toFixed(4)}W`
        ];
    }
    else if (v > 0 && i > 0) {
        const calculatedR = v / i;
        const calculatedP = v * i;
        result = `Resistencia: ${calculatedR.toFixed(4)} Ω, Potencia: ${calculatedP.toFixed(4)} W`;
        steps = [
            "✅ <strong>Paso 1: Valores proporcionados</strong>",
            `• Voltaje (V) = ${v} V`,
            `• Corriente (I) = ${i} A`,
            "",
            "✅ <strong>Paso 2: Calcular resistencia</strong>",
            `Fórmula: R = V / I`,
            `Cálculo: R = ${v} / ${i}`,
            `Resultado: R = ${calculatedR.toFixed(4)} Ω`,
            "",
            "✅ <strong>Paso 3: Calcular potencia</strong>",
            `Fórmula: P = V × I`,
            `Cálculo: P = ${v} × ${i}`,
            `Resultado: P = ${calculatedP.toFixed(4)} W`
        ];
    }
    else if (i > 0 && r > 0) {
        const calculatedV = i * r;
        const calculatedP = i * i * r;
        result = `Voltaje: ${calculatedV.toFixed(4)} V, Potencia: ${calculatedP.toFixed(4)} W`;
        steps = [
            "✅ <strong>Paso 1: Valores proporcionados</strong>",
            `• Corriente (I) = ${i} A`,
            `• Resistencia (R) = ${r} Ω`,
            "",
            "✅ <strong>Paso 2: Calcular voltaje</strong>",
            `Fórmula: V = I × R`,
            `Cálculo: V = ${i} × ${r}`,
            `Resultado: V = ${calculatedV.toFixed(4)} V`,
            "",
            "✅ <strong>Paso 3: Calcular potencia</strong>",
            `Fórmula: P = I² × R`,
            `Cálculo: P = (${i})² × ${r} = ${i*i} × ${r}`,
            `Resultado: P = ${calculatedP.toFixed(4)} W`
        ];
    }
    
    // Si no se pudo resolver
    if (!result) {
        result = "No se pudo resolver automáticamente.";
        steps = [
            "⚠️ <strong>Problema detectado</strong>",
            "No se pudieron identificar suficientes valores para resolver el problema.",
            "",
            "📝 <strong>Sugerencias:</strong>",
            "1. Asegúrate de incluir al menos 2 valores numéricos",
            "2. Especifica claramente qué quieres calcular",
            "3. Usa unidades (V, A, Ω, W)",
            "4. Ejemplos válidos:",
            "   • 'Si tengo 12V y 4Ω, ¿cuál es la corriente?'",
            "   • 'Calcular la potencia con V=6V y I=2A'",
            "   • '¿Qué resistencia necesito para 0.5A con 9V?'",
            "",
            "💡 <strong>Prueba con uno de los ejemplos:</strong>",
            "Usa los botones de ejemplo para cargar problemas de muestra."
        ];
    }
    
    console.log("Resultado final:", { steps, result });
    return { steps, result };
}

// FUNCIÓN MEJORADA PARA MOSTRAR SOLUCIONES
function displaySolution(solution) {
    let html = '';
    
    // Mostrar pasos con mejor formato
    solution.steps.forEach(step => {
        if (step.includes('<strong>') || step.includes('✅') || step.includes('⚠️') || step.includes('📝') || step.includes('💡')) {
            // Es un título o encabezado especial
            html += `
                <div class="solution-step">
                    <div class="step-content">${step}</div>
                </div>
            `;
        } else if (step.trim() === '') {
            // Línea vacía para separación
            html += `<div style="height: 10px;"></div>`;
        } else if (step.startsWith('•') || step.startsWith('   •')) {
            // Elemento de lista
            html += `
                <div class="solution-step" style="margin-left: 20px;">
                    <div class="step-content">${step}</div>
                </div>
            `;
        } else {
            // Texto normal
            html += `
                <div class="solution-step">
                    <div class="step-content">${step}</div>
                </div>
            `;
        }
    });
    
    if (solution.result) {
        html += `
            <div class="final-result">
                <p><i class="fas fa-check-circle"></i> <strong>Resultado:</strong> ${solution.result}</p>
            </div>
        `;
    }
    
    document.getElementById('solutionContainer').innerHTML = html;
}

function showSolutionError(message) {
    document.getElementById('solutionContainer').innerHTML = `
        <div class="solution-step">
            <div class="step-content" style="color: #ef4444;">
                <i class="fas fa-exclamation-triangle"></i> ${message}
            </div>
        </div>
    `;
}

// Exportar funciones para uso global
window.nextLesson = nextLesson;
window.nextChallenge = nextChallenge;
window.retryChallenge = retryChallenge;
window.toggleHint = toggleHint;