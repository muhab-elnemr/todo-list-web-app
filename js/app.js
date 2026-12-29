const taskForm = document.getElementById("taskForm")
const taskTitle = document.getElementById("taskTitle")
const taskDate = document.getElementById("taskDate")
const taskTime = document.getElementById("taskTime")
const taskPriority = document.getElementById("taskPriority")
const sortSelect = document.getElementById("sortSelect")
const themeToggleBtn = document.getElementById("themeToggleBtn")

const activeList = document.getElementById("activeList")
const doneList = document.getElementById("doneList")
const overdueList = document.getElementById("overdueList")

const countAll = document.getElementById("countAll")
const countActive = document.getElementById("countActive")
const countDone = document.getElementById("countDone")
const countLate = document.getElementById("countLate")

const clearDoneBtn = document.getElementById("clearDoneBtn")
const navButtons = document.querySelectorAll(".nav-btn")
const panels = document.querySelectorAll("[data-panel]")

let tasks = JSON.parse(localStorage.getItem("ecuTasks") || "[]")
let currentSort = "newest"
let currentTheme = localStorage.getItem("ecuTheme") || "light"

function saveTasks() {
  localStorage.setItem("ecuTasks", JSON.stringify(tasks))
}

function saveTheme() {
  localStorage.setItem("ecuTheme", currentTheme)
}

function applyTheme() {
  document.body.setAttribute("data-theme", currentTheme)
  themeToggleBtn.textContent = currentTheme === "dark" ? "Light Mode" : "Dark Mode"
}

function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text
  return div.innerHTML
}

function priorityWeight(priority) {
  if (priority === "high") return 3
  if (priority === "medium") return 2
  return 1
}

function priorityLabel(priority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}

function getDueTime(task) {
  if (!task.date && !task.time) return null
  const d = task.date || "9999-12-31"
  const t = task.time || "23:59"
  return new Date(`${d}T${t}:00`).getTime()
}

function isOverdue(task) {
  return !task.done && getDueTime(task) !== null && getDueTime(task) < Date.now()
}

function renderEmpty(container, text) {
  container.innerHTML = `<tr><td colspan="3"><div class="empty-state">${text}</div></td></tr>`
}

function taskRow(task, index) {
  const dueDate = task.date || "-"
  const dueTime = task.time || "-"
  const stateText = task.done ? "Done" : isOverdue(task) ? "Overdue" : "Active"
  const doneClass = task.done ? "text-decoration-line-through opacity-75" : ""

  return `
    <tr>
      <td>
        <p class="task-title ${doneClass}">${escapeHtml(task.title)}</p>
        <span class="task-meta">${escapeHtml(dueDate)} · ${escapeHtml(stateText)} · <span class="badge text-bg-secondary priority-badge">${priorityLabel(task.priority)}</span></span>
      </td>
      <td class="${doneClass}">${escapeHtml(dueTime)}</td>
      <td>
        <div class="action-group">
          ${task.done ? `<button class="btn btn-sm btn-outline-secondary" onclick="markTask(${index}, false)">Undo</button>` : `<button class="btn btn-sm btn-success" onclick="markTask(${index}, true)">Done</button>`}
          <button class="btn btn-sm btn-outline-primary" onclick="editTask(${index})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${index})">Delete</button>
        </div>
      </td>
    </tr>
  `
}

function sortTasks(list) {
  const arr = [...list]

  if (currentSort === "oldest") return arr.reverse()

  if (currentSort === "priority") {
    return arr.sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority))
  }

  if (currentSort === "due") {
    return arr.sort((a, b) => {
      const aDue = getDueTime(a) ?? Number.MAX_SAFE_INTEGER
      const bDue = getDueTime(b) ?? Number.MAX_SAFE_INTEGER
      return aDue - bDue
    })
  }

  return arr
}

function updateCounts() {
  const done = tasks.filter(t => t.done).length
  const late = tasks.filter(t => isOverdue(t)).length
  const active = tasks.filter(t => !t.done && !isOverdue(t)).length

  countAll.textContent = tasks.length
  countActive.textContent = active
  countDone.textContent = done
  countLate.textContent = late
}

function setView(view) {
  navButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.view === view)
  })

  panels.forEach(panel => {
    if (view === "all") {
      panel.classList.remove("hidden-panel")
    } else {
      panel.classList.toggle("hidden-panel", panel.dataset.panel !== view)
    }
  })
}

function render() {
  const activeTasks = sortTasks(tasks.filter(t => !t.done && !isOverdue(t)))
  const doneTasks = sortTasks(tasks.filter(t => t.done))
  const overdueTasks = sortTasks(tasks.filter(t => isOverdue(t)))

  activeList.innerHTML = activeTasks.length ? activeTasks.map(t => taskRow(t, tasks.indexOf(t))).join("") : ""
  doneList.innerHTML = doneTasks.length ? doneTasks.map(t => taskRow(t, tasks.indexOf(t))).join("") : ""
  overdueList.innerHTML = overdueTasks.length ? overdueTasks.map(t => taskRow(t, tasks.indexOf(t))).join("") : ""

  if (!activeTasks.length) renderEmpty(activeList, "No active tasks")
  if (!doneTasks.length) renderEmpty(doneList, "No done tasks")
  if (!overdueTasks.length) renderEmpty(overdueList, "No overdue tasks")

  updateCounts()
  saveTasks()
}

window.markTask = function (index, done) {
  tasks[index].done = done
  render()
}

window.deleteTask = function (index) {
  tasks.splice(index, 1)
  render()
}

window.editTask = function (index) {
  const current = tasks[index]

  const newTitle = prompt("Edit task", current.title)
  if (newTitle === null) return
  if (!newTitle.trim()) return

  const newDate = prompt("Edit day (YYYY-MM-DD)", current.date || "")
  if (newDate !== null) current.date = newDate.trim()

  const newTime = prompt("Edit time (HH:MM)", current.time || "")
  if (newTime !== null) current.time = newTime.trim()

  const newPriority = prompt("Edit priority: low, medium, high", current.priority)
  if (newPriority !== null) {
    const p = newPriority.trim().toLowerCase()
    if (["low", "medium", "high"].includes(p)) current.priority = p
  }

  current.title = newTitle.trim()
  render()
}

taskForm.addEventListener("submit", function (e) {
  e.preventDefault()

  const title = taskTitle.value.trim()
  if (!title) return

  tasks.unshift({
    title: title,
    date: taskDate.value,
    time: taskTime.value,
    priority: taskPriority.value,
    done: false
  })

  taskTitle.value = ""
  taskDate.value = ""
  taskTime.value = ""
  taskPriority.value = "medium"
  taskTitle.focus()
  render()
})

clearDoneBtn.addEventListener("click", function () {
  tasks = tasks.filter(t => !t.done)
  render()
})

navButtons.forEach(btn => {
  btn.addEventListener("click", function () {
    setView(btn.dataset.view)
  })
})

sortSelect.addEventListener("change", function () {
  currentSort = sortSelect.value
  render()
})

themeToggleBtn.addEventListener("click", function () {
  currentTheme = currentTheme === "dark" ? "light" : "dark"
  saveTheme()
  applyTheme()
})

applyTheme()
setView("all")
render()
