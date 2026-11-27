import { useEffect, useRef, useState } from "react";
import { apiFetch, readJson } from "../services/api";

const WELCOME_MESSAGE = {
  role: "assistant",
  content: "Hello! I'm MedAssistAI. How can I help you today?",
};

function MedicalAssistant({ goToDashboard }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [loading, setLoading] = useState(false);

  // ----- chat history -----
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);

  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const response = await apiFetch("/api/chat/conversations");
      if (response.ok) {
        setConversations(await response.json());
      }
    } catch (error) {
      console.error("History error:", error);
    }
  };

  // Load the history when the page opens
  useEffect(() => {
    loadConversations();
  }, []);

  // Always scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const startNewChat = () => {
    setActiveId(null);
    setMessages([WELCOME_MESSAGE]);
    setShowHistory(false);
  };

  const openConversation = async (id) => {
    if (id === activeId || loading) {
      setShowHistory(false);
      return;
    }

    setOpeningChat(true);

    try {
      const response = await apiFetch(
        `/api/chat/conversations/${id}/messages`
      );

      if (!response.ok) {
        throw new Error("Unable to load this conversation.");
      }

      const data = await response.json();

      setMessages(
        data.map((item) => ({
          role: item.role,
          content: item.content,
        }))
      );
      setActiveId(id);
      setShowHistory(false);
    } catch (error) {
      console.error("Open conversation error:", error);
    } finally {
      setOpeningChat(false);
    }
  };

  const deleteConversation = async (id, e) => {
    e.stopPropagation();

    if (!window.confirm("Delete this conversation?")) {
      return;
    }

    try {
      const response = await apiFetch(`/api/chat/conversations/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        if (id === activeId) {
          startNewChat();
        }
        loadConversations();
      }
    } catch (error) {
      console.error("Delete conversation error:", error);
    }
  };

  const formatResponse = (text) => {
    if (!text) return null;

    // Remove Markdown symbols
    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/###\s?/g, "")
      .replace(/---/g, "")
      .trim();

    const lines = cleanText.split("\n");

    return lines.map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) {
        return <div key={index} className="h-2" />;
      }

      // Bullet points
      if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
        return (
          <div
            key={index}
            className="flex items-start gap-2 mb-2"
          >
            <span className="text-cyan-500 font-bold mt-1">•</span>
            <span>{trimmed.substring(2)}</span>
          </div>
        );
      }

      // Numbered points
      if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+)\.\s(.*)$/);

        return (
          <div
            key={index}
            className="flex items-start gap-3 mb-3"
          >
            <span className="
              flex
              h-6
              w-6
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-cyan-100
              text-cyan-700
              text-xs
              font-bold
            ">
              {match[1]}
            </span>

            <span>{match[2]}</span>
          </div>
        );
      }

      // Titles
      if (
        trimmed.endsWith(":") ||
        trimmed.length < 60 &&
        !trimmed.includes(".")
      ) {
        return (
          <h3
            key={index}
            className="
              mt-4
              mb-2
              text-base
              font-bold
              text-blue-700
            "
          >
            {trimmed}
          </h3>
        );
      }

      return (
        <p
          key={index}
          className="mb-2 leading-7 text-gray-700"
        >
          {trimmed}
        </p>
      );
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) {
      return;
    }

    const question = message.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: question,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await apiFetch("/api/medical-assistant/ask", {
        method: "POST",
        body: JSON.stringify({
          question: question,
          conversationId: activeId,
        }),
      });

      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(
          data?.error ||
          "Failed to get response from server."
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
        },
      ]);

      // First message of a new chat: remember its id and refresh the list
      if (!activeId) {
        setActiveId(data.conversationId);
      }
      loadConversations();
    } catch (error) {
      console.error("Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            error.message &&
            error.message !== "Failed to fetch" &&
            error.message !== "Failed to get response from server."
              ? error.message
              : "Sorry, I couldn't process your question. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="
      min-h-screen
      bg-gradient-to-br
      from-cyan-50
      via-white
      to-blue-100
    ">

      {/* ================= HEADER ================= */}

      <header className="
        flex
        items-center
        justify-between
        px-8
        py-6
      ">

        <button
          onClick={goToDashboard}
          className="
            text-blue-700
            font-semibold
            hover:text-cyan-600
            transition
          "
        >
          ← Dashboard
        </button>

        <div className="flex items-center gap-2">

          <div className="
            h-10
            w-10
            flex
            items-center
            justify-center
            rounded-xl
            bg-gradient-to-br
            from-blue-600
            to-cyan-400
            text-xl
            shadow-md
          ">
            🩺
          </div>

          <h1 className="
            text-2xl
            font-bold
            text-blue-700
          ">
            MedAssistAI
          </h1>

        </div>

        {/* History toggle (mobile only) */}
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          className="
            w-20
            text-right
            text-sm
            font-semibold
            text-blue-700
            md:invisible
          "
        >
          🕘 History
        </button>

      </header>

      {/* ================= MAIN ================= */}

      <div className="mx-auto flex w-full max-w-7xl gap-6 px-6 pb-10">

        {/* ================= HISTORY SIDEBAR ================= */}

        <aside
          className={`
            ${showHistory ? "flex" : "hidden"}
            md:flex
            w-full
            shrink-0
            flex-col
            rounded-3xl
            border
            border-blue-50
            bg-white
            p-4
            shadow-xl
            md:w-72
            md:self-start
            md:max-h-[calc(100vh-8rem)]
          `}
        >
          <button
            type="button"
            onClick={startNewChat}
            className="
              mb-4
              w-full
              rounded-2xl
              bg-gradient-to-r
              from-blue-600
              to-cyan-500
              px-4
              py-3
              font-semibold
              text-white
              shadow-md
              transition
              hover:shadow-lg
            "
          >
            + New chat
          </button>

          <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-gray-400">
            Chat history
          </h3>

          <div className="flex-1 space-y-1 overflow-y-auto">
            {conversations.length === 0 && (
              <p className="px-2 py-4 text-sm text-gray-400">
                No conversations yet. Ask your first question!
              </p>
            )}

            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => openConversation(conversation.id)}
                className={`
                  group
                  flex
                  cursor-pointer
                  items-center
                  justify-between
                  gap-2
                  rounded-xl
                  px-3
                  py-2.5
                  transition
                  ${
                    conversation.id === activeId
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-50"
                  }
                `}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {conversation.title}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(conversation.updatedAt).toLocaleDateString()}
                  </p>
                </div>

                <button
                  type="button"
                  title="Delete conversation"
                  onClick={(e) => deleteConversation(conversation.id, e)}
                  className="
                    shrink-0
                    rounded-lg
                    px-2
                    py-1
                    text-sm
                    text-gray-400
                    opacity-0
                    transition
                    hover:bg-red-50
                    hover:text-red-500
                    group-hover:opacity-100
                    max-md:opacity-100
                  "
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* ================= MAIN ================= */}

        <main className={`
          ${showHistory ? "hidden md:flex" : "flex"}
          min-w-0
          flex-1
          flex-col
          items-center
          pt-2
        `}>

        {/* Icon */}

        <div className="
          mb-4
          flex
          h-20
          w-20
          items-center
          justify-center
          rounded-3xl
          bg-gradient-to-br
          from-blue-500
          to-cyan-400
          text-4xl
          shadow-lg
        ">
          🩺
        </div>

        {/* Title */}

        <h2 className="
          text-4xl
          font-bold
          text-gray-800
          text-center
        ">
          Medical Assistant
        </h2>

        <p className="
          mt-3
          max-w-xl
          text-center
          text-gray-500
        ">
          Ask a medical question and get a clear,
          easy-to-understand explanation.
        </p>

        {/* ================= CHAT ================= */}

        <div className="
          w-full
          max-w-4xl
          mt-10
        ">

          <div className="
            bg-white
            rounded-3xl
            shadow-xl
            border
            border-blue-50
            p-6
            min-h-[420px]
            max-h-[600px]
            overflow-y-auto
          ">

            <div className="space-y-6">

              {messages.map((msg, index) => {

                const isUser = msg.role === "user";

                return (
                  <div
                    key={index}
                    className={`
                      flex
                      items-start
                      gap-3
                      ${isUser ? "justify-end" : "justify-start"}
                    `}
                  >

                    {/* Assistant icon */}

                    {!isUser && (
                      <div className="
                        flex
                        h-11
                        w-11
                        shrink-0
                        items-center
                        justify-center
                        rounded-2xl
                        bg-gradient-to-br
                        from-blue-500
                        to-cyan-400
                        text-xl
                        shadow-sm
                      ">
                        🩺
                      </div>
                    )}

                    {/* User message */}

                    {isUser ? (
                      <div className="
                        max-w-[75%]
                        rounded-3xl
                        rounded-tr-md
                        bg-gradient-to-r
                        from-blue-600
                        to-blue-500
                        px-5
                        py-3
                        text-white
                        shadow-md
                      ">
                        <p className="
                          text-sm
                          font-medium
                          leading-6
                        ">
                          {msg.content}
                        </p>
                      </div>
                    ) : (

                      /* Assistant message */

                      <div className="
                        max-w-[80%]
                        rounded-3xl
                        rounded-tl-md
                        bg-gradient-to-br
                        from-blue-50
                        to-cyan-50
                        border
                        border-blue-100
                        px-6
                        py-5
                        shadow-sm
                      ">

                        <div className="
                          mb-3
                          flex
                          items-center
                          gap-2
                        ">

                          <span className="
                            text-sm
                            font-bold
                            text-blue-700
                          ">
                            MedAssistAI
                          </span>

                          <span className="
                            rounded-full
                            bg-cyan-100
                            px-2
                            py-0.5
                            text-[10px]
                            font-semibold
                            text-cyan-700
                          ">
                            AI
                          </span>

                        </div>

                        <div className="text-sm">
                          {formatResponse(msg.content)}
                        </div>

                      </div>
                    )}

                  </div>
                );
              })}

              {/* ================= LOADING ================= */}

              {loading && (

                <div className="
                  flex
                  items-start
                  gap-3
                ">

                  <div className="
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    bg-gradient-to-br
                    from-blue-500
                    to-cyan-400
                    text-xl
                  ">
                    🩺
                  </div>

                  <div className="
                    rounded-3xl
                    rounded-tl-md
                    bg-blue-50
                    border
                    border-blue-100
                    px-5
                    py-4
                  ">

                    <div className="
                      flex
                      items-center
                      gap-2
                      text-sm
                      text-blue-600
                    ">

                      <span>
                        MedAssistAI is thinking
                      </span>

                      <span className="animate-pulse">
                        ●●●
                      </span>

                    </div>

                  </div>

                </div>
              )}

              {openingChat && (
                <p className="text-center text-sm text-gray-400">
                  Loading conversation...
                </p>
              )}

              <div ref={bottomRef} />

            </div>

          </div>

          {/* ================= INPUT ================= */}

          <form
            onSubmit={handleSend}
            className="
              mt-5
              flex
              gap-3
              rounded-3xl
              bg-white
              p-2
              shadow-lg
              border
              border-blue-50
            "
          >

            <input
              type="text"
              placeholder="Ask a medical question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              className="
                flex-1
                rounded-2xl
                bg-transparent
                px-5
                py-3
                outline-none
                text-gray-700
                placeholder:text-gray-400
                disabled:opacity-50
              "
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="
                rounded-2xl
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                px-7
                py-3
                font-semibold
                text-white
                shadow-md
                transition
                hover:scale-105
                hover:shadow-lg
                disabled:cursor-not-allowed
                disabled:opacity-50
                disabled:hover:scale-100
              "
            >
              {loading ? "..." : "Send ➤"}
            </button>

          </form>

          {/* ================= SAFETY ================= */}

          <div className="
            mt-5
            flex
            items-center
            justify-center
            gap-2
            text-xs
            text-gray-400
          ">
            <span>⚕️</span>
            <span>
              General medical information — not a substitute
              for professional medical advice.
            </span>
          </div>

        </div>

      </main>

      </div>

    </div>
  );
}

export default MedicalAssistant;