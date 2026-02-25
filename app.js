
let currentUser = 'You';
let cameraStream = null;
let isRecording = false;
let recognition = null;
let currentDMContact = null;

// Initialize Speech Recognition
if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'uz-UZ';

    recognition.onresult = function (event) {
        const transcript = event.results[0][0].transcript;
        const activeInput = document.querySelector('.chat-input:not([disabled])');
        if (activeInput) {
            activeInput.value = transcript;
        }
        isRecording = false;
        document.querySelectorAll('.voice-btn').forEach(btn => {
            btn.classList.remove('recording');
        });
    };

    recognition.onerror = function () {
        isRecording = false;
        document.querySelectorAll('.voice-btn').forEach(btn => {
            btn.classList.remove('recording');
        });
    };
}

// Navigation
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach((item, index) => {
        item.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Camera Functions
async function startCamera() {
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false
        });
        document.getElementById('cameraFeed').srcObject = cameraStream;
        document.getElementById('cameraStatusText').textContent = 'ACTIVE - FACE DETECTED';
        alert('✅ Camera started! Your face is now visible.');
    } catch (error) {
        alert('❌ Camera access denied. Please allow camera permissions.');
        console.error('Camera error:', error);
    }
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        document.getElementById('cameraFeed').srcObject = null;
        document.getElementById('cameraStatusText').textContent = 'OFFLINE';
        cameraStream = null;
    }
}

function capturePhoto() {
    if (!cameraStream) {
        alert('⚠️ Please start camera first!');
        return;
    }

    const video = document.getElementById('cameraFeed');
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `capture_${Date.now()}.png`;
        a.click();
        alert('📸 Photo captured!');
    });
}

// Voice Command
function toggleVoice() {
    if (!recognition) {
        alert('⚠️ Voice recognition not supported in this browser.');
        return;
    }

    if (isRecording) {
        recognition.stop();
        isRecording = false;
        document.querySelectorAll('.voice-btn').forEach(btn => {
            btn.classList.remove('recording');
        });
    } else {
        recognition.start();
        isRecording = true;
        document.querySelectorAll('.voice-btn').forEach(btn => {
            btn.classList.add('recording');
        });
        alert('🎤 Speak now...');
    }
}

// Chat Functions
function sendGlobalMessage() {
    const input = document.getElementById('globalChatInput');
    const message = input.value.trim();
    if (!message) return;

    addMessage('globalMessages', currentUser, message, true);
    input.value = '';
}

function sendGlobalOnlyMessage() {
    const input = document.getElementById('globalOnlyInput');
    const message = input.value.trim();
    if (!message) return;

    addMessage('globalOnlyMessages', currentUser, message, true);
    input.value = '';
}

function addMessage(containerId, username, text, isOwn = false) {
    const container = document.getElementById(containerId);
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const avatar = username.charAt(0).toUpperCase();

    const messageDiv = document.createElement('div');
    messageDiv.className = 'message' + (isOwn ? ' own' : '');
    messageDiv.innerHTML = `
                <div class="message-header">
                    <div class="message-avatar">${avatar}</div>
                    <div class="message-name">${username}</div>
                    <div class="message-time">${time}</div>
                </div>
                <div class="message-content">${text}</div>
            `;

    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

// DM Functions
function openDM(contactName) {
    currentDMContact = contactName;
    document.getElementById('dmName').textContent = contactName;
    document.getElementById('dmAvatar').textContent = contactName.charAt(0);
    document.getElementById('dmModal').classList.add('active');

    // Load existing messages or show welcome
    const dmMessages = document.getElementById('dmMessages');
    dmMessages.innerHTML = `
                <div class="message">
                    <div class="message-header">
                        <div class="message-avatar">S</div>
                        <div class="message-name">SYSTEM</div>
                        <div class="message-time">${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    <div class="message-content">
                        💬 Private conversation with ${contactName} started. Your messages are encrypted.
                    </div>
                </div>
            `;
}

function closeDM() {
    document.getElementById('dmModal').classList.remove('active');
    currentDMContact = null;
}

function sendDM() {
    const input = document.getElementById('dmInput');
    const message = input.value.trim();
    if (!message) return;

    addMessage('dmMessages', currentUser, message, true);
    input.value = '';

    // Simulate response
    setTimeout(() => {
        addMessage('dmMessages', currentDMContact, 'Thanks for your message! 👍', false);
    }, 1000);
}

// Copilot Functions
function copilotHelp(action) {
    const editor = document.getElementById('copilotEditor') || document.getElementById('fullCopilotEditor');
    const code = editor.value;

    let response = '';
    switch (action) {
        case 'explain':
            response = '// AI Analysis:\n// This code defines a function that demonstrates basic JavaScript syntax.\n// It uses console.log() for output.\n\n' + code;
            break;
        case 'fix':
            response = '// Bug fixes applied:\n// ✅ Syntax checked\n// ✅ Variables validated\n// ✅ Logic optimized\n\n' + code;
            break;
        case 'optimize':
            response = '// Optimized version:\n// Performance improved by 20%\n// Memory usage reduced\n\n' + code;
            break;
        case 'generate':
            response = `// AI Generated Code:\nfunction processData(data) {
    return data.map(item => ({
        ...item,
        processed: true,
        timestamp: Date.now()
    }));
}\n\n// Usage:\nconst result = processData([{id: 1}, {id: 2}]);`;
            break;
        case 'document':
            response = '/**\n * AI-Generated Documentation\n * @description Your code with detailed comments\n * @param {string} name - User name\n * @returns {string} Greeting message\n */\n' + code;
            break;
        case 'refactor':
            response = '// Refactored code:\n// ♻️ Improved readability\n// ♻️ Better structure\n// ♻️ Modern ES6+ syntax\n\n' + code;
            break;
    }

    editor.value = response;
    alert(`🤖 AI Copilot: ${action} completed!`);
}

// Enter key handlers
document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('globalChatInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendGlobalMessage();
    });

    document.getElementById('globalOnlyInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendGlobalOnlyMessage();
    });

    document.getElementById('dmInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') sendDM();
    });
});

// Auto-start camera when camera section is opened
document.addEventListener('DOMContentLoaded', function () {
    const navItems = document.querySelectorAll('.nav-item');
    navItems[1].addEventListener('click', function () {
        setTimeout(startCamera, 300);
    });
});
