const projectTitle = document.getElementById('wipProjectTitle');
const projectName = new URLSearchParams(window.location.search).get('project');

if (projectTitle && projectName) {
    projectTitle.textContent = projectName;
}
