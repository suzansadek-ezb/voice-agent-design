(() => {
  const body = document.body;
  const STATE = {
    IDLE: "idle",
    LISTENING: "listening",
    PROCESSING: "processing",
  };

  let currentState = STATE.IDLE;
  let timerInterval = null;
  let elapsedSeconds = 1; // start at 0:01 like the Figma

  const launcher = document.querySelector(".voice-launcher");
  const voiceCard = document.querySelector(".voice-card");
  const timerLabel = document.getElementById("voice-timer-label");
  const micButton = document.getElementById("voice-mic-button");
  const hangupButton = document.getElementById("voice-hangup-button");
  const closeButton = document.querySelector(".voice-close");

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }

  function clearTimer() {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    clearTimer();
    elapsedSeconds = 1;
    timerLabel.textContent = formatTime(elapsedSeconds);
    timerInterval = window.setInterval(() => {
      elapsedSeconds += 1;
      timerLabel.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function setState(nextState) {
    if (currentState === nextState) return;
    currentState = nextState;

    body.classList.remove("is-idle", "is-listening", "is-processing");
    switch (nextState) {
      case STATE.LISTENING:
        body.classList.add("is-listening");
        voiceCard.setAttribute("aria-hidden", "false");
        micButton.setAttribute("aria-pressed", "true");
        startTimer();
        break;
      case STATE.PROCESSING:
        body.classList.add("is-processing");
        voiceCard.setAttribute("aria-hidden", "false");
        micButton.setAttribute("aria-pressed", "false");
        clearTimer();
        timerLabel.textContent = "Processing…";
        break;
      case STATE.IDLE:
      default:
        body.classList.add("is-idle");
        voiceCard.setAttribute("aria-hidden", "true");
        micButton.setAttribute("aria-pressed", "false");
        clearTimer();
        timerLabel.textContent = "0:01";
        break;
    }
  }

  function openAssistant() {
    if (!voiceCard) return;
    setState(STATE.LISTENING);
  }

  function closeAssistant() {
    setState(STATE.IDLE);
  }

  if (launcher) {
    launcher.addEventListener("click", openAssistant);
  }

  if (closeButton) {
    closeButton.addEventListener("click", closeAssistant);
  }

  if (hangupButton) {
    hangupButton.addEventListener("click", closeAssistant);
  }

  if (micButton) {
    micButton.addEventListener("click", () => {
      if (currentState === STATE.LISTENING) {
        setState(STATE.PROCESSING);
      } else if (currentState === STATE.PROCESSING) {
        setState(STATE.LISTENING);
      } else if (currentState === STATE.IDLE) {
        openAssistant();
      }
    });
  }

  // Keyboard: Escape closes the assistant when open
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (currentState === STATE.LISTENING || currentState === STATE.PROCESSING)) {
      event.preventDefault();
      closeAssistant();
    }
  });
})();

