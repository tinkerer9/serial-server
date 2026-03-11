const localhostPort = 3000

const app = require('express')();
const http = require('http').Server(app);
const io = require('socket.io')(http);

const SerialPort = require('serialport');
const Readline = require('@serialport/parser-readline');
const {readdirSync} = require('fs');
const {join} = require('path');

const rawDevPorts = readdirSync('/dev/');
const fiteredDevPorts = rawDevPorts
    .filter(filename => filename.startsWith('tty.'))
    .filter(filename => filename != 'tty.Bluetooth-Incoming-Port');

if (fiteredDevPorts.length == 0) {
    if (rawDevPorts.includes('tty.Bluetooth-Incoming-Port')){
       console.log('No avaliable ports. Using \'tty.Bluetooth-Incoming-Port\'');
       var devPort = 'tty.Bluetooth-Incoming-Port';
    } else {
       throw new Error('No avaliable ports.');
    }
} else if (fiteredDevPorts.length > 1) {
    console.log('Multiple avaliable ports. Using \'' + fiteredDevPorts[0] + '\'');
    var devPort = fiteredDevPorts[0];
} else {
    console.log('Using \'' + fiteredDevPorts[0] + '\'');
    var devPort = fiteredDevPorts[0];
}

console.log('Opening serial port /dev/' + devPort + ' at baud 115200');
const port = new SerialPort('/dev/' + devPort, { baudRate: 115200 });
const parser = port.pipe(new Readline({delimiter: '\r\n'}));

port.on('error', function(err) {
    console.log('Serial error: ' + err.message);
});

app.get('/', function(req, res) {
    res.sendFile(__dirname + '/index.html');
});
app.get('/styles.css', function(req, res) {
    res.sendFile(__dirname + '/styles.css');
});
app.get('/script.js', function(req, res) {
    res.sendFile(__dirname + '/script.js');
});

io.on('connection', function(socket) {
    console.log('Client ' + socket.id + ' connected');

    socket.on('recieve', (message) => {
        console.log('Message recived: "' + message + '"');
        port.write(message);
    });

    port.on('data', function (message) {
        console.log('Sending message: ' + message);
        socket.broadcast.emit('transmit', message);
    });

    socket.on('disconnect', (reason) => {
        console.log('Socket ' + socket + ' disconnected due to ' + reason);
    });
});

http.listen(localhostPort, function() {
    console.log('Server listening on http://localhost:' + localhostPort);
});