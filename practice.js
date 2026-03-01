// Ambil Element DOM (input, button, dan list)
const input = document.getElementById("taskInput");
const buttonTambah = document.getElementById("addTaskButton");
const list = document.getElementById("tasks");

// Tambahkan Event Listener pada tombol "Tambah"
buttonTambah.addEventListener("click", function() {
    const inputValue = input.value.trim();

    if (inputValue === '') return;

    // tambahkan ke array dan simpan
    todos.push({ text: inputValue, completed: false });
    saveTodos();
    renderTodos();

    // Kosongkan input setelah menambahkan tugas
    input.value = '';
});

// Fungsi tekan ENTER > buttonTambah
input.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        buttonTambah.click();
    };
});

// helper untuk membuat elemen list dari data todo
function createTaskElement(todo, idx) {
    const listText = document.createElement("li");
    listText.dataset.index = idx;
    const checkList = document.createElement('div');
    const spanText = document.createElement('span');
    spanText.textContent = todo.text;
    // allow the span to grow so input can fill width when editing
    spanText.classList.add('flex-1');

    // apply state
    if (todo.completed) {
        spanText.classList.add('line-through', 'text-neutral-500');
    }

    const leftContainer = document.createElement('div');

    const defaultCheck = document.createElement('div');
    defaultCheck.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-icon lucide-circle cursor-pointer"><circle cx="12" cy="12" r="10"/></svg>`;
    const checked = document.createElement('div');
    checked.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check-icon lucide-circle-check cursor-pointer"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;
    if (!todo.completed) {
        checked.classList.add('hidden');
    } else {
        defaultCheck.classList.add('hidden');
    }

    checkList.addEventListener('click', function() {
        spanText.classList.toggle('line-through');
        spanText.classList.toggle('text-neutral-500');
        defaultCheck.classList.toggle('hidden');
        checked.classList.toggle('hidden');
        // update data
        todos[idx].completed = !todos[idx].completed;
        saveTodos();
    });

    const btnHapus = document.createElement('btnHapus');
    btnHapus.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2-icon lucide-trash-2"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
    `;
    btnHapus.addEventListener('click', function() {
        itemDeleteIndex = idx;
        modal.classList.remove('hidden');
    });

    // edit handler with callback to save
    enableEdit(spanText, function(newText) {
        todos[idx].text = newText;
        saveTodos();
    });

    leftContainer.appendChild(checkList);
    leftContainer.appendChild(spanText);

    listText.appendChild(leftContainer);
    listText.appendChild(btnHapus);

    checkList.appendChild(defaultCheck);
    checkList.appendChild(checked);

    // styling
    listText.className = 'flex justify-between items-center p-2 border-b border-[#3b3b3b] text-left';
    leftContainer.className = 'flex items-center gap-3 flex-1 min-w-0';
    btnHapus.className = 'text-red-500 hover:text-red-600 cursor-pointer';

    return listText;
}

function renderTodos() {
    list.innerHTML = '';
    todos.forEach((todo, idx) => {
        const el = createTaskElement(todo, idx);
        list.appendChild(el);
    });
}

// Edit tugas
function enableEdit(spanElement, onSave) {
    spanElement.addEventListener('click', function (event) {

        const inputEdit = document.createElement('input');
        inputEdit.type = 'text';
        inputEdit.value = spanElement.textContent;
        // make input fill remaining horizontal space with left-aligned text
        inputEdit.className = 'bg-transparent border-gray-400 outline-none w-full flex-1 text-left';

        const parent = spanElement.parentElement;
        parent.replaceChild(inputEdit, spanElement);
        inputEdit.focus();

        // Set kursor pada posisi klik
        const range = document.caretRangeFromPoint(event.clientX, event.clientY);
        if (range && range.startContainer === spanElement) {
            inputEdit.setSelectionRange(range.startOffset, range.startOffset);
        } else {
            // fallback ke akhir jika caretRangeFromPoint gagal
            inputEdit.setSelectionRange(inputEdit.value.length, inputEdit.value.length);
        }

        // Ubah warna border-bottom item jadi putih saat edit aktif
        const listItem = parent.parentElement; // li
        if (listItem) listItem.style.borderBottomColor = '#ffffff';

        // Fungsi bantu untuk menyelesaikan edit dan mengembalikan border
        function finishEdit() {
            const newSpan = document.createElement('span');
            newSpan.textContent = inputEdit.value;
            parent.replaceChild(newSpan, inputEdit);
            enableEdit(newSpan, onSave); // Pasang lagi edit ke span baru
            if (listItem) listItem.style.borderBottomColor = '#3b3b3b';
            if (onSave) onSave(inputEdit.value);
        }

        inputEdit.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                finishEdit();
            }
        });

        // Jika user klik di luar (blur), juga simpan perubahan dan kembalikan warna
        inputEdit.addEventListener('blur', function () {
            finishEdit();
        });
    });
};

// Modal PopUp Hapus List
const modal = document.getElementById('confirmModal');
const confirmDelete = document.getElementById('confirmDelete');
const cancelDelete = document.getElementById('cancelDelete');
let itemDeleteIndex = null;

modal.classList.add('hidden');

confirmDelete.addEventListener('click', function() {
    if (itemDeleteIndex !== null) {
        todos.splice(itemDeleteIndex, 1);
        saveTodos();
        renderTodos();
        itemDeleteIndex = null;
    }
    modal.classList.add('hidden');
});

cancelDelete.addEventListener('click', function() {
    modal.classList.add('hidden');
});

// Local Storage
let todos = JSON.parse(localStorage.getItem('todos')) || [];

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
};

// render saved items right away
renderTodos();
