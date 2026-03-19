import { Routes, Route } from "react-router-dom";
import Landing from "./components/Landing";
import Quiz from "./quiz (4)"; // adjust path if needed
import Login from "./components/Login";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login/>} />
      <Route path="/quiz" element={<Quiz />} />
    </Routes>
  );
}

export default App;