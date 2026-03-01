// DOM Elements - will be initialized when ready
let titleInput;
let promptInput;
let addBtn;
let cancelAddBtn;
let toggleAddBtn;
let addFormSection;
let promptList;
let listView;
let formView;
let editView;
let backBtn;
let editBackBtn;
let formContainer;
let copyBtn;
let formTitle;
let editTitleInput;
let editInput;
let saveEditBtn;
let cancelEditBtn;
let editPromptsBtn;
let isEditMode = false;

let currentPromptId = null;
let currentTemplate = null;
let editingPromptId = null;

// Regular expression to find placeholders
const PLACEHOLDER_REGEX = /\[USER_PROMPT:\s*"([^"]+)"\]/g;

// Initialize everything when DOM is ready
function initializeApp() {
    // Get DOM Elements
    titleInput = document.getElementById('titleInput');
    promptInput = document.getElementById('promptInput');
    addBtn = document.getElementById('addBtn');
    cancelAddBtn = document.getElementById('cancelAddBtn');
    toggleAddBtn = document.getElementById('toggleAddBtn');
    addFormSection = document.getElementById('addFormSection');
    promptList = document.getElementById('promptList');
    listView = document.getElementById('listView');
    formView = document.getElementById('formView');
    editView = document.getElementById('editView');
    backBtn = document.getElementById('backBtn');
    editBackBtn = document.getElementById('editBackBtn');
    formContainer = document.getElementById('formContainer');
    copyBtn = document.getElementById('copyBtn');
    formTitle = document.getElementById('formTitle');
    editTitleInput = document.getElementById('editTitleInput');
    editInput = document.getElementById('editInput');
    saveEditBtn = document.getElementById('saveEditBtn');
    cancelEditBtn = document.getElementById('cancelEditBtn');
    editPromptsBtn = document.getElementById('editPromptsBtn');

    // Set up event listeners
    if (editPromptsBtn) editPromptsBtn.addEventListener('click', toggleEditMode);
    if (toggleAddBtn) toggleAddBtn.addEventListener('click', toggleAddForm);
    if (addBtn) addBtn.addEventListener('click', addPrompt);
    if (cancelAddBtn) cancelAddBtn.addEventListener('click', hideAddForm);
    if (backBtn) backBtn.addEventListener('click', showListView);
    if (editBackBtn) editBackBtn.addEventListener('click', showListView);
    if (copyBtn) copyBtn.addEventListener('click', copyCompletedPrompt);
    if (saveEditBtn) saveEditBtn.addEventListener('click', saveEdit);
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', showListView);

    // Load existing prompts
    loadPrompts();
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    // DOM is already ready
    initializeApp();
}

// Functions
function toggleAddForm() {
    switchView('addView');
}

function hideAddForm() {
    titleInput.value = "";
    promptInput.value = "";
    switchView('listView');
}

function showAddView() {
    switchView('addView');
}

function toggleEditMode() {
    isEditMode = !isEditMode;
    editPromptsBtn.classList.toggle('active');
    loadPrompts();
}

function addPrompt() {
    const title = titleInput.value.trim();
    const template = promptInput.value.trim();

    if (title === "") {
        alert("Please enter a title for this prompt");
        return;
    }

    if (template === "") {
        alert("Please enter a prompt template");
        return;
    }

    const id = Date.now().toString();
    const prompt = {
        id: id,
        title: title,
        template: template,
        createdAt: new Date().toLocaleString()
    };

    chrome.storage.local.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        prompts.push(prompt);

        chrome.storage.local.set({ prompts }, () => {
            titleInput.value = "";
            promptInput.value = "";
            hideAddForm();
            loadPrompts();
        });
    });
}

function loadPrompts() {
    chrome.storage.local.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        promptList.innerHTML = '';

        if (prompts.length === 0) {
            promptList.innerHTML = '<li class="empty-state">No prompts yet. Add one above!</li>';
            return;
        }

        prompts.forEach((prompt, index) => {
            const displayTitle = (prompt && prompt.title) ? prompt.title : 'Untitled';

            const li = document.createElement('li');
            li.className = 'prompt-item';
            li.draggable = isEditMode;
            li.dataset.promptId = prompt.id;

            if (isEditMode) {
                const dragHandle = document.createElement('div');
                dragHandle.className = 'drag-handle';
                dragHandle.textContent = '⋮⋮';
                dragHandle.title = 'Drag to reorder';
                li.appendChild(dragHandle);
            }

            const content = document.createElement('div');
            content.className = 'prompt-content';
            content.innerHTML = `
                <div class="prompt-text">${escapeHtml(displayTitle)}</div>
            `;
            content.style.cursor = isEditMode ? 'default' : 'pointer';

            if (!isEditMode) {
                content.addEventListener('click', () => showFormView(prompt));
            }

            const buttonGroup = document.createElement('div');
            buttonGroup.className = 'button-group';

            if (isEditMode) {
                const editBtn = document.createElement('button');
                editBtn.className = 'btn btn-edit';
                editBtn.textContent = 'Edit';
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    showEditView(prompt);
                });

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn btn-delete';
                deleteBtn.textContent = 'Delete';
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deletePrompt(prompt.id);
                });

                buttonGroup.appendChild(editBtn);
                buttonGroup.appendChild(deleteBtn);
                li.appendChild(content);
                li.appendChild(buttonGroup);
            } else {
                li.appendChild(content);
            }

            promptList.appendChild(li);
        });

        // Add drag event listeners if in edit mode
        if (isEditMode) {
            const items = promptList.querySelectorAll('.prompt-item');
            items.forEach(item => {
                item.addEventListener('dragstart', handleDragStart);
                item.addEventListener('dragover', handleDragOver);
                item.addEventListener('drop', handleDrop);
                item.addEventListener('dragend', handleDragEnd);
            });
        }
    });
}

let draggedItem = null;

function handleDragStart(e) {
    draggedItem = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';

    if (this !== draggedItem) {
        const rect = this.getBoundingClientRect();
        const midpoint = rect.top + rect.height / 2;
        if (e.clientY < midpoint) {
            this.parentNode.insertBefore(draggedItem, this);
        } else {
            this.parentNode.insertBefore(draggedItem, this.nextSibling);
        }
    }
    return false;
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    return false;
}

function handleDragEnd(e) {
    this.classList.remove('dragging');

    // Save new order to storage
    chrome.storage.local.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        const items = promptList.querySelectorAll('.prompt-item');
        const newOrder = Array.from(items).map(item =>
            prompts.find(p => p.id === item.dataset.promptId)
        );

        chrome.storage.local.set({ prompts: newOrder }, () => {
            loadPrompts();
        });
    });
}

function showFormView(prompt) {
    currentPromptId = prompt.id;
    currentTemplate = prompt.template || '';

    // Extract placeholders
    const placeholders = [];
    let match;

    if (currentTemplate) {
        PLACEHOLDER_REGEX.lastIndex = 0;  // Reset regex state
        while ((match = PLACEHOLDER_REGEX.exec(currentTemplate)) !== null) {
            placeholders.push(match[1]);
        }
    }

    // Build form
    formContainer.innerHTML = '';

    if (placeholders.length === 0) {
        const noInputMsg = document.createElement('p');
        noInputMsg.textContent = 'This prompt has no placeholders. You can copy it directly:';
        formContainer.appendChild(noInputMsg);
    } else {
        placeholders.forEach((placeholder, index) => {
            const fieldGroup = document.createElement('div');
            fieldGroup.className = 'form-group';

            const label = document.createElement('label');
            label.htmlFor = `input-${index}`;
            label.textContent = placeholder;

            const input = document.createElement('textarea');
            input.id = `input-${index}`;
            input.placeholder = `Enter ${placeholder}`;
            input.rows = 3;
            input.dataset.placeholder = placeholder;

            fieldGroup.appendChild(label);
            fieldGroup.appendChild(input);
            formContainer.appendChild(fieldGroup);
        });
    }

    const displayTitle = prompt.title || (prompt.template && prompt.template.substring(0, 50) + '...') || 'Untitled';
    formTitle.textContent = `Fill in the details for: "${displayTitle}"`;
    switchView('formView');
}

function showListView() {
    currentPromptId = null;
    currentTemplate = null;
    editingPromptId = null;
    switchView('listView');
}

function switchView(viewId) {
    listView.classList.remove('active');
    formView.classList.remove('active');
    editView.classList.remove('active');
    addFormSection.classList.add('hidden');
    document.body.classList.remove('add-view', 'edit-view');

    if (viewId === 'listView') {
        listView.classList.add('active');
    } else if (viewId === 'formView') {
        formView.classList.add('active');
    } else if (viewId === 'editView') {
        editView.classList.add('active');
        document.body.classList.add('edit-view');
    } else if (viewId === 'addView') {
        listView.classList.add('active'); // Keep the list view active
        addFormSection.classList.remove('hidden');
        document.body.classList.add('add-view');
    }
}

function copyCompletedPrompt() {
    if (!currentTemplate) return;

    let completedPrompt = currentTemplate;
    const inputs = formContainer.querySelectorAll('textarea');

    inputs.forEach(input => {
        const placeholder = input.dataset.placeholder;
        const value = input.value;
        const regex = new RegExp(`\\[USER_PROMPT:\\s*"${placeholder.replace(/[.*+?^${}()|[\]\\\\]/g, '\\\\$&')}"\\]`, 'g');
        completedPrompt = completedPrompt.replace(regex, value);
    });

    navigator.clipboard.writeText(completedPrompt).then(() => {
        // Show feedback
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✓ Copied!';
        copyBtn.disabled = true;
        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.disabled = false;
        }, 2000);
    }).catch(err => {
        alert('Failed to copy: ' + err);
    });
}

function deletePrompt(id) {
    chrome.storage.local.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        const updated = prompts.filter(p => p.id !== id);
        chrome.storage.local.set({ prompts: updated }, () => {
            loadPrompts();
        });
    });
}

function showEditView(prompt) {
    editingPromptId = prompt.id;
    editTitleInput.value = prompt.title || (prompt.template && prompt.template.substring(0, 50) + '...') || 'Untitled';
    editInput.value = prompt.template || '';
    switchView('editView');
}

function saveEdit() {
    const updatedTitle = editTitleInput.value.trim();
    const updatedTemplate = editInput.value.trim();

    if (updatedTitle === "") {
        alert("Title cannot be empty");
        return;
    }

    if (updatedTemplate === "") {
        alert("Prompt template cannot be empty");
        return;
    }

    chrome.storage.local.get(['prompts'], (result) => {
        const prompts = result.prompts || [];
        const promptToUpdate = prompts.find(p => p.id === editingPromptId);

        if (promptToUpdate) {
            promptToUpdate.title = updatedTitle;
            promptToUpdate.template = updatedTemplate;
            chrome.storage.local.set({ prompts }, () => {
                editingPromptId = null;
                loadPrompts();
                showListView();
            });
        }
    });
}

function escapeHtml(text) {
    if (!text || typeof text !== 'string') {
        return '';
    }
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}