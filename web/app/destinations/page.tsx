export default function DestinationsPage() {
  const destinations = [
    { name: "Tokyo", theme: "Anime Culture" },
    { name: "London", theme: "Harry Potter Studio Tour" },
    { name: "New York", theme: "Marvel Landmarks" },
  ];

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>Popular Fan Destinations</h1>
      {destinations.map((d, i) => (
        <div key={i} style={{ border: "1px solid #ddd", margin: "10px auto", width: "300px", padding: "10px", borderRadius: "8px" }}>
          <h3>{d.name}</h3>
          <p>{d.theme}</p>
        </div>
      ))}
    </div>
  );
}
