(() => {
  const STORAGE_KEY = "todo-app-items";

  /** @type {{id: string, text: string, done: boolean, due: string}[]} */
  let todos = loadTodos();
  let filter = "all";

  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const dueInput = document.getElementById("todo-due");
  const list = document.getElementById("todo-list");
  const emptyState = document.getElementById("empty-state");
  const itemsLeft = document.getElementById("items-left");
  const filtersEl = document.getElementById("filters");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const todayEl = document.getElementById("today");

  todayEl.textContent = new Date().toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function makeId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function isOverdue(due, done) {
    if (!due || done) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(due) < today;
  }

  function formatDue(due) {
    const [y, m, d] = due.split("-");
    return `${m}/${d}`;
  }

  function render() {
    const filtered = todos.filter((t) => {
      if (filter === "active") return !t.done;
      if (filter === "completed") return t.done;
      return true;
    });

    list.innerHTML = "";

    for (const todo of filtered) {
      const li = document.createElement("li");
      li.className = "todo-item" + (todo.done ? " completed" : "");
      li.dataset.id = todo.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "todo-checkbox";
      checkbox.checked = todo.done;
      checkbox.addEventListener("change", () => toggleTodo(todo.id));

      const body = document.createElement("div");
      body.className = "todo-body";

      const text = document.createElement("span");
      text.className = "todo-text";
      text.textContent = todo.text;
      text.contentEditable = "true";
      text.spellcheck = false;
      text.addEventListener("blur", () => commitEdit(todo.id, text.textContent));
      text.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          text.blur();
        }
      });
      body.appendChild(text);

      if (todo.due) {
        const dueLabel = document.createElement("span");
        dueLabel.className =
          "todo-due-label" + (isOverdue(todo.due, todo.done) ? " overdue" : "");
        dueLabel.textContent = "期限: " + formatDue(todo.due);
        body.appendChild(dueLabel);
      }

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-btn";
      deleteBtn.type = "button";
      deleteBtn.textContent = "✕";
      deleteBtn.setAttribute("aria-label", "削除");
      deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

      li.appendChild(checkbox);
      li.appendChild(body);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    }

    emptyState.hidden = filtered.length !== 0;

    const remaining = todos.filter((t) => !t.done).length;
    itemsLeft.textContent = `${remaining} 件残り`;
  }

  function addTodo(text, due) {
    const trimmed = text.trim();
    if (!trimmed) return;
    todos.unshift({ id: makeId(), text: trimmed, done: false, due: due || "" });
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find((t) => t.id === id);
    if (todo) {
      todo.done = !todo.done;
      saveTodos();
      render();
    }
  }

  function deleteTodo(id) {
    todos = todos.filter((t) => t.id !== id);
    saveTodos();
    render();
  }

  function commitEdit(id, newText) {
    const trimmed = newText.trim();
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;
    if (!trimmed) {
      deleteTodo(id);
      return;
    }
    todo.text = trimmed;
    saveTodos();
    render();
  }

  function setFilter(newFilter) {
    filter = newFilter;
    for (const btn of filtersEl.querySelectorAll(".filter-btn")) {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    }
    render();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTodo(input.value, dueInput.value);
    input.value = "";
    dueInput.value = "";
    input.focus();
  });

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (btn) setFilter(btn.dataset.filter);
  });

  clearCompletedBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    saveTodos();
    render();
  });

  render();
})();
