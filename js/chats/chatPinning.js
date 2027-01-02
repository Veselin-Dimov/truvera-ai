const chatPinError = document.getElementById("chatPinError");

function isChatPinned(chatItem) {
    return chatItem.classList.contains("pinned-chat");
}

function showChatPin(chatItem, isPinned) {
    const pinChatButton = chatItem.querySelector(".pin-chat-button");
    let buttonName = "Pin chat";

    if (isPinned) {
        buttonName = "Unpin chat";
    }

    chatItem.classList.toggle("pinned-chat", isPinned);
    pinChatButton.title = buttonName;
    pinChatButton.setAttribute("aria-label", buttonName);
}

function hidePinError() {
    chatPinError.hidden = true;
}

async function changeChatPin(chat, chatItem) {
    const isPinned = isChatPinned(chatItem);
    let action = "pin";

    if (isPinned) {
        action = "unpin";
    }

    try {
        const response = await sendAuthorizedRequest("PATCH", "/chats/" + chat.chat_id + "/" + action);

        if (!response.ok) {
            throw new Error("Changing chat pin failed with status " + response.status);
        }

        showChatPin(chatItem, !isPinned);
    } catch (error) {
        console.error(error);
        chatPinError.hidden = false;
    }
}