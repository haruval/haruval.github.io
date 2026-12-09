const projects = document.getElementById('projects');
const template = document.getElementById('project');

function projectEntry(project) {
    const entry = template.content.cloneNode(true);
    const title = entry.querySelector('h2 a');
    title.textContent = project.name;
    if (project.link) {
        title.href = project.link;
        title.append(' →');
    } else {
        title.replaceWith(project.name);
    }

    const source = entry.querySelector('.source');
    source.href = project.github;
    source.setAttribute('aria-label', project.name + ' on GitHub');
    entry.querySelector('.description').textContent = project.abstract;
    entry.querySelector('.stack').textContent = project.stack.join(' · ');
    return entry;
}

// Keep the static project links available if the detailed catalog fails to load.
try {
    const response = await fetch('/portfolio/projects.json');
    if (!response.ok) throw new Error('Project catalog returned ' + response.status);
    const catalog = await response.json();
    projects.replaceChildren(...catalog.projects.map(projectEntry));
} catch (error) {
    console.error('Could not load project details', error);
}
