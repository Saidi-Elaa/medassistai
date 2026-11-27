import { useEffect, useMemo, useState } from "react";
import { apiFetch, readJson } from "../services/api";

const SOURCE_LABELS = {
  database: "Saved from this panel",
  environment: "Server environment variable",
  none: "Not configured",
};

function AdminPanel({ currentUser, goToDashboard }) {
  // ---------------- USERS ----------------
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [search, setSearch] = useState("");
  const [busyUserId, setBusyUserId] = useState(null);

  // ---------------- API KEY ----------------
  const [keyStatus, setKeyStatus] = useState(null);
  const [newKey, setNewKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keySaving, setKeySaving] = useState(false);
  const [keyMessage, setKeyMessage] = useState({ type: "", text: "" });

  // Load users + key status when the page opens
  useEffect(() => {
    let cancelled = false;

    apiFetch("/api/admin/users")
      .then(async (response) => {
        const data = await readJson(response);
        if (!response.ok) {
          throw new Error(data?.error || "Unable to load users.");
        }
        if (!cancelled) setUsers(data);
      })
      .catch((error) => {
        if (!cancelled) {
          setUsersError(error.message || "Unable to load users.");
        }
      })
      .finally(() => {
        if (!cancelled) setUsersLoading(false);
      });

    apiFetch("/api/admin/settings/api-key")
      .then(async (response) => {
        if (response.ok && !cancelled) {
          setKeyStatus(await response.json());
        }
      })
      .catch((error) => console.error("API key status error:", error));

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleBlock = async (user) => {
    const action = user.blocked ? "unblock" : "block";

    if (
      !user.blocked &&
      !window.confirm(
        `Block ${user.firstName} ${user.lastName}? They will be logged out and unable to use the app.`
      )
    ) {
      return;
    }

    setBusyUserId(user.id);

    try {
      const response = await apiFetch(
        `/api/admin/users/${user.id}/${action}`,
        { method: "PATCH" }
      );
      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(data?.error || `Unable to ${action} this user.`);
      }

      setUsers((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      );
      setUsersError("");
    } catch (error) {
      setUsersError(error.message);
    } finally {
      setBusyUserId(null);
    }
  };

  const saveKey = async (e) => {
    e.preventDefault();

    if (!newKey.trim()) {
      setKeyMessage({ type: "error", text: "Please enter an API key." });
      return;
    }

    setKeySaving(true);
    setKeyMessage({ type: "", text: "" });

    try {
      const response = await apiFetch("/api/admin/settings/api-key", {
        method: "PUT",
        body: JSON.stringify({ apiKey: newKey.trim() }),
      });
      const data = await readJson(response);

      if (!response.ok) {
        throw new Error(data?.error || "Unable to save the API key.");
      }

      setKeyStatus(data);
      setNewKey("");
      setShowKey(false);
      setKeyMessage({
        type: "success",
        text: "API key saved. It is used from the next request, no restart needed.",
      });
    } catch (error) {
      setKeyMessage({ type: "error", text: error.message });
    } finally {
      setKeySaving(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;

    return users.filter((user) =>
      `${user.firstName} ${user.lastName} ${user.email}`
        .toLowerCase()
        .includes(term)
    );
  }, [users, search]);

  const blockedCount = users.filter((user) => user.blocked).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-blue-100">
      {/* ================= HEADER ================= */}

      <header className="flex items-center justify-between px-8 py-6">
        <button
          type="button"
          onClick={goToDashboard}
          className="font-semibold text-blue-700 transition hover:text-cyan-600"
        >
          ← Dashboard
        </button>

        <h1 className="text-2xl font-bold text-blue-700">
          🛡️ Admin Panel
        </h1>

        <div className="w-24" />
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-8 px-6 pb-16">
        {/* ================= API KEY ================= */}

        <section className="rounded-3xl border border-blue-50 bg-white p-6 shadow-xl sm:p-8">
          <h2 className="text-xl font-bold text-gray-800">
            AI model API key
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            The key used to call the AI model. The current key is never
            displayed in full.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-blue-50/60 px-5 py-4 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                keyStatus?.configured ? "bg-green-500" : "bg-red-500"
              }`}
            />
            <span className="font-semibold text-gray-700">
              {keyStatus
                ? keyStatus.configured
                  ? "Configured"
                  : "Not configured"
                : "Loading..."}
            </span>

            {keyStatus?.configured && (
              <span className="font-mono text-gray-500">
                {keyStatus.masked}
              </span>
            )}

            {keyStatus && (
              <span className="text-gray-400">
                · {SOURCE_LABELS[keyStatus.source]}
              </span>
            )}

            {keyStatus?.model && (
              <span className="ml-auto text-gray-400">
                Model: {keyStatus.model}
              </span>
            )}
          </div>

          <form
            onSubmit={saveKey}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type={showKey ? "text" : "password"}
              value={newKey}
              onChange={(e) => {
                setNewKey(e.target.value);
                setKeyMessage({ type: "", text: "" });
              }}
              placeholder="Paste the new API key"
              autoComplete="off"
              disabled={keySaving}
              className="
                flex-1
                rounded-xl
                border
                border-gray-200
                bg-white
                px-4
                py-3
                font-mono
                text-sm
                text-gray-800
                outline-none
                transition
                placeholder:font-sans
                placeholder:text-gray-400
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
              "
            />

            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50"
            >
              {showKey ? "Hide" : "Show"}
            </button>

            <button
              type="submit"
              disabled={keySaving}
              className="
                rounded-xl
                bg-gradient-to-r
                from-blue-600
                to-cyan-500
                px-6
                py-3
                font-semibold
                text-white
                shadow-md
                transition
                hover:shadow-lg
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {keySaving ? "Saving..." : "Save key"}
            </button>
          </form>

          {keyMessage.text && (
            <p
              className={`mt-3 rounded-xl px-4 py-3 text-sm font-medium ${
                keyMessage.type === "success"
                  ? "border border-green-200 bg-green-50 text-green-700"
                  : "border border-red-200 bg-red-50 text-red-600"
              }`}
            >
              {keyMessage.text}
            </p>
          )}
        </section>

        {/* ================= USERS ================= */}

        <section className="rounded-3xl border border-blue-50 bg-white p-6 shadow-xl sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Users</h2>
              <p className="mt-1 text-sm text-gray-500">
                {users.length} total · {blockedCount} blocked
              </p>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="
                w-full
                rounded-xl
                border
                border-gray-200
                px-4
                py-2.5
                text-sm
                outline-none
                focus:border-blue-500
                focus:ring-2
                focus:ring-blue-100
                sm:w-72
              "
            />
          </div>

          {usersError && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              ⚠️ {usersError}
            </p>
          )}

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                  <th className="py-3 pr-4 font-semibold">User</th>
                  <th className="py-3 pr-4 font-semibold">Role</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 pr-4 font-semibold">Joined</th>
                  <th className="py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {usersLoading && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400">
                      Loading users...
                    </td>
                  </tr>
                )}

                {!usersLoading && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400">
                      No users found.
                    </td>
                  </tr>
                )}

                {filteredUsers.map((user) => {
                  const isAdminUser = user.role === "ADMIN";
                  const isSelf = user.id === currentUser?.id;

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-gray-50 last:border-0"
                    >
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-gray-800">
                          {user.firstName} {user.lastName}
                          {isSelf && (
                            <span className="ml-2 text-xs font-normal text-gray-400">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="text-gray-500">{user.email}</p>
                      </td>

                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isAdminUser
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            user.blocked
                              ? "bg-red-100 text-red-600"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.blocked ? "Blocked" : "Active"}
                        </span>
                      </td>

                      <td className="py-3 pr-4 text-gray-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="py-3 text-right">
                        {isAdminUser ? (
                          <span className="text-xs text-gray-300">—</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleBlock(user)}
                            disabled={busyUserId === user.id}
                            className={`
                              rounded-full
                              px-4
                              py-1.5
                              text-xs
                              font-semibold
                              transition
                              disabled:cursor-not-allowed
                              disabled:opacity-50
                              ${
                                user.blocked
                                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                                  : "bg-red-50 text-red-600 hover:bg-red-100"
                              }
                            `}
                          >
                            {busyUserId === user.id
                              ? "..."
                              : user.blocked
                              ? "Unblock"
                              : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminPanel;