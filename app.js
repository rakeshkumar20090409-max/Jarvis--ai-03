
"use strict";

const $ = (id) => document.getElementById(id);

const commandInput = $("command");
const sendButton = $("send");
const micButton = $("mic");
const chat = $("chat");
const statusText = $("status");
const brainStatus = $("brainStatus");
const stopButton = $("stop");
const languageSelect = $("language");
const replyLanguage = $("replyLanguage");

let recognition = null;
let listening = false;

function addMessage(sender, message) {
  const box = document.createElement("div");
  box.className = sender === "JARVIS"
    ? "message jarvis-message"
    : "message user-message";

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = sender;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  box.append(label, paragraph);
  chat.appendChild(box);
  chat.scrollTop = chat.scrollHeight;
}

function speak(message) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = replyLanguage.value || "en-IN";
  utterance.rate = 1;
  utterance.pitch = 0.95;

  window.speechSynthesis.speak(utterance);
}

function reply(message) {
  addMessage("JARVIS", message);
  speak(message);
}

function openWebsite(url) {
  window.open(url, "_blank");
}

function getReply(text) {
  const input = text.toLowerCase().trim();
  const tamil = replyLanguage.value === "ta-IN";

  if (
    input.includes("hello") ||
    input.includes("hi jarvis") ||
    input.includes("வணக்கம்")
  ) {
    return tamil
      ? "வணக்கம்! நான் ஜார்விஸ். உங்களுக்கு எப்படி உதவ வேண்டும்?"
      : "Hello! I am JARVIS. How can I help you?";
  }

  if (input.includes("how are you")) {
    return tamil
      ? "நான் நன்றாக செயல்படுகிறேன். உங்களுக்கு உதவ தயாராக இருக்கிறேன்."
      : "All systems are functioning. I am ready to assist you.";
  }

  if (input.includes("time") || input.includes("நேரம்")) {
    const time = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit"
    });

    return tamil
      ? "இப்போது நேரம் " + time
      : "The current time is " + time;
  }

  if (input.includes("date") || input.includes("தேதி")) {
    const date = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    return tamil
      ? "இன்றைய தேதி " + date
      : "Today's date is " + date;
  }

  if (input.includes("open youtube")) {
    openWebsite("https://www.youtube.com");
    return tamil ? "யூடியூப் திறக்கப்படுகிறது." : "Opening YouTube.";
  }

  if (input.includes("open google")) {
    openWebsite("https://www.google.com");
    return tamil ? "கூகுள் திறக்கப்படுகிறது." : "Opening Google.";
  }

  if (input.includes("open gmail")) {
    openWebsite("https://mail.google.com");
    return tamil ? "ஜிமெயில் திறக்கப்படுகிறது." : "Opening Gmail.";
  }

  if (input.includes("open maps")) {
    openWebsite("https://maps.google.com");
    return tamil ? "மேப்ஸ் திறக்கப்படுகிறது." : "Opening Google Maps.";
  }

  if (input.startsWith("search ")) {
    const query = input.slice(7).trim();

    if (query) {
      openWebsite(
        "https://www.google.com/search?q=" +
        encodeURIComponent(query)
      );

      return tamil
        ? "கூகுளில் தேடுகிறேன்."
        : "Searching Google for " + query;
    }
  }

  if (input.includes("help")) {
    return tamil
      ? "நீங்கள் ஹலோ, நேரம், தேதி, ஓபன் யூடியூப் அல்லது ஓபன் கூகுள் என்று சொல்லலாம்."
      : "Try Hello, Time, Date, Open YouTube, Open Google, Open Gmail, Open Maps, or Search followed by a topic.";
  }

  if (input.includes("stop")) {
    window.speechSynthesis.cancel();
    return tamil ? "சரி. குரல் நிறுத்தப்பட்டது." : "Voice stopped.";
  }

  return tamil
    ? "மன்னிக்கவும். இந்த கட்டளை இன்னும் எனக்குத் தெரியவில்லை. உதவி என்று சொல்லுங்கள்."
    : "I don't know that command yet. Type Help to see the available commands.";
}

function processCommand(text) {
  const cleanText = text.trim();

  if (!cleanText) return;

  addMessage("YOU", cleanText);

  brainStatus.textContent = "PROCESSING COMMAND...";
  statusText.textContent = "WORKING";

  const answer = getReply(cleanText);

  reply(answer);

  brainStatus.textContent = "JARVIS READY";
  statusText.textContent = "SYSTEM ONLINE";
}

function sendCommand() {
  const text = commandInput.value.trim();

  if (!text) return;

  commandInput.value = "";
  processCommand(text);
}

sendButton.addEventListener("click", sendCommand);

commandInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendCommand();
  }
});

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", () => {
    processCommand(button.dataset.command);
  });
});

function setupRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    brainStatus.textContent = "VOICE NOT SUPPORTED";
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = languageSelect.value;

  recognition.onstart = () => {
    listening = true;
    brainStatus.textContent = "LISTENING...";
    statusText.textContent = "VOICE ACTIVE";
  };

  recognition.onresult = (event) => {
    const spokenText =
      event.results[0][0].transcript;

    processCommand(spokenText);
  };

  recognition.onerror = (event) => {
    brainStatus.textContent = "VOICE ERROR: " + event.error;
  };

  recognition.onend = () => {
    listening = false;
    brainStatus.textContent = "JARVIS READY";
    statusText.textContent = "SYSTEM ONLINE";
  };
}

micButton.addEventListener("click", () => {
  if (!recognition) {
    setupRecognition();
  }

  if (!recognition) {
    reply("Voice recognition is not supported in this browser. Please use the text command.");
    return;
  }

  if (listening) {
    recognition.stop();
  } else {
    recognition.lang = languageSelect.value;

    try {
      recognition.start();
    } catch (error) {
      brainStatus.textContent = "MICROPHONE BUSY";
    }
  }
});

languageSelect.addEventListener("change", () => {
  if (recognition) {
    recognition.lang = languageSelect.value;
  }
});

stopButton.addEventListener("click", () => {
  window.speechSynthesis.cancel();

  if (recognition && listening) {
    recognition.stop();
  }

  brainStatus.textContent = "VOICE STOPPED";
});

setupRecognition();

brainStatus.textContent = "JARVIS READY";
statusText.textContent = "SYSTEM ONLINE";

console.log("JARVIS 1.0 READY");
