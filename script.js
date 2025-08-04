const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const messagesDiv = document.getElementById('messages');

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const question = userInput.value.trim();
  if (!question) return;

  appendMessage(question, 'user-message');
  userInput.value = '';

  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });

    const data = await res.json();
    const formatted = formatMarkdown(data.answer || 'No response from bot.');
    appendMessage(formatted, 'bot-message', true);
  } catch (err) {
    console.error(err);
    appendMessage('Error communicating with chatbot.', 'bot-message');
  }
});

function appendMessage(message, className, isHTML = false) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${className}`;
  if (isHTML) {
    messageDiv.innerHTML = message;
  } else {
    messageDiv.innerHTML = message.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  }
  messagesDiv.appendChild(messageDiv);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Markdown to HTML formatter
function formatMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // bold
    .replace(/\*(.*?)\*/g, '<em>$1</em>')              // italic
    .replace(/`([^`]+)`/g, '<code>$1</code>')          // inline code
    .replace(/\n/g, '<br>');                           // new lines
}
