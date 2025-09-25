const Form = document.getElementById("main-form");
const errMsg = Form.querySelector(".err");
const task = document.getElementById("task");
const submitTask = document.getElementById("add-task");
const taskList = document.getElementById("list");
const taskState = document.getElementById("task-state");
const clearAllBtn = document.querySelector("#history");
window.onload = loadData
const taskDb = [];

document.getElementById("year").textContent = new Date().getFullYear();
function loadData() {
    let tasks = JSON.parse(localStorage.getItem("task")) || [];
    taskDb.length = 0;
    taskDb.push(...tasks);
    updateTaskList();
}

function updateDb() {
    localStorage.setItem("task", JSON.stringify(taskDb));
    loadData();
}


function updateTaskList() {
    let text = "";
    for (let i = 0; i < taskDb.length; i++) {
        let task = taskDb[i];
        let className = "task";
        let isLong = task.value.length > 260;
        let shortText = task.value.slice(0, 260);
        let fullText = task.value;
        let taskContent = isLong
            ? `${shortText}<span class="ellipsis">...</span><span class="full-text hidden">${fullText}</span><button class="read-more" data-id="${task.id}">Read More</button>`
            : fullText;

        if (task.done) {
            className += " taskdone";
        }

        text += `
            <div class="${className}">
                <div class="tasktop">
                    <span class="sr">${i + 1}</span>
                    <button class="edit-task" data-id="${task.id}"><i class="fa-solid fa-pen-to-square"></i></button>
                    <button class="done" data-id="${task.id}"><i class="fa-solid fa-circle-check"></i></button>
                    <button class="delete" data-id="${task.id}"><i class="fa-solid fa-trash"></i></button>
                </div>
                <div class="taskbottom">
                    <p class="task-txt" data-id="${task.id}">${taskContent}</p>
                </div>
                <div class="task-time">Added ${timeAgo(new Date(task.id))}</div>
            </div>
        `;
    }

    let stateText = "";
    if (taskDb.length === 0) {
        stateText = "No tasks added";
    } else {
        let doneTasks = taskDb.filter(task => task.done).length;
        stateText = `<span>Total Tasks: ${taskDb.length}</span><span> Completed: ${doneTasks}</span> <span> Pending: ${taskDb.length - doneTasks}</span>`;
    }
    taskState.innerHTML = stateText;
    taskList.innerHTML = text;
    taskList.addEventListener("click", (e) => {
        const readBtn = e.target.closest(".read-more");
        if (readBtn) {
            const parentP = readBtn.closest(".taskbottom").querySelector(".task-txt");
            const fullTextEl = parentP.querySelector(".full-text");
            const ellipsis = parentP.querySelector(".ellipsis");

            if (readBtn.textContent === "Read More") {
                readBtn.textContent = "Read Less";
                fullTextEl.classList.remove("hidden");
                ellipsis.style.display = "none";
            } else {
                readBtn.textContent = "Read More";
                fullTextEl.classList.add("hidden");
                ellipsis.style.display = "inline";
            }
        }
    });

}



function deleteTask(id) {
    for (i = 0; i < taskDb.length; i++) {
        if (taskDb[i].id == id) {
            taskDb.splice(i, 1);
            break;
        }
    };
    updateDb();
}
function markDone(id) {
    for (let task of taskDb) {
        if (task.id == id) {
            task.done = !task.done
            break;
        }
    }
    updateDb();
}


submitTask.addEventListener("click", (e) => {
    e.preventDefault();
    if (task.value === '') {
        errMsg.textContent = "Task must contain some text";
        return;
    }
    if (task.value.length >= 500) {
        errMsg.textContent = "Task too long to add max 500char allowed";
        return;
    }
    let id = Date.now();
    taskDb.unshift({ id: id, value: task.value, done: false })
    task.value = '';
    updateDb();
})
task.addEventListener("input", () => {
    errMsg.textContent = '';
})

clearAllBtn.addEventListener("click", (e) => {
    if (e.target.classList.contains("clear-all")) {
        taskDb.length = 0;
        updateDb();
    }
    if (e.target.classList.contains("clear-completed")) {
        let pendingTasks = taskDb.filter(task => !task.done);
        taskDb.length = 0;
        taskDb.push(...pendingTasks);
        updateDb();
    }
    if (e.target.classList.contains("clear-pending")) {
        let completedTasks = taskDb.filter(task => task.done);
        taskDb.length = 0;
        taskDb.push(...completedTasks);
        updateDb();
    }
})
taskList.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.classList.contains("done")) markDone(id);
  if (btn.classList.contains("delete")) deleteTask(id);
  if (btn.classList.contains("edit-task")) openEditBox(id);
});



function openEditBox(id) {
    document.body.classList.add('no-scroll');
    let editModel = document.createElement("div");
    editModel.classList.add("edit-overlay");
    let editIndex;
    for (let i = 0; i < taskDb.length; i++) {
        if (taskDb[i].id == id) {
            editIndex = i;
            break;
        }
    }
    editModel.innerHTML = `
    <div id="edit-box">
            <h3>Edit Task</h3>
            <button id="close-edit" onclick="closeEditBox()"><i class="fa-solid fa-xmark"></i></button>
            <form id="edit-form">
                <textarea id="edit-task" name="edit-message">${taskDb[editIndex].value}</textarea>
                <p class="error-msg"></p>
                <button type="submit" id="save-edit" onclick="handleEdit(${taskDb[editIndex].id})">Save Edit</button>
                <button type="button" id="cancel-edit" onclick="closeEditBox()">Cancel</button>
            </form>
        </div>`;
    document.body.appendChild(editModel);
}

function handleEdit(id) {
    document.getElementById("edit-form").addEventListener("submit", function (e) {
        e.preventDefault();
    });
    const editTask = document.getElementById("edit-task");
    const errMsg = document.querySelector("#edit-box .error-msg");
    if (editTask.value.trim() === '') {
        errMsg.textContent = "Task must contain some text";
        return;
    }
    if (editTask.value.length >= 500) {
        errMsg.textContent = "Task too long to add max 500char allowed";
        return;
    }
    for (let task of taskDb) {
        if (task.id == id) {
            task.value = editTask.value;
            break;
        }
    }
    updateDb();
    closeEditBox();
}

function closeEditBox() {
    if (document.body.classList.contains('no-scroll')) {
        document.body.classList.remove('no-scroll');
    }
    const editOverlay = document.querySelector(".edit-overlay");
    if (editOverlay) {
        document.body.removeChild(editOverlay);
    }
}

function timeAgo(date) {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    const minutes = Math.floor(diffInSeconds / 60);
    const hours = Math.floor(diffInSeconds / 3600);
    const days = Math.floor(diffInSeconds / (3600 * 24));
    const months = Math.floor(diffInSeconds / (3600 * 24 * 30));
    const years = Math.floor(diffInSeconds / (3600 * 24 * 365));

    if (years > 1) return `${years} years ago`;
    if (years === 1) return '1 year ago';
    if (months > 1) return `${months} months ago`;
    if (months === 1) return '1 month ago';
    if (days > 1) return `${days} days ago`;
    if (days === 1) return '1 day ago';
    if (hours > 1) return `${hours} hours ago`;
    if (hours === 1) return '1 hour ago';
    if (minutes > 1) return `${minutes} minutes ago`;
    if (minutes === 1) return '1 minute ago';
    return `${diffInSeconds} seconds ago`;
}