'use strict'

// ─── MODULE STATE ────────────────────────────────────────────────────────────
var gCanvas
var gCtx
var gIsDragging     = false
var gDragMovedPx    = 0       // track how far the pointer moved so we distinguish click vs drag
var gStickerOffset  = 0
var STICKERS_PER_VIEW = 4

// ─── INIT ─────────────────────────────────────────────────────────────────────
function initEditor() {
    gCanvas = document.getElementById('meme-canvas')
    gCtx    = gCanvas.getContext('2d')

    // Mouse events
    gCanvas.addEventListener('mousedown', onMouseDown)
    gCanvas.addEventListener('mousemove', onMouseMove)
    gCanvas.addEventListener('mouseup',   onMouseUp)

    // Touch events (passive:false so we can preventDefault)
    gCanvas.addEventListener('touchstart', onTouchStart, { passive: false })
    gCanvas.addEventListener('touchmove',  onTouchMove,  { passive: false })
    gCanvas.addEventListener('touchend',   onTouchEnd,   { passive: false })

    renderStickers()
}

// ─── RENDER MEME (on-screen, with highlight) ─────────────────────────────────
function renderMeme() {
    var imgData = getSelectedImg()
    if (!imgData) return

    var img = new Image()
    img.src = imgData.url

    img.onload = function() {
        var wrap = document.getElementById('canvas-outer-wrap')
        var cw   = wrap.offsetWidth || 480
        var ch   = Math.round((img.naturalHeight * cw) / img.naturalWidth)

        gCanvas.width  = cw
        gCanvas.height = ch

        gCtx.drawImage(img, 0, 0, cw, ch)

        var meme = getMeme()
        meme.lines.forEach(function(line, idx) {
            _drawLine(gCtx, line, idx === meme.selectedLineIdx, cw, ch)
        })
    }

    img.onerror = function() {
        gCanvas.width  = 480
        gCanvas.height = 360
        gCtx.fillStyle = '#2d2d3a'
        gCtx.fillRect(0, 0, 480, 360)
        gCtx.fillStyle = '#9898b8'
        gCtx.font = '18px Arial'
        gCtx.textAlign = 'center'
        gCtx.fillText('Image could not be loaded', 240, 180)
    }
}

// ─── DRAW A SINGLE LINE ───────────────────────────────────────────────────────
// ctx        — target 2D context (on-screen or offscreen)
// isSelected — draw the highlight rect when true
function _drawLine(ctx, line, isSelected, cw, ch) {
    var x = _getLineX(line, cw)
    var y = Math.round(line.yRatio * ch)

    ctx.font      = 'bold ' + line.size + 'px ' + line.font + ', "Segoe UI Emoji", "Apple Color Emoji", sans-serif'
    ctx.textAlign = line.align

    if (isSelected) {
        var metrics = ctx.measureText(line.txt || ' ')
        var tw      = metrics.width
        var pad     = 8
        var rectX
        if (line.align === 'center')     rectX = x - tw / 2 - pad
        else if (line.align === 'right') rectX = x - tw - pad
        else                             rectX = x - pad

        ctx.save()
        ctx.fillStyle = 'rgba(255,255,255,0.18)'
        ctx.beginPath()
        ctx.roundRect
            ? ctx.roundRect(rectX, y - line.size - 2, tw + pad * 2, line.size + pad + 4, 4)
            : ctx.rect(rectX, y - line.size - 2, tw + pad * 2, line.size + pad + 4)
        ctx.fill()
        ctx.restore()
    }

    if (!line.txt) return

    ctx.lineWidth  = Math.max(1, line.size / 10)
    ctx.lineJoin   = 'round'
    ctx.miterLimit = 2

    ctx.strokeStyle = line.strokeColor || '#000000'
    ctx.strokeText(line.txt, x, y)

    ctx.fillStyle = line.color || '#ffffff'
    ctx.fillText(line.txt, x, y)
}

// ─── CLEAN RENDER (offscreen, no highlight) ────────────────────────────────
// Used by download / save / share so the exported image is free of the
// selection indicator.
function _getCleanDataUrl(callback) {
    var imgData = getSelectedImg()
    if (!imgData) {
        callback(gCanvas.toDataURL('image/png'))
        return
    }

    var off = document.createElement('canvas')
    off.width  = gCanvas.width
    off.height = gCanvas.height
    var ctx    = off.getContext('2d')

    var img = new Image()
    img.onload = function() {
        ctx.drawImage(img, 0, 0, off.width, off.height)
        getMeme().lines.forEach(function(line) {
            _drawLine(ctx, line, false, off.width, off.height)
        })
        callback(off.toDataURL('image/png'))
    }
    img.src = imgData.url
}

function _getLineX(line, cw) {
    if (line.align === 'left')  return 10
    if (line.align === 'right') return cw - 10
    return cw / 2
}

// ─── CONTROLS UPDATE ──────────────────────────────────────────────────────────
function updateControlsForSelectedLine() {
    var meme      = getMeme()
    var lineInput = document.getElementById('line-input')

    if (!meme.lines.length) {
        lineInput.value    = ''
        lineInput.disabled = true
        return
    }

    lineInput.disabled = false
    var line = meme.lines[meme.selectedLineIdx]
    lineInput.value = line.txt

    document.getElementById('font-select').value    = line.font
    document.getElementById('color-picker').value   = line.color
    document.getElementById('stroke-picker').value  = line.strokeColor

    // Highlight active alignment button
    ;['left','center','right'].forEach(function(a) {
        var btn = document.getElementById('align-' + a)
        if (btn) btn.classList.toggle('active', line.align === a)
    })
}

// ─── LINE TEXT ───────────────────────────────────────────────────────────────
function onLineTxtChange(txt) {
    setLineTxt(txt)
    renderMeme()
}

// ─── FONT SIZE ───────────────────────────────────────────────────────────────
function onFontSizeChange(delta) {
    setLineSize(delta)
    renderMeme()
}

// ─── ALIGNMENT ───────────────────────────────────────────────────────────────
function onAlignChange(align) {
    setLineAlign(align)
    updateControlsForSelectedLine()
    renderMeme()
}

// ─── FONT FAMILY ─────────────────────────────────────────────────────────────
function onFontChange(font) {
    setLineFont(font)
    renderMeme()
}

// ─── COLORS ──────────────────────────────────────────────────────────────────
function onColorChange(color) {
    setLineColor(color)
    renderMeme()
}

function onStrokeColorChange(color) {
    setLineStrokeColor(color)
    renderMeme()
}

// ─── LINE OPERATIONS ─────────────────────────────────────────────────────────
function onAddLine() {
    addLine()
    updateControlsForSelectedLine()
    renderMeme()
}

function onDeleteLine() {
    deleteLine()
    updateControlsForSelectedLine()
    renderMeme()
}

function onSwitchLine() {
    switchLine()
    updateControlsForSelectedLine()
    renderMeme()
}

function onMoveLine(direction) {
    moveLine(direction)
    renderMeme()
}

// ─── CANVAS MOUSE EVENTS ─────────────────────────────────────────────────────
function onMouseDown(ev) {
    ev.preventDefault()
    gIsDragging  = false
    gDragMovedPx = 0

    var pos = _getCanvasPos(ev.clientX, ev.clientY)
    var hit = hitTestLine(pos.x, pos.y, gCanvas.width, gCanvas.height)
    if (hit !== -1) {
        gIsDragging = true
        updateControlsForSelectedLine()
        renderMeme()
        gCanvas.style.cursor = 'grabbing'
    }
}

function onMouseMove(ev) {
    if (!gIsDragging) return
    ev.preventDefault()
    gDragMovedPx++
    var pos = _getCanvasPos(ev.clientX, ev.clientY)
    dragSelectedLine(pos.y, gCanvas.height)
    renderMeme()
}

function onMouseUp(ev) {
    if (!gIsDragging) return
    // If pointer barely moved, treat as a click to select a line
    if (gDragMovedPx <= 3) {
        var pos = _getCanvasPos(ev.clientX, ev.clientY)
        hitTestLine(pos.x, pos.y, gCanvas.width, gCanvas.height)
        updateControlsForSelectedLine()
        renderMeme()
    }
    gIsDragging = false
    gCanvas.style.cursor = 'crosshair'
}

// ─── CANVAS TOUCH EVENTS ─────────────────────────────────────────────────────
function onTouchStart(ev) {
    ev.preventDefault()
    gIsDragging  = false
    gDragMovedPx = 0

    var touch = ev.touches[0]
    var pos   = _getCanvasPos(touch.clientX, touch.clientY)
    var hit   = hitTestLine(pos.x, pos.y, gCanvas.width, gCanvas.height)
    if (hit !== -1) {
        gIsDragging = true
        updateControlsForSelectedLine()
        renderMeme()
    }
}

function onTouchMove(ev) {
    ev.preventDefault()
    if (!gIsDragging) return
    gDragMovedPx++
    var touch = ev.touches[0]
    var pos   = _getCanvasPos(touch.clientX, touch.clientY)
    dragSelectedLine(pos.y, gCanvas.height)
    renderMeme()
}

function onTouchEnd(ev) {
    ev.preventDefault()
    if (!gIsDragging) return
    if (gDragMovedPx <= 3) {
        // treat as tap-to-select
        var touch = ev.changedTouches[0]
        var pos   = _getCanvasPos(touch.clientX, touch.clientY)
        hitTestLine(pos.x, pos.y, gCanvas.width, gCanvas.height)
        updateControlsForSelectedLine()
        renderMeme()
    }
    gIsDragging = false
}

// ─── CANVAS POSITION HELPER ───────────────────────────────────────────────────
function _getCanvasPos(clientX, clientY) {
    var rect   = gCanvas.getBoundingClientRect()
    var scaleX = gCanvas.width  / rect.width
    var scaleY = gCanvas.height / rect.height
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top)  * scaleY
    }
}

// ─── STICKERS ────────────────────────────────────────────────────────────────
function renderStickers() {
    var stickers = getStickers()
    var listEl   = document.getElementById('stickers-list')
    var end      = Math.min(gStickerOffset + STICKERS_PER_VIEW, stickers.length)
    var visible  = stickers.slice(gStickerOffset, end)

    listEl.innerHTML = visible.map(function(emoji, i) {
        var idx = gStickerOffset + i
        return '<button class="sticker-btn" onclick="onAddSticker(' + idx + ')" title="Add sticker">' +
                   emoji +
               '</button>'
    }).join('')
}

function scrollStickers(dir) {
    var max    = getStickers().length - STICKERS_PER_VIEW
    gStickerOffset = Math.max(0, Math.min(max, gStickerOffset + dir))
    renderStickers()
}

function onAddSticker(idx) {
    addSticker(getStickers()[idx])
    updateControlsForSelectedLine()
    renderMeme()
}

// ─── DOWNLOAD ────────────────────────────────────────────────────────────────
function onDownload() {
    _getCleanDataUrl(function(dataUrl) {
        var link = document.createElement('a')
        link.download = 'meme.png'
        link.href     = dataUrl
        link.click()
    })
}

// ─── SAVE TO MEMES (localStorage) ────────────────────────────────────────────
function onSaveToMemes() {
    _getCleanDataUrl(function(dataUrl) {
        saveMeme(dataUrl)
        var btn  = document.querySelector('.save-btn')
        var orig = btn.innerHTML
        btn.textContent = 'Saved!'
        setTimeout(function() { btn.innerHTML = orig }, 1400)
    })
}

// ─── SHARE (Web Share API → Facebook fallback) ───────────────────────────────
function onShareMeme() {
    _getCleanDataUrl(function(dataUrl) {
        if (navigator.share) {
            fetch(dataUrl)
                .then(function(r) { return r.blob() })
                .then(function(blob) {
                    var file = new File([blob], 'meme.png', { type: 'image/png' })
                    return navigator.share({ title: 'Check out my meme!', files: [file] })
                })
                .catch(function() {})
        } else {
            var url = encodeURIComponent(window.location.href)
            window.open(
                'https://www.facebook.com/sharer/sharer.php?u=' + url,
                '_blank',
                'width=600,height=400,noopener'
            )
        }
    })
}

// ─── DOWNLOAD BY DATA URL (used by the viewer) ───────────────────────────────
function downloadDataUrl(dataUrl) {
    var link = document.createElement('a')
    link.download = 'meme.png'
    link.href     = dataUrl
    link.click()
}
