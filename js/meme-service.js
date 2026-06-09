'use strict'

// ─── STICKERS ───────────────────────────────────────────────────────────────
var STICKERS = [
    '😀','😂','🤣','😍','🤔','😎','😭','🥺','😤','🤯',
    '👊','💯','🔥','💀','🤦','🙄','😬','👀','💪','🎉',
    '🍕','🤡','👻','🤞','✌️','🐸','🐧','🤮','😏','🥴'
]

// ─── IMAGES DATA ─────────────────────────────────────────────────────────────
var gImgs = [
    {id:1,  url:'meme-imgs/meme-imgs (various aspect ratios)/meme1.jpg',                keywords:['funny','men']},
    {id:2,  url:'meme-imgs/meme-imgs (various aspect ratios)/One-Does-Not-Simply.jpg',  keywords:['funny','men','comic']},
    {id:3,  url:'meme-imgs/meme-imgs (various aspect ratios)/Oprah-You-Get-A.jpg',      keywords:['funny','women','celebrity']},
    {id:4,  url:'meme-imgs/meme-imgs (various aspect ratios)/Ancient-Aliens.jpg',       keywords:['funny','comic','alien']},
    {id:5,  url:'meme-imgs/meme-imgs (various aspect ratios)/drevil.jpg',               keywords:['funny','men','comic']},
    {id:6,  url:'meme-imgs/meme-imgs (various aspect ratios)/leo.jpg',                  keywords:['funny','men','smile']},
    {id:7,  url:'meme-imgs/meme-imgs (various aspect ratios)/patrick.jpg',              keywords:['funny','animal','cartoon']},
    {id:8,  url:'meme-imgs/meme-imgs (various aspect ratios)/putin.jpg',                keywords:['men','political']},
    {id:9,  url:'meme-imgs/meme-imgs (various aspect ratios)/X-Everywhere.jpg',         keywords:['funny','comic','men']},
    {id:10, url:'meme-imgs/meme-imgs (various aspect ratios)/img2.jpg',                 keywords:['funny']},
    {id:11, url:'meme-imgs/meme-imgs (various aspect ratios)/img4.jpg',                 keywords:['funny','men']},
    {id:12, url:'meme-imgs/meme-imgs (various aspect ratios)/img5.jpg',                 keywords:['funny','smile']},
    {id:13, url:'meme-imgs/meme-imgs (various aspect ratios)/img6.jpg',                 keywords:['funny']},
    {id:14, url:'meme-imgs/meme-imgs (various aspect ratios)/img11.jpg',                keywords:['funny','animal']},
    {id:15, url:'meme-imgs/meme-imgs (various aspect ratios)/img12.jpg',                keywords:['funny','men']},
    {id:16, url:'meme-imgs/meme-imgs (various aspect ratios)/2.jpg',                    keywords:['funny','animal']},
    {id:17, url:'meme-imgs/meme-imgs (various aspect ratios)/5.jpg',                    keywords:['funny','men','smile']},
    {id:18, url:'meme-imgs/meme-imgs (various aspect ratios)/8.jpg',                    keywords:['funny']},
    {id:19, url:'meme-imgs/meme-imgs (various aspect ratios)/9.jpg',                    keywords:['funny','men']},
    {id:20, url:'meme-imgs/meme-imgs (various aspect ratios)/12.jpg',                   keywords:['funny','animal']},
    {id:21, url:'meme-imgs/meme-imgs (various aspect ratios)/19.jpg',                   keywords:['funny','smile']},
    {id:22, url:'meme-imgs/meme-imgs (various aspect ratios)/003.jpg',                  keywords:['funny','men']},
    {id:23, url:'meme-imgs/meme-imgs (various aspect ratios)/004.jpg',                  keywords:['funny','women']},
    {id:24, url:'meme-imgs/meme-imgs (various aspect ratios)/005.jpg',                  keywords:['funny','animal']},
    {id:25, url:'meme-imgs/meme-imgs (various aspect ratios)/006.jpg',                  keywords:['funny','comic']},
    {id:26, url:'meme-imgs/meme-imgs (square)/1.jpg',                                   keywords:['funny','men']},
    {id:27, url:'meme-imgs/meme-imgs (square)/2.jpg',                                   keywords:['funny','animal']},
    {id:28, url:'meme-imgs/meme-imgs (square)/3.jpg',                                   keywords:['funny']},
    {id:29, url:'meme-imgs/meme-imgs (square)/4.jpg',                                   keywords:['funny','men']},
    {id:30, url:'meme-imgs/meme-imgs (square)/5.jpg',                                   keywords:['funny','smile']},
    {id:31, url:'meme-imgs/meme-imgs (square)/6.jpg',                                   keywords:['funny','animal']},
    {id:32, url:'meme-imgs/meme-imgs (square)/7.jpg',                                   keywords:['funny','men']},
    {id:33, url:'meme-imgs/meme-imgs (square)/8.jpg',                                   keywords:['funny']},
    {id:34, url:'meme-imgs/meme-imgs (square)/9.jpg',                                   keywords:['funny','women']},
    {id:35, url:'meme-imgs/meme-imgs (square)/10.jpg',                                  keywords:['funny','comic']},
]

// ─── MEME STATE ──────────────────────────────────────────────────────────────
var gMeme = {
    selectedImgId: 1,
    selectedLineIdx: 0,
    lines: []
}

// ─── FILTER STATE ────────────────────────────────────────────────────────────
var gFilterKeyword = ''
var gSearchTxt = ''

// ─── KEYWORD SEARCH COUNT (demo data so word cloud looks good on first load) ─
var gKeywordSearchCountMap = {
    funny: 14, men: 9, comic: 6, animal: 5, smile: 4, women: 4,
    celebrity: 2, alien: 2, cartoon: 2, political: 1
}

// ─── RANDOM TEXTS FOR SURPRISE BUTTON ────────────────────────────────────────
var RANDOM_TEXTS = [
    ['WHEN YOU REALIZE', "IT'S MONDAY"],
    ['NOBODY:', 'LITERALLY NOBODY:'],
    ['ME AT 3AM:', 'ALSO ME:'],
    ["POV: YOU'RE", 'ALREADY LATE'],
    ['MY FACE WHEN', 'PAYDAY HITS'],
    ['KEEP CALM', 'AND MEME ON'],
    ['ONE DOES NOT SIMPLY', 'STOP MAKING MEMES'],
]

// ─── IMAGE HELPERS ───────────────────────────────────────────────────────────
function getImgs() {
    return gImgs
}

function getFilteredImgs() {
    return gImgs.filter(function(img) {
        var matchesKeyword = !gFilterKeyword || img.keywords.includes(gFilterKeyword)
        var lowerSearch = gSearchTxt.toLowerCase()
        var matchesSearch = !gSearchTxt
            || img.keywords.some(function(k) { return k.includes(lowerSearch) })
            || img.url.split('/').pop().toLowerCase().includes(lowerSearch)
        return matchesKeyword && matchesSearch
    })
}

function getSelectedImg() {
    return gImgs.find(function(img) { return img.id === gMeme.selectedImgId })
}

// ─── MEME HELPERS ────────────────────────────────────────────────────────────
function getMeme() {
    return gMeme
}

function getStickers() {
    return STICKERS
}

function setImg(imgId) {
    gMeme.selectedImgId = imgId
    gMeme.selectedLineIdx = 0
    gMeme.lines = [
        _makeLine('SETUP LINE', 0.12),
        _makeLine('PUNCHLINE', 0.88)
    ]
}

function _makeLine(txt, yRatio) {
    return {
        txt: txt,
        size: 40,
        align: 'center',
        color: '#ffffff',
        strokeColor: '#000000',
        font: 'Impact',
        yRatio: yRatio
    }
}

// ─── LINE EDITING ─────────────────────────────────────────────────────────────
function setLineTxt(txt) {
    if (!gMeme.lines.length) return
    gMeme.lines[gMeme.selectedLineIdx].txt = txt
}

function setLineSize(delta) {
    if (!gMeme.lines.length) return
    var line = gMeme.lines[gMeme.selectedLineIdx]
    line.size = Math.max(10, Math.min(120, line.size + delta))
    return line.size
}

function setLineAlign(align) {
    if (!gMeme.lines.length) return
    gMeme.lines[gMeme.selectedLineIdx].align = align
}

function setLineFont(font) {
    if (!gMeme.lines.length) return
    gMeme.lines[gMeme.selectedLineIdx].font = font
}

function setLineColor(color) {
    if (!gMeme.lines.length) return
    gMeme.lines[gMeme.selectedLineIdx].color = color
}

function setLineStrokeColor(color) {
    if (!gMeme.lines.length) return
    gMeme.lines[gMeme.selectedLineIdx].strokeColor = color
}

function addLine() {
    var newLine = _makeLine('', 0.5)
    gMeme.lines.push(newLine)
    gMeme.selectedLineIdx = gMeme.lines.length - 1
    return gMeme.selectedLineIdx
}

function deleteLine() {
    if (!gMeme.lines.length) return
    gMeme.lines.splice(gMeme.selectedLineIdx, 1)
    if (gMeme.selectedLineIdx >= gMeme.lines.length) {
        gMeme.selectedLineIdx = Math.max(0, gMeme.lines.length - 1)
    }
}

function switchLine() {
    if (gMeme.lines.length < 2) return
    gMeme.selectedLineIdx = (gMeme.selectedLineIdx + 1) % gMeme.lines.length
    return gMeme.selectedLineIdx
}

function moveLine(direction) {
    if (!gMeme.lines.length) return
    var line = gMeme.lines[gMeme.selectedLineIdx]
    line.yRatio = Math.max(0.02, Math.min(0.98, line.yRatio + direction * 0.05))
}

function addSticker(emoji) {
    var line = _makeLine(emoji, 0.5)
    line.size = 60
    gMeme.lines.push(line)
    gMeme.selectedLineIdx = gMeme.lines.length - 1
}

// ─── DRAG SUPPORT ────────────────────────────────────────────────────────────
function dragSelectedLine(y, canvasHeight) {
    if (!gMeme.lines.length) return
    var line = gMeme.lines[gMeme.selectedLineIdx]
    line.yRatio = Math.max(0.02, Math.min(0.98, y / canvasHeight))
}

function hitTestLine(x, y, canvasWidth, canvasHeight) {
    for (var i = gMeme.lines.length - 1; i >= 0; i--) {
        var line = gMeme.lines[i]
        var lineY = line.yRatio * canvasHeight
        var hitZone = line.size + 8
        if (Math.abs(y - lineY) < hitZone) {
            gMeme.selectedLineIdx = i
            return i
        }
    }
    return -1
}

// ─── FILTER / SEARCH ─────────────────────────────────────────────────────────
function setFilterKeyword(keyword) {
    if (keyword === gFilterKeyword) {
        gFilterKeyword = ''
    } else {
        gFilterKeyword = keyword
        updateKeywordCount(keyword)
    }
    return gFilterKeyword
}

function setSearchTxt(txt) {
    gSearchTxt = txt
}

function updateKeywordCount(keyword) {
    gKeywordSearchCountMap[keyword] = (gKeywordSearchCountMap[keyword] || 0) + 1
}

function getKeywords() {
    return gKeywordSearchCountMap
}

function getCurrentFilterKeyword() {
    return gFilterKeyword
}

// ─── RANDOM MEME ─────────────────────────────────────────────────────────────
function getRandomMeme() {
    var img = gImgs[Math.floor(Math.random() * gImgs.length)]
    setImg(img.id)
    var texts = RANDOM_TEXTS[Math.floor(Math.random() * RANDOM_TEXTS.length)]
    gMeme.lines[0].txt = texts[0]
    gMeme.lines[1].txt = texts[1]
    return img.id
}

// ─── SAVED MEMES (localStorage) ──────────────────────────────────────────────
function saveMeme(dataUrl) {
    var savedMemes = getSavedMemes()
    var entry = {
        id: Date.now(),
        dataUrl: dataUrl,
        memeState: JSON.parse(JSON.stringify(gMeme)),
        timestamp: new Date().toISOString()
    }
    savedMemes.push(entry)
    localStorage.setItem('savedMemes', JSON.stringify(savedMemes))
    return entry
}

function getSavedMemes() {
    try {
        return JSON.parse(localStorage.getItem('savedMemes') || '[]')
    } catch(e) {
        return []
    }
}

function deleteSavedMeme(id) {
    var filtered = getSavedMemes().filter(function(m) { return m.id !== id })
    localStorage.setItem('savedMemes', JSON.stringify(filtered))
}

function loadSavedMeme(id) {
    var entry = getSavedMemes().find(function(m) { return m.id === id })
    if (!entry || !entry.memeState) return false
    gMeme.selectedImgId   = entry.memeState.selectedImgId
    gMeme.selectedLineIdx = entry.memeState.selectedLineIdx
    gMeme.lines           = JSON.parse(JSON.stringify(entry.memeState.lines))
    return true
}
