const fileInput = document.querySelector('#fileInput');
const uploadButton = document.querySelector('#uploadButton');
const refreshButton = document.querySelector('#refreshButton');
const fileList = document.querySelector('#fileList');
const dropzone = document.querySelector('#dropzone');
const statusText = document.querySelector('#status');
const progress = document.querySelector('#progress');

let selectedFile = null;

fileInput.addEventListener('change', () => {
  selectedFile = fileInput.files?.[0] || null;
  updateSelection();
});

for (const eventName of ['dragenter', 'dragover']) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  });
}

for (const eventName of ['dragleave', 'drop']) {
  dropzone.addEventListener(eventName, () => dropzone.classList.remove('is-dragging'));
}

dropzone.addEventListener('drop', (event) => {
  event.preventDefault();
  selectedFile = event.dataTransfer.files?.[0] || null;
  updateSelection();
});

uploadButton.addEventListener('click', uploadSelectedFile);
refreshButton.addEventListener('click', loadFiles);

function updateSelection() {
  const title = dropzone.querySelector('.drop-title');
  title.textContent = selectedFile ? selectedFile.name : 'Choose a file or drop it here';
  statusText.textContent = selectedFile ? formatBytes(selectedFile.size) : 'Ready';
}

function uploadSelectedFile() {
  if (!selectedFile) {
    statusText.textContent = 'Pick a file first';
    return;
  }

  const formData = new FormData();
  formData.append('file', selectedFile);

  const request = new XMLHttpRequest();
  request.open('POST', '/api/upload');

  request.upload.addEventListener('progress', (event) => {
    if (!event.lengthComputable) return;
    progress.hidden = false;
    progress.value = Math.round((event.loaded / event.total) * 100);
  });

  request.addEventListener('load', async () => {
    uploadButton.disabled = false;
    progress.hidden = true;

    if (request.status >= 200 && request.status < 300) {
      statusText.textContent = 'Uploaded';
      selectedFile = null;
      fileInput.value = '';
      updateSelection();
      await loadFiles();
    } else {
      statusText.textContent = 'Upload failed';
    }
  });

  request.addEventListener('error', () => {
    uploadButton.disabled = false;
    progress.hidden = true;
    statusText.textContent = 'Connection lost';
  });

  uploadButton.disabled = true;
  statusText.textContent = 'Uploading';
  request.send(formData);
}

async function loadFiles() {
  const response = await fetch('/api/files');
  const data = await response.json();
  renderFiles(data.files || []);
}

function renderFiles(files) {
  fileList.innerHTML = '';

  if (files.length === 0) {
    fileList.innerHTML = '<div class="empty">No received files yet.</div>';
    return;
  }

  for (const file of files) {
    const row = document.createElement('article');
    row.className = 'file-row';
    row.innerHTML = `
      <div>
        <div class="file-name"></div>
        <div class="file-meta">${formatBytes(file.size)} · ${new Date(file.uploadedAt).toLocaleString()}</div>
      </div>
      <a href="/download/${encodeURIComponent(file.name)}">Download</a>
    `;
    row.querySelector('.file-name').textContent = file.name;
    fileList.append(row);
  }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

loadFiles().catch(() => {
  statusText.textContent = 'Cannot load files';
});
