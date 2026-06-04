const rooms = require("../rooms/rooms");
const questions = require("../data/questions");

function gameHandler(io, socket) {

  // CREATE ROOM
  socket.on("createRoom", (playerName) => {
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    rooms[roomCode] = {
      host: socket.id,
      players: [
        { id: socket.id, name: playerName, score: 0 }
      ],
      currentQuestionIndex: 0
    };

    socket.join(roomCode);

    socket.emit("roomCreated", roomCode);
    io.to(roomCode).emit("updatePlayers", rooms[roomCode].players);
  });

  // JOIN ROOM
  socket.on("joinRoom", ({ roomCode, playerName }) => {
    const room = rooms[roomCode];
    if (!room) return socket.emit("error", "Room not found");

    room.players.push({
      id: socket.id,
      name: playerName,
      score: 0
    });

    socket.join(roomCode);

    io.to(roomCode).emit("updatePlayers", room.players);
    socket.emit("joinedRoom", roomCode);
  });

  // START QUIZ ⭐ NEW
  socket.on("startQuiz", (roomCode) => {
    const room = rooms[roomCode];
    if (!room) return;

    if (socket.id !== room.host) return;

    room.currentQuestionIndex = 0;

    sendQuestion(io, roomCode);
  });

  // ANSWER QUESTION ⭐ NEW
  socket.on("submitAnswer", ({ roomCode, answer }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const question = questions[room.currentQuestionIndex];

    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    if (answer === question.answer) {
      player.score += 10;
    }

    io.to(roomCode).emit("updatePlayers", room.players);
  });

}

// Send Question Helper
function sendQuestion(io, roomCode) {
  const room = rooms[roomCode];
  if (!room) return;

  const question = questions[room.currentQuestionIndex];

  io.to(roomCode).emit("newQuestion", {
    question: question.question,
    options: question.options,
    index: room.currentQuestionIndex
  });

  // auto next question after 10 seconds
  setTimeout(() => {
    room.currentQuestionIndex++;

    if (room.currentQuestionIndex < questions.length) {
      sendQuestion(io, roomCode);
    } else {
      io.to(roomCode).emit("quizEnded", room.players);
    }
  }, 10000);
}

module.exports = gameHandler;