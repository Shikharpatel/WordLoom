import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useState } from "react";

import Game from "./pages/Game";

function App() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  return (
    <Routes>
      <Route path="/login" element={<Login setToken={setToken} />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/game"
        element={token ? <Game /> : <Navigate to="/login" />}
      />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}


export default App;
