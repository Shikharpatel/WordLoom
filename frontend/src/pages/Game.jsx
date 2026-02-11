

function Game() {
  const wordLength = 5;

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div style={{ padding: "40px" }}>
      <h2>Wordloom</h2>
      <button onClick={handleLogout}>Logout</button>

      <div style={{ marginTop: "30px" }}>
        {Array.from({ length: 6 }).map((_, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex", marginBottom: "8px" }}>
            {Array.from({ length: wordLength }).map((_, colIndex) => (
              <div
                key={colIndex}
                style={{
                  width: "50px",
                  height: "50px",
                  border: "2px solid #ccc",
                  marginRight: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "20px",
                  fontWeight: "bold",
                  borderRadius: "8px"
                }}
              >
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Game;
