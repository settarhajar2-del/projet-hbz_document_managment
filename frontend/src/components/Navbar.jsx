function Navbar() {
  return (
    <div style={{
      height: "70px",
      background: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      padding: "0 20px",
      borderBottom: "1px solid #eee"
    }}>
      <div style={{
        width: "35px",
        height: "35px",
        borderRadius: "50%",
        background: "#ddd"
      }} />
    </div>
  );
}
console.log("NAVBAR LOADED");
export default Navbar;
