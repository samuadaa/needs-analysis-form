function changeLanguage(lang) {
    // Change la langue de la page HTML (utile pour l'accessibilité)
    document.documentElement.lang = lang;

    // Traduire tous les éléments de texte (h1, p, label, legend, button, option)
    const elements = document.querySelectorAll('[data-en]');
    
    elements.forEach(element => {
        if (lang === 'fr') {
            // Si c'est un input ou textarea, on change le placeholder
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = element.getAttribute('data-fr');
            } else {
                // Sinon on change le texte intérieur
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

// Au chargement de la page, on s'assure que l'anglais est par défaut
document.addEventListener('DOMContentLoaded', () => {
    changeLanguage('en');
});