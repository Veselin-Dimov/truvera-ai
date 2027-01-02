const newChatButton = document.getElementById("newChatButton");
const chatList = document.getElementById("chatList");
const chatListEmpty = document.getElementById("chatListEmpty");
const chatListError = document.getElementById("chatListError");
const chatTemplate = document.getElementById("chatTemplate");
const chatTitle = document.getElementById("chatTitle");

let openChatId = null;

function showTitle(element, title) {
    const words = title.split(" ");
    element.title = title;
    element.textContent = title;

    while (element.scrollWidth > element.clientWidth && words.length > 1) {
        words.pop();
        element.textContent = words.join(" ") + "…";
    }

    element.classList.toggle("long-word", words.length === 1);
}

function closeChat() {
    openChatId = null;
    showTitle(chatTitle, "");
    chatList.querySelector(".open-chat")?.classList.remove("open-chat");
    clearMessages();
    document.body.classList.add("new-chat");
}

function openChat(chat, chatItem) {
    closeChat();
    openChatId = chat.chat_id;
    showTitle(chatTitle, chat.title);
    chatItem.classList.add("open-chat");
    document.body.classList.remove("new-chat");
}

function openSavedChat(chat, chatItem) {
    if (chat.chat_id === openChatId) {
        return;
    }

    openChat(chat, chatItem);
    messagesLoading = loadMessages(chat.chat_id);
}

function openGuestChat() {
    document.body.classList.remove("new-chat");
}

function createChatItem(chat) {
    const chatItem = chatTemplate.content.firstElementChild.cloneNode(true);
    const chatButton = chatItem.querySelector(".chat-button");
    const pinChatButton = chatItem.querySelector(".pin-chat-button");
    const deleteChatButton = chatItem.querySelector(".delete-chat-button");

    showChatPin(chatItem, chat.pinned === true);
    chatButton.addEventListener("click", () => openSavedChat(chat, chatItem));
    pinChatButton.addEventListener("click", () => changeChatPin(chat, chatItem));
    deleteChatButton.addEventListener("click", () => askToDeleteChat(chat, chatItem));
    return chatItem;
}

function updateChatList() {
    const hasChats = chatList.children.length > 0;

    chatListEmpty.hidden = hasChats;
    chatSearchInput.hidden = !hasChats;

    if (!hasChats) {
        chatSearchInput.value = "";
    }

    searchChats();
}

function removeChatItem(chat, chatItem) {
    if (chat.chat_id === openChatId) {
        closeChat();
    }

    chatItem.remove();
    updateChatList();
}

async function loadChats() {
    chatListEmpty.hidden = isLoggedIn();
    await profileLoading;

    if (!isLoggedIn()) {
        chatListEmpty.textContent = "Guest chats are not saved.";
        return;
    }

    try {
        const response = await sendAuthorizedRequest("GET", "/chats/all");

        if (!response.ok) {
            throw new Error("Loading chats failed with status " + response.status);
        }

        const answer = await response.json();

        for (const chat of answer.data) {
            const chatItem = createChatItem(chat);
            chatList.append(chatItem);
            showTitle(chatItem.querySelector(".chat-button"), chat.title);
        }

        updateChatList();
    } catch (error) {
        console.error(error);
        chatListError.hidden = false;
    }
}

async function createChat(title) {
    await chatsLoading;
    const response = await sendAuthorizedRequest("POST", "/chats/create", { title: title });

    if (!response.ok) {
        throw new Error("Creating chat failed with status " + response.status);
    }

    const answer = await response.json();
    const chatItem = createChatItem(answer.data);

    chatList.prepend(chatItem);
    showTitle(chatItem.querySelector(".chat-button"), answer.data.title);
    chatSearchInput.value = "";
    updateChatList();
    openChat(answer.data, chatItem);
}

const chatsLoading = loadChats();

newChatButton.addEventListener("click", closeChat);
newChatButton.addEventListener("click", hidePinError);
chatList.addEventListener("click", hidePinError);
window.addEventListener("resize", () => showTitle(chatTitle, chatTitle.title));