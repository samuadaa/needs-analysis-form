// Textes des messages dynamiques
const MESSAGES = {
    en: {
        error: 'Could not send your answers. Check your connection and try again.',
        contactOk: 'Thank you!',
        contactError: 'Could not send. Please try again.'
    },
    fr: {
        error: 'Envoi impossible. Vérifiez votre connexion et réessayez.',
        contactOk: 'Merci !',
        contactError: 'Envoi impossible. Veuillez réessayer.'
    }
};

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const SUBMITTED_KEY = 'needs_form_submitted';

// Retourne la langue active
function currentLang() {
    return document.documentElement.lang === 'fr' ? 'fr' : 'en';
}

// Fonction pour traduire la page
function changeLanguage(lang) {
    document.documentElement.lang = lang;
    const elements = document.querySelectorAll('[data-en]');

    elements.forEach(element => {
        const text = element.getAttribute('data-' + lang);
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = text;
        } else {
            element.textContent = text;
        }
    });

    // Indique le bouton actif
    document.querySelectorAll('.lang-switch button').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.lang === lang);
    });

    // Mémorise le choix
    try { localStorage.setItem('lang', lang); } catch (e) {}
}

// Fonction pour afficher/masquer le champ "Autre"
function toggleOtherStatus() {
    const statusSelect = document.getElementById('status-select');
    const otherContainer = document.getElementById('other-status-container');
    const otherInput = document.getElementById('other-status-input');

    // Si l'utilisateur choisit l'option "Other"
    if (statusSelect.value === 'Other') {
        otherContainer.style.display = 'block';
        otherInput.required = true; // Rend le champ obligatoire
    } else {
        otherContainer.style.display = 'none';
        otherInput.required = false;
        otherInput.value = ''; // Vide le champ si on change d'avis
    }
}

// Fonction pour afficher/masquer le champ "Autre" de l'établissement
function toggleOtherInstitution() {
    const select = document.getElementById('institution');
    const container = document.getElementById('other-institution-container');
    const input = document.getElementById('other-institution-input');

    if (select.disabled || select.value !== 'Other') {
        container.style.display = 'none';
        input.required = false;
        input.disabled = true;
        input.value = '';
    } else {
        container.style.display = 'block';
        input.required = true;
        input.disabled = false;
    }
}

// Fonction pour afficher les questions adaptées au statut (professionnel / étudiant)
function toggleStatusBlocks() {
    const status = document.getElementById('status-select').value;

    document.querySelectorAll('[data-show-for]').forEach(block => {
        const target = block.getAttribute('data-show-for');
        // "Other" (freelance, enseignant...) voit les questions professionnelles
        const visible =
            (target === 'pro' && (status === 'IT Professional' || status === 'Other')) ||
            (target === 'student' && status === 'Computer Science Student');

        block.style.display = visible ? 'block' : 'none';
        // Un champ désactivé n'est ni obligatoire ni envoyé
        block.querySelectorAll('input, select, textarea').forEach(field => {
            field.disabled = !visible;
        });
    });
    toggleOtherInstitution();
}

// Vérifie que chaque groupe de cases à cocher obligatoire a au moins un choix
function validateCheckboxGroups() {
    let firstInvalid = null;

    document.querySelectorAll('.checkbox-group[data-required]').forEach(group => {
        const checked = group.querySelectorAll('input[type="checkbox"]:checked').length > 0;
        group.classList.toggle('invalid', !checked);
        if (!checked && !firstInvalid) firstInvalid = group;
    });

    if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
    }
    return true;
}

// Rassemble les réponses (les cases cochées d'un même groupe sont jointes par des virgules)
function collectData(form) {
    const data = {};
    new FormData(form).forEach((value, key) => {
        data[key] = key in data ? data[key] + ', ' + value : value;
    });
    data.ui_language = currentLang();
    data.submitted_at = new Date().toISOString();
    return data;
}

// Envoi vers Web3Forms
async function sendToWeb3Forms(payload) {
    const response = await fetch(WEB3FORMS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message || 'Web3Forms error');
}

// Au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // 1. Langue : choix mémorisé, sinon langue du navigateur, sinon anglais
    let lang = null;
    try { lang = localStorage.getItem('lang'); } catch (e) {}
    if (lang !== 'fr' && lang !== 'en') {
        lang = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    }
    changeLanguage(lang);

    // 2. Écouteur d'événement sur le select du profil
    const statusSelect = document.getElementById('status-select');
    if (statusSelect) {
        statusSelect.addEventListener('change', () => {
            toggleOtherStatus();
            toggleStatusBlocks();
        });
    }
    document.getElementById('institution').addEventListener('change', toggleOtherInstitution);
    toggleStatusBlocks();

    // 3. Envoi du formulaire
    const form = document.getElementById('survey-form');

    // Doublons : si ce navigateur a déjà envoyé une réponse, on affiche un message
    // (limite : ne détecte pas un autre navigateur ou la navigation privée)
    let alreadySent = false;
    try { alreadySent = localStorage.getItem(SUBMITTED_KEY) === '1'; } catch (e) {}
    if (alreadySent) {
        form.style.display = 'none';
        document.getElementById('already-submitted').style.display = 'block';
    }
    document.getElementById('another-person-btn').addEventListener('click', () => {
        try { localStorage.removeItem(SUBMITTED_KEY); } catch (e) {}
        document.getElementById('already-submitted').style.display = 'none';
        form.style.display = 'block';
    });
    const submitBtn = document.getElementById('submit-btn');
    const message = document.getElementById('form-message');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        message.textContent = '';

        if (!validateCheckboxGroups()) return;
        // Robot détecté : on ne fait rien
        if (form.elements['botcheck'] && form.elements['botcheck'].checked) return;

        submitBtn.disabled = true;
        try {
            await sendToWeb3Forms(collectData(form));
            try { localStorage.setItem(SUBMITTED_KEY, '1'); } catch (e) {}
            form.style.display = 'none';
            document.getElementById('thank-you').style.display = 'block';
            window.scrollTo(0, 0);
        } catch (error) {
            submitBtn.disabled = false;
            message.textContent = MESSAGES[currentLang()].error;
        }
    });

    // 4. Contact pour entretien (envoyé séparément des réponses)
    const contactBtn = document.getElementById('contact-btn');
    contactBtn.addEventListener('click', async () => {
        const input = document.getElementById('interview-contact');
        const contactMessage = document.getElementById('contact-message');
        const value = input.value.trim();
        if (!value) return;

        contactBtn.disabled = true;
        try {
            await sendToWeb3Forms({
                access_key: form.elements['access_key'].value,
                subject: 'Contact entretien - Mémoire Anglais IT',
                from_name: 'Needs Analysis Form',
                contact: value
            });
            contactMessage.textContent = MESSAGES[currentLang()].contactOk;
        } catch (error) {
            contactBtn.disabled = false;
            contactMessage.textContent = MESSAGES[currentLang()].contactError;
        }
    });
});
