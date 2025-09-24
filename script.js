const Form = document.getElementById("main-form");
const errMsg = Form.querySelector(".err");
const task = document.getElementById("task");
const submitTask = document.getElementById("add-task");
const taskList = document.getElementById("list");
const taskState = document.getElementById("task-state");
const clearAllBtn = document.querySelector("#history");
window.onload = loadData
const taskDb = [];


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
    for (i = 0; i < taskDb.length; i++) {
        let className = "task";
        if (taskDb[i].done == true) { className += " taskdone" }
        text += `
         <div class="${className}">
            <div class="tasktop"><span class="sr">${i + 1}</span><button class="edit-task" data-id="${taskDb[i].id}"><i class="fa-solid fa-pen-to-square"></i></button><button class="done" data-id="${taskDb[i].id}"><i class="fa-solid fa-circle-check"></i></button><button class="delete" data-id="${taskDb[i].id}"><i class="fa-solid fa-trash"></i></button></div>
            <div class="taskbottom"><p class="task-txt">${taskDb[i].value}</p></div>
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
    const doneBtn = e.target.closest(".done");
    const deleteBtn = e.target.closest(".delete");
    const editBtn = e.target.closest(".edit-task");

    if (doneBtn) {
        const id = doneBtn.dataset.id;
        markDone(id);
    }

    if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        deleteTask(id);
    }

    if (editBtn) {
        const id = editBtn.dataset.id;
        openEditBox(id);
    }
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

