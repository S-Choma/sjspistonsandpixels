// This file handles the chat functionality, the AI call, and the reminder button.
document.addEventListener('DOMContentLoaded', () => {
    // ---- Set a Reminder functionality ----
    const setReminderBtn = document.getElementById('set-reminder-btn');
    const reminderMessage = document.getElementById('reminder-message');

    setReminderBtn.addEventListener('click', () => {
        // Display the reminder message
        reminderMessage.style.display = 'block';
        // Hide the button after it's clicked
        setReminderBtn.style.display = 'none';

        // Optional: Hide the message after a few seconds
        setTimeout(() => {
            reminderMessage.style.display = 'none';
            setReminderBtn.style.display = 'block';
        }, 5000);
    });

    // ---- AI Chat functionality ----
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatBox = document.getElementById('chat-box');

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userQuestion = chatInput.value.trim();

        if (userQuestion) {
            addMessageToChat(userQuestion, 'user-message');
            const loadingMessage = addMessageToChat('Gemini is typing...', 'bot-message loading');
            chatInput.value = '';
            getGeminiResponse(userQuestion, loadingMessage);
        }
    });

    function addMessageToChat(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-message', type);
        messageDiv.innerHTML = `<p>${message}</p>`;
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageDiv;
    }

    async function getGeminiResponse(prompt, loadingMessage) {
        let chatHistory = [];
        chatHistory.push({ role: "user", parts: [{ text: prompt }] });

        const payload = {
            contents: chatHistory
        };

        const apiKey = "";
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        try {
            let response;
            for (let i = 0; i < 5; i++) {
                try {
                    response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (response.status === 429) {
                        const delay = Math.pow(2, i) * 1000;
                        await new Promise(resolve => setTimeout(resolve, delay));
                        continue;
                    }
                    if (!response.ok) {
                        throw new Error(`API error: ${response.status} ${response.statusText}`);
                    }
                    break;
                } catch (error) {
                    if (i === 4) throw error;
                    const delay = Math.pow(2, i) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }

            const result = await response.json();

            if (result.candidates && result.candidates.length > 0 &&
                result.candidates[0].content && result.candidates[0].content.parts &&
                result.candidates[0].content.parts.length > 0) {
                const aiResponse = result.candidates[0].content.parts[0].text;
                loadingMessage.remove();
                addMessageToChat(`<strong>Gemini AI:</strong> ${aiResponse}`, 'bot-message');
            } else {
                console.error('Unexpected API response structure:', result);
                loadingMessage.remove();
                addMessageToChat('<strong>Gemini AI:</strong> Sorry, I couldn\'t get a response. Please try again.', 'bot-message');
            }
        } catch (error) {
            console.error('Error fetching from Gemini API:', error);
            loadingMessage.remove();
            addMessageToChat('<strong>Gemini AI:</strong> Sorry, there was an error. Please check your network connection and try again.', 'bot-message');
        }
    }
});