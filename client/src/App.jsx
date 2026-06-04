import { useEffect, useState } from "react";
import { socket } from "./socket";

function App() {
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [inputCode, setInputCode] = useState("");
  const [players, setPlayers] = useState([]);
  const [question, setQuestion] = useState(null);

  useEffect(() => {

    socket.on("roomCreated", setRoomCode);
    socket.on("joinedRoom", setRoomCode);

    socket.on("updatePlayers", setPlayers);

    socket.on("newQuestion", (q) => {
      setQuestion(q);
    });

    socket.on("quizEnded", (finalPlayers) => {
      alert("Quiz Ended!");
      setPlayers(finalPlayers);
      setQuestion(null);
    });

    socket.on("error", (msg) => alert(msg));

    return () => {
      socket.off("roomCreated");
      socket.off("joinedRoom");
      socket.off("updatePlayers");
      socket.off("newQuestion");
      socket.off("quizEnded");
      socket.off("error");
    };

  }, []);

  const createRoom = () => {
    socket.emit("createRoom", name);
  };

  const joinRoom = () => {
    socket.emit("joinRoom", {
      roomCode: inputCode,
      playerName: name
    });
  };

  const startQuiz = () => {
    socket.emit("startQuiz", roomCode);
  };

  const submitAnswer = (ans) => {
    socket.emit("submitAnswer", {
      roomCode,
      answer: ans
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>🎮 Multiplayer Quiz Game</h1>

      <input
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <br /><br />

      <button onClick={createRoom}>Create Room</button>

      <br /><br />

      <input
        placeholder="Room code"
        value={inputCode}
        onChange={(e) => setInputCode(e.target.value)}
      />

      <button onClick={joinRoom}>Join Room</button>

      <hr />

      {roomCode && (
        <>
          <h2>Room: {roomCode}</h2>
          <button onClick={startQuiz}>Start Quiz</button>
        </>
      )}

      <h3>Players</h3>
      {players.map(p => (
        <div key={p.id}>
          {p.name} - {p.score}
        </div>
      ))}

      <hr />

      {question && (
        <div>
          <h2>{question.question}</h2>

          {question.options.map((opt, i) => (
            <button key={i} onClick={() => submitAnswer(opt)}>
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;