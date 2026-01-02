import { useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import api from "../api/api";
import LogoutButton from "../components/LogoutButton";

export default function Scan() {
  const qrRef = useRef(null);
  const scanner = useRef(null);

  const [roomId, setRoomId] = useState("");
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);

  const startScan = async () => {
    setMessage("");
    setRoomId("");
    setScanning(true);

    scanner.current = new Html5Qrcode("qr-reader");

    try {
      await scanner.current.start(
        { facingMode: "environment" }, // back camera
        { fps: 10, qrbox: 250 },
        (decodedText) => {
          setRoomId(decodedText);
          stopScan();
        }
      );
    } catch (err) {
      setMessage("Camera error or permission denied");
      setScanning(false);
    }
  };

  const stopScan = async () => {
    if (scanner.current) {
      await scanner.current.stop().catch(() => {});
      await scanner.current.clear().catch(() => {});
      scanner.current = null;
    }
    setScanning(false);
  };

  const sendAction = async (action) => {
    try {
      const res = await api.post("/visit/scan", {
        room_id: roomId,
        action,
      });
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Scan Room QR</h2>

      {!scanning && !roomId && (
        <button onClick={startScan}>Start Scan</button>
      )}

      <div
        id="qr-reader"
        ref={qrRef}
        style={{ width: 300, display: scanning ? "block" : "none" }}
      />

      {roomId && (
        <>
          <p><strong>Room:</strong> {roomId}</p>

          <button onClick={() => sendAction("checkin")}>
            Check-In
          </button>

          <button onClick={() => sendAction("checkout")}>
            Check-Out
          </button>

          <br /><br />

          <button onClick={startScan}>
            Scan another room
          </button>
        </>
      )}
 
     
      {message && <p>{message}</p>}

    <br /> <br /> 
    <LogoutButton />
    </div>
  );
}
