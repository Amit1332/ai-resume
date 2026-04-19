const BASE = "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res;
}

export async function apiSignup(email, password) {
  return request("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }).then((r) => r.json());
}

export async function apiLogin(email, password) {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  }).then((r) => r.json());
}

export async function apiNewChat(token) {
  return request("/api/chat/new-chat", {
    method: "POST",
    headers: { Authorization: token },
  }).then((r) => r.json());
}

export async function apiChatList(token) {
  return request("/api/chat/chat-list", {
    headers: { Authorization: token },
  }).then((r) => r.json());
}

export async function apiLoadChat(token, chatId) {
  return request(`/api/chat/chats/${chatId}`, {
    headers: { Authorization: token },
  }).then((r) => r.json());
}

export async function apiUpload(token, file) {
  const formData = new FormData();
  formData.append("file", file);
  return request("/api/chat/upload", {
    method: "POST",
    headers: { Authorization: token },
    body: formData,
  }).then((r) => r.json());
}

export async function apiAsk(token, query, chatId) {
  return request("/api/chat/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: token },
    body: JSON.stringify({ query, chatId }),
  });
}
