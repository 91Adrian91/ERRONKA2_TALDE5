const menuToggle = document.getElementById('navbarToggle');
const navigation = document.getElementById('navbarResponsive');

if (menuToggle && navigation) {
    menuToggle.addEventListener('click', () => {
        const expanded = navigation.classList.toggle('show');
        menuToggle.setAttribute('aria-expanded', String(expanded));
    });
}
