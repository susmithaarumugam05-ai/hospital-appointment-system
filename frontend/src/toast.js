let listeners = [];
let nextId = 1;

export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

function emit(type, text) {
  const t = { id: nextId++, type, text };
  listeners.forEach((l) => l(t));
}

export const toast = {
  success: (text) => emit("success", text),
  error: (text) => emit("error", text),
};