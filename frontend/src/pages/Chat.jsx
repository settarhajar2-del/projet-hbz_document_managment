import React, { useState, useRef, useEffect } from "react";
import "../styles/Chat.css";

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! Ask me anything ." },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const text = input;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Error" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">

      <div className="chat-header">
        💬 HBZ AI Chat
      </div>

      <div className="chat-box">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`message-row ${msg.role}`}
          >
            <div className={`bubble ${msg.role}`}>
              {msg.content}

              {msg.sources?.length > 0 && (
                <div className="sources">
                  📄 {msg.sources.join(", ")}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="typing">⏳ AI is thinking...</div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="input-box">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask something..."
        />

        <button onClick={sendMessage}>
          Send
        </button>
      </div>
    </div>
  );
}