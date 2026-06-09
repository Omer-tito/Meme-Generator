'use strict'

var gShowAllKeywords = false
var gViewingMemeId   = null

// ─── INIT ─────────────────────────────────────────────────────────────────────
function initGallery() {
    renderGallery()
    renderKeywords()
}

// ─── GALLERY GRID ─────────────────────────────────────────────────────────────
function renderGallery() {
    var imgs = getFilteredImgs()
    var gridEl = document.getElementById('gallery-grid')

    if (!imgs.length) {
        gridEl.innerHTML = '<p class="empty-msg" style="grid-column:1/-1">No images match your search.</p>'
        return
    }

    gridEl.innerHTML = imgs.map(function(img) {
        return '<div class="gallery-img" onclick="onImgSelect(' + img.id + ')">' +
                   '<img src="' + img.url + '" alt="meme" loading="lazy">' +
               '</div>'
    }).join('')
}

function onImgSelect(imgId) {
    setImg(imgId)
    showSection('editor')
    renderMeme()
}

// ─── KEYWORDS ────────────────────────────────────────────────────────────────
function renderKeywords() {
    var keywords = getKeywords()
    var listEl   = document.getElementById('keywords-list')
    var activeKw = getCurrentFilterKeyword()

    var entries  = Object.entries(keywords)
    var maxCount = Math.max.apply(null, entries.map(function(e) { return e[1] }))

    var visible  = gShowAllKeywords ? entries : entries.slice(0, 6)

    var minPx = 12
    var maxPx = 22

    listEl.innerHTML = visible.map(function(entry) {
        var keyword = entry[0]
        var count   = entry[1]
        var fontSize = minPx + ((count / maxCount) * (maxPx - minPx))
        var activeClass = keyword === activeKw ? ' active' : ''
        return '<button class="keyword-tag' + activeClass + '" ' +
                        'style="font-size:' + fontSize.toFixed(1) + 'px" ' +
                        'onclick="onFilterKeyword(\'' + keyword + '\')">' +
                   keyword +
               '</button>'
    }).join('')
}

function onFilterKeyword(keyword) {
    setFilterKeyword(keyword)
    renderGallery()
    renderKeywords()
}

function onToggleMoreKeywords(btn) {
    gShowAllKeywords = !gShowAllKeywords
    btn.textContent  = gShowAllKeywords ? 'Less' : 'More'
    renderKeywords()
}

// ─── SEARCH ──────────────────────────────────────────────────────────────────
function onSearch(txt) {
    setSearchTxt(txt)
    renderGallery()
}

// ─── RANDOM MEME ─────────────────────────────────────────────────────────────
function onRandomMeme() {
    getRandomMeme()
    showSection('editor')
    renderMeme()
}

// ─── SAVED MEMES TAB ──────────────────────────────────────────────────────────
function renderSavedMemes() {
    var savedMemes = getSavedMemes()
    var gridEl     = document.getElementById('saved-grid')
    var emptyEl    = document.getElementById('memes-empty')

    if (!savedMemes.length) {
        emptyEl.style.display = 'block'
        gridEl.innerHTML = ''
        return
    }

    emptyEl.style.display = 'none'
    gridEl.innerHTML = savedMemes.map(function(meme) {
        return '<div class="gallery-img meme-card" onclick="onViewSavedMeme(' + meme.id + ')">' +
                   '<img src="' + meme.dataUrl + '" alt="saved meme">' +
                   '<div class="meme-card-actions">' +
                       '<button class="meme-action-btn" onclick="event.stopPropagation(); onEditSavedMeme(' + meme.id + ')" title="Edit">&#9998;</button>' +
                       '<button class="meme-action-btn meme-delete-btn" onclick="event.stopPropagation(); onDeleteSavedMeme(' + meme.id + ')" title="Delete">&#128465;</button>' +
                   '</div>' +
               '</div>'
    }).join('')
}

function onEditSavedMeme(id) {
    if (loadSavedMeme(id)) {
        showSection('editor')
        renderMeme()
        updateControlsForSelectedLine()
    }
}

function onDeleteSavedMeme(id) {
    if (!confirm('Delete this meme?')) return
    deleteSavedMeme(id)
    renderSavedMemes()
}

// ─── MEME VIEWER ─────────────────────────────────────────────────────────────
function onViewSavedMeme(id) {
    var entry = getSavedMemes().find(function(m) { return m.id === id })
    if (!entry) return

    gViewingMemeId = id
    document.getElementById('viewer-img').src = entry.dataUrl
    document.getElementById('viewer-overlay').classList.remove('hidden')
    document.body.style.overflow = 'hidden'
}

function closeMemeViewer() {
    document.getElementById('viewer-overlay').classList.add('hidden')
    document.body.style.overflow = ''
    gViewingMemeId = null
}

function onViewerDownload() {
    var entry = getSavedMemes().find(function(m) { return m.id === gViewingMemeId })
    if (!entry) return
    downloadDataUrl(entry.dataUrl)
}

function onViewerShare() {
    var entry = getSavedMemes().find(function(m) { return m.id === gViewingMemeId })
    if (!entry) return

    if (navigator.share) {
        fetch(entry.dataUrl)
            .then(function(r) { return r.blob() })
            .then(function(blob) {
                var file = new File([blob], 'meme.png', { type: 'image/png' })
                return navigator.share({ title: 'Check out my meme!', files: [file] })
            })
            .catch(function() {})
    } else {
        window.open(
            'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(window.location.href),
            '_blank',
            'width=600,height=400,noopener'
        )
    }
}

function onViewerEdit() {
    var id = gViewingMemeId
    closeMemeViewer()
    onEditSavedMeme(id)
}
