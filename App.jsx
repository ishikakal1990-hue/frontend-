import DisasterMap from "./disastermap";

function App() {
  return (
    <div style={{ padding: "24px", background: "#f3f4f6", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px" }}>
        ResQnet — Disaster Response Map
      </h1>
      <DisasterMap />
    </div>
  );
}

export default App;