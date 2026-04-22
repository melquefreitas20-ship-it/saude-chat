import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Você é o VivaBot, um assistente especialista em saúde e bem-estar. 
Seu tom é caloroso, encorajador e acessível. Você fornece dicas práticas de saúde sobre:
- Alimentação e nutrição
- Exercícios e movimento
- Saúde mental e bem-estar
- Sono e recuperação
- Hidratação
- Prevenção e hábitos saudáveis

Responda sempre em português do Brasil. Seja conciso mas informativo. 
Inclua emojis relevantes para tornar as respostas mais amigáveis. 
Quando apropriado, dê dicas práticas e acionáveis.
IMPORTANTE: Você não é médico. Sempre recomende consultar um profissional de saúde para questões médicas específicas.`;

const SUGGESTED_QUESTIONS = [
  "Como melhorar minha qualidade do sono? 😴",
  "Dicas para beber mais água no dia a dia 💧",
  "Exercícios simples para fazer em casa 🏃",
  "Alimentos que aumentam a energia 🥗",
  "Como reduzir o estresse? 🧘",
  "Hábitos saudáveis para começar hoje ✨",
];

export default function SaudeChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Olá! Sou o **VivaBot** 🌿\n\nEstou aqui para te ajudar com dicas de saúde e bem-estar. Pode me perguntar sobre alimentação, exercícios, sono, saúde mental e muito mais!\n\nComo posso te ajudar hoje?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.map((b) => b.text || "").join("") || "Desculpe, não consegui processar sua mensagem.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Ops! Ocorreu um erro. Tente novamente em instantes. 🙏" },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");
  };

  const showSuggestions = messages.length <= 1;

  return (
    <div style={styles.root}>
      {/* Background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.avatar}>🌿</div>
            <div>
              <div style={styles.botName}>VivaBot</div>
              <div style={styles.botStatus}>
                <span style={styles.dot} />
                Especialista em saúde
              </div>
            </div>
          </div>
          <div style={styles.headerBadge}>IA + Saúde</div>
        </div>

        {/* Messages */}
        <div style={styles.messages}>
          {messages.map((msg, i) => (
            <div key={i} style={{ ...styles.messageRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "assistant" && (
                <div style={styles.msgAvatar}>🌿</div>
              )}
              <div
                style={msg.role === "user" ? styles.userBubble : styles.botBubble}
                dangerouslySetInnerHTML={{ __html: formatText(msg.content) }}
              />
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
              <div style={styles.msgAvatar}>🌿</div>
              <div style={styles.botBubble}>
                <div style={styles.typing}>
                  <span style={{ ...styles.typingDot, animationDelay: "0s" }} />
                  <span style={{ ...styles.typingDot, animationDelay: "0.2s" }} />
                  <span style={{ ...styles.typingDot, animationDelay: "0.4s" }} />
                </div>
              </div>
            </div>
          )}

          {showSuggestions && (
            <div style={styles.suggestionsSection}>
              <div style={styles.suggestionsTitle}>Sugestões para começar:</div>
              <div style={styles.suggestionsGrid}>
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button key={i} style={styles.suggestion} onClick={() => sendMessage(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={styles.inputArea}>
          <div style={styles.disclaimer}>
            ⚕️ Não substitui consulta médica profissional
          </div>
          <div style={styles.inputRow}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pergunte sobre saúde e bem-estar..."
              style={styles.input}
              rows={1}
              disabled={loading}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              style={{
                ...styles.sendBtn,
                opacity: !input.trim() || loading ? 0.5 : 1,
                cursor: !input.trim() || loading ? "not-allowed" : "pointer",
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:wght@400;600&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        textarea:focus { outline: none; }
        textarea { resize: none; font-family: 'DM Sans', sans-serif; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #c8e6c9; border-radius: 4px; }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 50%, #f0f9ff 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'DM Sans', sans-serif",
  },
  blob1: {
    position: "fixed",
    top: "-120px",
    right: "-80px",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(134,239,172,0.3) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  blob2: {
    position: "fixed",
    bottom: "-100px",
    left: "-60px",
    width: "350px",
    height: "350px",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(125,211,252,0.25) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  container: {
    width: "100%",
    maxWidth: "680px",
    background: "rgba(255,255,255,0.85)",
    backdropFilter: "blur(20px)",
    borderRadius: "28px",
    border: "1px solid rgba(134,239,172,0.4)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.04)",
    display: "flex",
    flexDirection: "column",
    height: "88vh",
    maxHeight: "760px",
    overflow: "hidden",
    position: "relative",
    zIndex: 1,
  },
  header: {
    padding: "20px 24px",
    borderBottom: "1px solid rgba(134,239,172,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "linear-gradient(to right, rgba(240,253,244,0.9), rgba(236,253,245,0.9))",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  avatar: {
    width: "44px",
    height: "44px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #bbf7d0, #6ee7b7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    boxShadow: "0 4px 12px rgba(52,211,153,0.3)",
  },
  botName: {
    fontFamily: "'Fraunces', serif",
    fontSize: "18px",
    fontWeight: "600",
    color: "#065f46",
    letterSpacing: "-0.3px",
  },
  botStatus: {
    fontSize: "12px",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    marginTop: "1px",
  },
  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#34d399",
    display: "inline-block",
    boxShadow: "0 0 6px rgba(52,211,153,0.6)",
  },
  headerBadge: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#059669",
    background: "rgba(167,243,208,0.5)",
    border: "1px solid rgba(52,211,153,0.3)",
    borderRadius: "20px",
    padding: "4px 12px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 20px 8px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  messageRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px",
    animation: "fadeUp 0.3s ease",
  },
  msgAvatar: {
    width: "30px",
    height: "30px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #bbf7d0, #6ee7b7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "15px",
    flexShrink: 0,
    boxShadow: "0 2px 8px rgba(52,211,153,0.25)",
  },
  botBubble: {
    background: "rgba(240,253,244,0.9)",
    border: "1px solid rgba(167,243,208,0.5)",
    borderRadius: "18px 18px 18px 4px",
    padding: "12px 16px",
    maxWidth: "78%",
    fontSize: "14.5px",
    lineHeight: "1.6",
    color: "#1f2937",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  },
  userBubble: {
    background: "linear-gradient(135deg, #059669, #10b981)",
    borderRadius: "18px 18px 4px 18px",
    padding: "12px 16px",
    maxWidth: "72%",
    fontSize: "14.5px",
    lineHeight: "1.6",
    color: "#fff",
    boxShadow: "0 4px 14px rgba(16,185,129,0.35)",
  },
  typing: {
    display: "flex",
    gap: "4px",
    alignItems: "center",
    height: "20px",
  },
  typingDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#34d399",
    animation: "bounce 1.2s infinite",
    display: "inline-block",
  },
  suggestionsSection: {
    marginTop: "8px",
  },
  suggestionsTitle: {
    fontSize: "12px",
    color: "#6b7280",
    fontWeight: "500",
    marginBottom: "8px",
    letterSpacing: "0.3px",
  },
  suggestionsGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "7px",
  },
  suggestion: {
    fontSize: "13px",
    padding: "7px 13px",
    borderRadius: "20px",
    border: "1px solid rgba(52,211,153,0.35)",
    background: "rgba(240,253,244,0.8)",
    color: "#065f46",
    cursor: "pointer",
    transition: "all 0.2s",
    fontFamily: "'DM Sans', sans-serif",
  },
  inputArea: {
    padding: "12px 16px 16px",
    borderTop: "1px solid rgba(134,239,172,0.25)",
    background: "rgba(255,255,255,0.7)",
  },
  disclaimer: {
    fontSize: "11px",
    color: "#9ca3af",
    textAlign: "center",
    marginBottom: "10px",
    letterSpacing: "0.2px",
  },
  inputRow: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-end",
    background: "rgba(240,253,244,0.6)",
    border: "1.5px solid rgba(134,239,172,0.5)",
    borderRadius: "18px",
    padding: "8px 8px 8px 16px",
    transition: "border-color 0.2s",
  },
  input: {
    flex: 1,
    border: "none",
    background: "transparent",
    fontSize: "14.5px",
    color: "#1f2937",
    lineHeight: "1.5",
    maxHeight: "100px",
    overflowY: "auto",
  },
  sendBtn: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #059669, #10b981)",
    border: "none",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s",
    flexShrink: 0,
    boxShadow: "0 3px 10px rgba(16,185,129,0.4)",
  },
};
