const socket = io();

const sendBtn = document.getElementsByClassName('sendBtn')[0];
const msgInput = document.getElementsByClassName('msgInput')[0];
const messages = document.getElementsByClassName('messages')[0];

msgInput.focus();

sendBtn.addEventListener('click', sendBtnClick);

msgInput.addEventListener('keypress', function(event) {
    if (event.key == "Enter") {
        event.preventDefault();
        sendBtnClick();
    }
});

socket.on('transmit', (message) => {
    console.log(message);
    addToList(message);
});

function sendBtnClick() {
    message = msgInput.value;
    msgInput.value = '';
    addToList(message);
    socket.emit('recieve', message);
}

function addToList(message) {
    var item = document.createElement('li');
    item.textContent = message;
    messages.appendChild(item);
    window.scrollTo(0, document.body.scrollHeight);
}