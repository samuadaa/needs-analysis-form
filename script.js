// Fonction pour traduire la page
function changeLanguage(lang) {
    document.documentElement.lang = lang;
    const elements = document.querySelectorAll('[data-en]');
    
    elements.forEach(element => {
        if (lang === 'fr') {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = element.getAttribute('data-fr');
            } else {
                element.textContent = element.getAttribute('data-fr');
            }
        } else {
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = element.getAttribute('data-en');
            } else {
                element.textContent = element.getAttribute('data-en');
            }
        }
    });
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

// Au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    // 1. Langue par défaut (Anglais)
    changeLanguage('en');
    
    // 2. Écouteur d'événement sur le select du profil
    const statusSelect = document.getElementById('status-select');
    if (statusSelect) {
        statusSelect.addEventListener('change', toggleOtherStatus);
    }
});
