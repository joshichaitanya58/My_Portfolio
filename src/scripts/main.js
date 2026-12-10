function isContactResult(value) {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    return typeof value.success === 'boolean'
        && (value.message === undefined || typeof value.message === 'string');
}

function showFormMessage(container, type, iconName, message) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} rounded-3`;
    alert.setAttribute('role', 'alert');

    const icon = document.createElement('i');
    icon.className = `bi ${iconName} me-2`;
    alert.append(icon, document.createTextNode(message));
    container.replaceChildren(alert);
}

const backToTopButton = document.querySelector('.back-to-top');

if (backToTopButton) {
    window.addEventListener('scroll', () => {
        backToTopButton.classList.toggle('show', window.pageYOffset > 300);
    });

    backToTopButton.addEventListener('click', event => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

const navbar = document.querySelector('.navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');
const navbarCollapse = document.getElementById('navbarNav');

if (navbarCollapse) {
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const bootstrapApi = window.bootstrap;
            if (navbarCollapse.classList.contains('show') && bootstrapApi) {
                const collapse = bootstrapApi.Collapse.getInstance(navbarCollapse)
                    || new bootstrapApi.Collapse(navbarCollapse, { toggle: false });
                collapse.hide();
            }
        });
    });
}

window.addEventListener('scroll', () => {
    if (navbar) {
        const scrolled = window.pageYOffset > 50;
        navbar.style.padding = scrolled ? '10px 0' : '15px 0';
        navbar.style.boxShadow = scrolled
            ? '0 5px 20px rgba(0, 0, 0, 0.08)'
            : '0 2px 15px rgba(0, 0, 0, 0.05)';
    }

    let currentSection = '';
    const scrollPosition = window.pageYOffset;

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + section.offsetHeight) {
            currentSection = section.id;
        }
    });

    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
    });
});

let aosRefreshTimeout;

function filterProjects(category, button) {
    const cards = document.querySelectorAll('.project-item');
    const filterButtons = document.querySelectorAll('.project-filter-btn');

    filterButtons.forEach(filterButton => filterButton.classList.remove('active'));
    button?.classList.add('active');

    cards.forEach(card => {
        if (card._hideTimeout !== undefined) {
            window.clearTimeout(card._hideTimeout);
            card._hideTimeout = undefined;
        }

        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            window.setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, 50);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.9)';
            card._hideTimeout = window.setTimeout(() => {
                card.style.display = 'none';
                card._hideTimeout = undefined;
            }, 300);
        }
    });

    window.AOS?.refresh();

    if (aosRefreshTimeout !== undefined) {
        window.clearTimeout(aosRefreshTimeout);
    }

    aosRefreshTimeout = window.setTimeout(() => {
        const aos = window.AOS;
        if (aos) {
            if (aos.refreshHard) {
                aos.refreshHard();
            } else {
                aos.refresh();
            }
        }
        window.dispatchEvent(new Event('scroll'));
    }, 350);
}

function animateCounters() {
    document.querySelectorAll('.stat-number').forEach(counter => {
        const value = counter.textContent?.trim() || '';
        const target = Number(value);
        if (!value || !Number.isInteger(target) || target < 0) {
            console.warn('Skipping counter with an invalid target.', counter);
            return;
        }

        let count = 0;
        const increment = target / 30;

        const updateCount = () => {
            count += increment;
            if (count < target) {
                counter.textContent = String(Math.min(Math.ceil(count), target));
                window.setTimeout(updateCount, 40);
            } else {
                counter.textContent = String(target);
            }
        };

        updateCount();
    });
}

let countersAnimated = false;
window.addEventListener('scroll', () => {
    const homeSection = document.getElementById('home');
    if (homeSection && !countersAnimated && homeSection.getBoundingClientRect().top < window.innerHeight) {
        animateCounters();
        countersAnimated = true;
    }
});

let projectSummariesCache = null;

async function loadProjectSummaries() {
    if (projectSummariesCache) {
        return projectSummariesCache;
    }

    try {
        const response = await fetch('/summary.json');
        if (!response.ok) {
            throw new Error(`Could not load project summaries (HTTP ${response.status}).`);
        }
        projectSummariesCache = await response.json();
        return projectSummariesCache;
    } catch (error) {
        console.warn('Could not load project summaries.', error);
        return null;
    }
}

loadProjectSummaries();

function populateTextList(list, container, values, className) {
    list.replaceChildren();

    if (!values?.length) {
        container.style.display = 'none';
        return;
    }

    values.forEach(value => {
        const item = document.createElement('li');
        item.textContent = value;
        if (className) {
            item.className = className;
        }
        list.appendChild(item);
    });
    container.style.display = 'block';
}

async function openProjectModal(projectId) {
    const modal = document.getElementById('projectModalOverlay');
    if (!modal) {
        console.error('Project modal container is missing.');
        return;
    }

    let summaries = await loadProjectSummaries();
    if (!summaries) {
        try {
            const response = await fetch('/summary.json');
            if (!response.ok) {
                throw new Error(`Could not load project summaries (HTTP ${response.status}).`);
            }
            summaries = await response.json();
            projectSummariesCache = summaries;
        } catch (error) {
            console.error('Failed to load project summaries.', error);
        }
    }

    const data = summaries?.[projectId];
    if (!data) {
        console.warn('Project summary not found.', projectId);
        window.alert('Could not load the project details. Please try again later.');
        return;
    }

    const title = document.getElementById('modalProjectTitle');
    const category = document.getElementById('modalProjectCategory');
    const status = document.getElementById('modalProjectStatus');
    const deployment = document.getElementById('modalProjectDeployment');
    const image = document.getElementById('modalProjectImage');
    const summary = document.getElementById('modalProjectSummary');

    if (title) title.textContent = data.title || 'Project Overview';
    if (category) category.textContent = data.category || 'Featured';

    if (status) {
        status.textContent = data.status || '';
        status.style.display = data.status ? 'inline-block' : 'none';
    }

    if (deployment) {
        deployment.textContent = data.deployment || '';
        deployment.style.display = data.deployment ? 'inline-block' : 'none';
    }

    if (image) {
        const mediaContainer = image.parentElement;
        if (data.image && mediaContainer) {
            image.src = data.image;
            image.alt = data.title || 'Project image';
            mediaContainer.style.display = 'block';
        } else if (mediaContainer) {
            mediaContainer.style.display = 'none';
        }
    }

    if (summary) {
        summary.textContent = data.fullSummary || data.shortSummary || '';
    }

    const highlights = document.getElementById('modalProjectHighlights');
    const highlightsContainer = document.getElementById('modalHighlightsContainer');
    if (highlights && highlightsContainer) {
        populateTextList(highlights, highlightsContainer, data.highlights);
    }

    const features = document.getElementById('modalProjectFeatures');
    const featuresContainer = document.getElementById('modalFeaturesContainer');
    if (features && featuresContainer) {
        populateTextList(features, featuresContainer, data.keyFeatures);
    }

    const technologies = document.getElementById('modalProjectTech');
    const technologiesContainer = document.getElementById('modalTechContainer');
    if (technologies && technologiesContainer) {
        technologies.replaceChildren();
        if (data.techStack?.length) {
            data.techStack.forEach(technology => {
                const badge = document.createElement('span');
                badge.className = 'badge bg-light text-dark border';
                badge.textContent = technology;
                technologies.appendChild(badge);
            });
            technologiesContainer.style.display = 'block';
        } else {
            technologiesContainer.style.display = 'none';
        }
    }

    const skills = document.getElementById('modalProjectSkills');
    const skillsContainer = document.getElementById('modalSkillsContainer');
    if (skills && skillsContainer) {
        skills.replaceChildren();
        if (data.skillsDemonstrated?.length) {
            data.skillsDemonstrated.forEach(skill => {
                const pill = document.createElement('span');
                pill.className = 'skill-pill';
                pill.textContent = skill;
                skills.appendChild(pill);
            });
            skillsContainer.style.display = 'block';
        } else {
            skillsContainer.style.display = 'none';
        }
    }

    const relatedRepositories = document.getElementById('modalRelatedReposList');
    const relatedRepositoriesContainer = document.getElementById('modalRelatedReposContainer');
    if (relatedRepositories && relatedRepositoriesContainer) {
        relatedRepositories.replaceChildren();
        if (data.relatedRepositories?.length) {
            data.relatedRepositories.forEach(repository => {
                const link = document.createElement('a');
                link.className = 'related-repo-item';
                link.href = repository.githubUrl || '#';
                link.target = '_blank';
                link.rel = 'noopener noreferrer';

                const details = document.createElement('div');
                const name = document.createElement('div');
                name.className = 'related-repo-name';
                const icon = document.createElement('i');
                icon.className = 'bi bi-github me-2 text-dark';
                name.append(icon, document.createTextNode(repository.name));
                details.appendChild(name);

                if (repository.description) {
                    const description = document.createElement('div');
                    description.className = 'related-repo-desc';
                    description.textContent = repository.description;
                    details.appendChild(description);
                }

                const externalIcon = document.createElement('i');
                externalIcon.className = 'bi bi-box-arrow-up-right text-muted ms-2';
                link.append(details, externalIcon);
                relatedRepositories.appendChild(link);
            });
            relatedRepositoriesContainer.style.display = 'block';
        } else {
            relatedRepositoriesContainer.style.display = 'none';
        }
    }

    const codeButton = document.getElementById('modalCodeLink');
    const liveButton = document.getElementById('modalLiveLink');

    if (codeButton) {
        codeButton.href = data.githubUrl || '#';
        codeButton.style.display = data.githubUrl ? 'inline-flex' : 'none';
    }

    if (liveButton) {
        liveButton.href = data.liveUrl || '#';
        liveButton.style.display = data.liveUrl ? 'inline-flex' : 'none';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('projectModalOverlay');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function handleProjectModalBackdrop(event) {
    if (event.target instanceof HTMLElement && event.target.id === 'projectModalOverlay') {
        closeProjectModal();
    }
}

window.filterProjects = filterProjects;
window.openProjectModal = openProjectModal;
window.closeProjectModal = closeProjectModal;
window.handleProjectModalBackdrop = handleProjectModalBackdrop;

window.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        closeProjectModal();
    }
});

window.AOS?.init({
    duration: 800,
    once: true,
    offset: 50,
    easing: 'ease-in-out'
});

const TypedConstructor = window.Typed;
if (TypedConstructor && document.querySelector('#typed')) {
    new TypedConstructor('#typed', {
        strings: ['Web Developer', 'Full-Stack Developer', 'Data Analyst', 'Software Tester'],
        typeSpeed: 60,
        backSpeed: 40,
        backDelay: 1500,
        loop: true
    });
}

const availableRolesTrigger = document.querySelector('.available-roles-trigger');
const availableRolesDialog = document.querySelector('#availableRolesDialog');

if (availableRolesTrigger && availableRolesDialog) {
    availableRolesTrigger.addEventListener('click', () => {
        availableRolesDialog.showModal();
        availableRolesTrigger.setAttribute('aria-expanded', 'true');
    });

    availableRolesDialog.querySelector('.btn-close')?.addEventListener('click', () => {
        availableRolesDialog.close();
    });

    availableRolesDialog.addEventListener('click', event => {
        if (event.target === availableRolesDialog) {
            availableRolesDialog.close();
        }
    });

    document.addEventListener('pointerdown', event => {
        if (!availableRolesDialog.open) {
            return;
        }

        const bounds = availableRolesDialog.getBoundingClientRect();
        const outsideDialog = event.clientX < bounds.left
            || event.clientX > bounds.right
            || event.clientY < bounds.top
            || event.clientY > bounds.bottom;

        if (outsideDialog) {
            availableRolesDialog.close();
        }
    }, true);

    availableRolesDialog.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            availableRolesDialog.close();
        }
    });

    availableRolesDialog.addEventListener('cancel', event => {
        event.preventDefault();
        availableRolesDialog.close();
    });

    availableRolesDialog.addEventListener('close', () => {
        availableRolesTrigger.setAttribute('aria-expanded', 'false');
    });
}

const bootstrapApi = window.bootstrap;
if (bootstrapApi) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(trigger => {
        new bootstrapApi.Tooltip(trigger);
    });
}

function getFormValue(form, name) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        return field.value.trim();
    }
    return '';
}

const contactForm = document.querySelector('#contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async event => {
        event.preventDefault();

        const submitButton = document.querySelector('#submitButton');
        const formStatus = document.getElementById('form-status');
        if (!submitButton || !formStatus) {
            console.error('Contact form status or submit button is missing.');
            return;
        }

        const name = getFormValue(contactForm, 'name');
        const email = getFormValue(contactForm, 'email');
        const subject = getFormValue(contactForm, 'subject');
        const message = getFormValue(contactForm, 'message');

        if (!name || !email || !message) {
            showFormMessage(formStatus, 'warning', 'bi-exclamation-circle-fill',
                'Please fill in all required fields (Name, Email, Message).');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showFormMessage(formStatus, 'warning', 'bi-exclamation-circle-fill',
                'Please enter a valid email address.');
            return;
        }

        submitButton.disabled = true;
        submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';
        formStatus.replaceChildren();

        try {
            const response = await fetch('/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, subject, message })
            });

            const contentType = response.headers.get('content-type') || '';
            let result;
            if (contentType.includes('application/json')) {
                const payload = await response.json();
                if (!isContactResult(payload)) {
                    throw new Error('The server returned an invalid response.');
                }
                result = payload;
            } else {
                result = {
                    success: response.ok,
                    message: await response.text()
                };
            }

            if (response.ok && result.success) {
                showFormMessage(formStatus, 'success', 'bi-check-circle-fill',
                    result.message || 'Message sent successfully!');
                contactForm.reset();
            } else {
                showFormMessage(formStatus, 'danger', 'bi-exclamation-triangle-fill',
                    result.message || 'Failed to send message.');
            }
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Network error occurred. Please try again.';
            showFormMessage(formStatus, 'danger', 'bi-exclamation-triangle-fill', message);
        } finally {
            submitButton.disabled = false;
            submitButton.innerHTML = '<i class="bi bi-send-fill me-2"></i>Send Message';
        }
    });
}
