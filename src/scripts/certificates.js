const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (!navbar) {
        return;
    }

    const scrolled = window.pageYOffset > 50;
    navbar.style.padding = scrolled ? '10px 0' : '';
    navbar.style.boxShadow = scrolled ? '0 5px 15px rgba(0,0,0,0.1)' : '';
});

const navbarCollapse = document.getElementById('navbarNav');
if (navbarCollapse) {
    document.querySelectorAll('.nav-link').forEach(link => {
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

const certificateModal = document.getElementById('certificateModal');
const modalImage = document.querySelector('#modalCertImg');
const modalTitle = document.getElementById('certificateModalLabel');

if (certificateModal) {
    certificateModal.addEventListener('show.bs.modal', event => {
        const trigger = 'relatedTarget' in event ? event.relatedTarget : null;
        if (!(trigger instanceof HTMLElement) || !modalImage || !modalTitle) {
            console.error('Certificate modal trigger or content is missing.');
            return;
        }

        const imageSource = trigger.dataset.img;
        if (!imageSource) {
            console.error('Certificate preview image is missing from its trigger.');
            return;
        }

        modalImage.src = imageSource;
        modalTitle.textContent = trigger.dataset.title || 'Certificate Preview';
    });
}
