'use strict'

// ─── APP INIT ────────────────────────────────────────────────────────────────
function onInit() {
    initGallery()
    initEditor()
    showSection('gallery')
}

// ─── SECTION NAVIGATION ──────────────────────────────────────────────────────
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(function(s) {
        s.classList.add('hidden')
    })

    // Show target section
    var target = document.getElementById(sectionName + '-section')
    if (target) target.classList.remove('hidden')

    // Update nav active state (desktop links in header)
    document.querySelectorAll('.nav-link').forEach(function(link) {
        link.classList.toggle('active', link.dataset.section === sectionName)
    })

    // Close mobile nav if open
    var dropdown = document.getElementById('nav-dropdown')
    if (dropdown) dropdown.classList.remove('open')

    // Section-specific actions
    if (sectionName === 'memes') renderSavedMemes()
    if (sectionName === 'editor') {
        // Recalculate canvas size after section becomes visible
        setTimeout(renderMeme, 50)
    }
}

// ─── MOBILE NAV ──────────────────────────────────────────────────────────────
function toggleNav() {
    // Build dropdown lazily if not yet in DOM
    var existing = document.getElementById('nav-dropdown')
    if (!existing) {
        var dd = document.createElement('div')
        dd.id  = 'nav-dropdown'
        dd.className = 'nav-dropdown'
        dd.innerHTML =
            '<a class="nav-link" data-section="gallery" onclick="showSection(\'gallery\')">Gallery</a>' +
            '<a class="nav-link" data-section="memes"   onclick="showSection(\'memes\')">Memes</a>' +
            '<a class="nav-link" data-section="about"   onclick="showSection(\'about\')">About</a>'
        document.querySelector('.navbar').appendChild(dd)
        existing = dd
    }
    existing.classList.toggle('open')
}

// ─── CLOSE MOBILE NAV ON OUTSIDE CLICK ───────────────────────────────────────
document.addEventListener('click', function(ev) {
    if (ev.target.closest('.hamburger')) return
    var dd = document.getElementById('nav-dropdown')
    if (dd && !ev.target.closest('.navbar')) dd.classList.remove('open')
})

// ─── KICK OFF ────────────────────────────────────────────────────────────────
window.onload = onInit
