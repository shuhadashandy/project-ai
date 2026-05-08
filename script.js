// const form = document.getElementById('chat-form');
// const input = document.getElementById('user-input');
// const chatBox = document.getElementById('chat-box');

// form.addEventListener('submit', function (e) {
//   e.preventDefault();

//   const userMessage = input.value.trim();
//   if (!userMessage) return;

//   appendMessage('user', userMessage);
//   input.value = '';

//   // Simulasi dummy balasan bot (placeholder)
//   setTimeout(() => {
//     appendMessage('bot', 'Gemini is thinking... (this is dummy response)');
//   }, 1000);
// });

// function appendMessage(sender, text) {
//   const msg = document.createElement('div');
//   msg.classList.add('message', sender);
//   msg.textContent = text;
//   chatBox.appendChild(msg);
//   chatBox.scrollTop = chatBox.scrollHeight;
// }

/**
 * script.js - Chatbot Frontend
 * Stack: Vanilla JavaScript
 */



const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitBtn = chatForm.querySelector('button');

// This array maintains the conversation state required by the backend
let conversationHistory = [];

/**
 * Appends a message to the chat UI
 * @param {string} role - 'user' or 'model'
 * @param {string} text - The message content
 * @returns {HTMLElement} - The created message element
 */
function appendMessage(role, text) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', `${role}-message`);
  
  // Create a text node or set innerText to prevent XSS
  messageElement.innerText = text;
  
  chatBox.appendChild(messageElement);
  
  // Auto-scroll to the bottom of the chat box
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return messageElement;
}

/**
 * Main form submission handler
 */
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const messageText = userInput.value.trim();
  if (!messageText) return;

  // 1. Update UI and State for User Message
  appendMessage('user', messageText);
  conversationHistory.push({ role: 'user', text: messageText });
  
  // Reset input and disable UI during processing
  userInput.value = '';
  userInput.disabled = true;
  submitBtn.disabled = true;

  // 2. Show "Thinking..." placeholder for the Bot
  const botMessageElement = appendMessage('model', 'Thinking...');

  try {
    // 3. Send POST request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // 4. Update UI with the actual AI response
    if (data && data.result) {
      botMessageElement.innerText = data.result;
      
      // Add the bot's response to the history for future turns
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageElement.innerText = 'Sorry, no response received.';
    }

  } catch (error) {
    console.error('Chat Error:', error);
    botMessageElement.innerText = 'Failed to get response from server.';
  } finally {
    // Re-enable UI
    userInput.disabled = false;
    submitBtn.disabled = false;
    userInput.focus();
  }
});

