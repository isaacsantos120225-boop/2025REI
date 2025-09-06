document.addEventListener('DOMContentLoaded', () => {
    const rsvpButton = document.getElementById('rsvp-button');
    const modal = document.getElementById('rsvp-modal');
    const closeButton = document.querySelector('.close-button');
    const confirmButton = document.getElementById('confirm-button');
    const guestNameInput = document.getElementById('guest-name');
    const clickToStart = document.getElementById('click-to-start');
    const invitationCard = document.getElementById('invitation-card');
    const audioControl = document.getElementById('audio-control');
    const muteButton = document.getElementById('mute-button');
    const guestCountInput = document.getElementById('guest-count');

    let audioContext;
    let audioBuffer;
    let sourceNode;
    let isPlaying = false;
    let isMuted = false;

    // --- Audio Setup ---
    async function setupAudio() {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            try {
                const response = await fetch('theme.mp3');
                const arrayBuffer = await response.arrayBuffer();
                audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
            } catch (error) {
                console.error("Failed to load or decode audio file:", error);
            }
        }
    }

    function playAudio() {
        if (!audioBuffer || isPlaying) return;
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        sourceNode = audioContext.createBufferSource();
        sourceNode.buffer = audioBuffer;
        sourceNode.loop = true;
        sourceNode.connect(audioContext.destination);
        sourceNode.start(0);
        isPlaying = true;
        isMuted = false;
        muteButton.textContent = '🔊';
    }

    function stopAudio() {
        if (sourceNode) {
            sourceNode.stop();
            isPlaying = false;
        }
    }
    
    function toggleMute() {
        if (!audioContext) return;
        if (isMuted) {
            audioContext.resume();
            muteButton.textContent = '🔊';
        } else {
            audioContext.suspend();
            muteButton.textContent = '🔇';
        }
        isMuted = !isMuted;
    }

    // --- Initial interaction ---
    clickToStart.addEventListener('click', async () => {
        clickToStart.classList.add('hidden');
        invitationCard.classList.add('visible');
        audioControl.classList.remove('hidden');
        await setupAudio();
        playAudio();
    }, { once: true });

    muteButton.addEventListener('click', toggleMute);

    // --- Modal Logic ---
    rsvpButton.addEventListener('click', () => {
        modal.classList.add('visible');
    });

    closeButton.addEventListener('click', () => {
        modal.classList.remove('visible');
    });

    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.classList.remove('visible');
        }
    });

    confirmButton.addEventListener('click', () => {
        const guestName = guestNameInput.value.trim();
        const guestCount = Math.max(1, parseInt(guestCountInput.value || '1', 10));
        if (guestName === "") {
            alert("Por favor, digite seu nome.");
            return;
        }

        const phoneNumber = "552193152764"; // Número de telefone para o WhatsApp
        const message = `Olá! Confirmo presença no aniversário de 1 aninho do Isaac.\n\nNome: ${guestName}\nPessoas: ${guestCount}`;
        
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, '_blank');
        
        modal.classList.remove('visible');
        guestNameInput.value = "";
        guestCountInput.value = "1";
    });
});