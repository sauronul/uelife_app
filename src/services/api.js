const API_URL = "http://127.0.0.1:8000";

function getAuthHeader() {
  const token = localStorage.getItem("token");
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

function hasNestedObject(obj) {
  return Object.values(obj).some(
    v => typeof v === "object" && v !== null
  );
}

export async function apiPost(path, body) {

  const isComplex = hasNestedObject(body);

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      ...(isComplex
        ? { "Content-Type": "application/json" }
        : { "Content-Type": "application/x-www-form-urlencoded" }),
      ...getAuthHeader()
    },
    body: isComplex
      ? JSON.stringify(body)
      : new URLSearchParams(body)
  });

  return res.json();
}

export async function apiGet(path) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "GET",
    headers: {
      ...getAuthHeader()
    }
  });

  return res.json();
}

export async function apiPut(path) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "PUT",
    headers: {
      ...getAuthHeader(),
    },
  });

  return res.json();
}

export async function apiDelete(path) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "DELETE",
    headers: {
      ...getAuthHeader(),
    },
  });

  return res.json();
}