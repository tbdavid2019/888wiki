import { isImeComposing } from './ime-guard.mjs'

export const getReadingProgress = ({ scrollTop = 0, scrollHeight = 0, clientHeight = 0 } = {}) => {
    const maxScroll = Math.max(0, Number(scrollHeight) - Number(clientHeight))
    const currentScroll = Math.max(0, Math.min(Number(scrollTop) || 0, maxScroll))
    const percent = maxScroll ? Math.round((currentScroll / maxScroll) * 100) : 0

    return { percent, maxScroll, isScrollable: maxScroll > 0 }
}

const ICONS = {
    toc: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 5H3"></path><path d="M16 12H3"></path><path d="M16 19H3"></path><path d="M21 5h.01"></path><path d="M21 12h.01"></path><path d="M21 19h.01"></path></svg>`,
    pin: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.89A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.8l-1.78.89A2 2 0 0 0 5 15.24Z"></path></svg>`,
    close: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    copy: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>`,
    check: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
}

const getProgressLabels = doc => {
    const isZh = doc.documentElement.lang.toLowerCase().startsWith('zh')
    return isZh
        ? {
            label: '閱讀進度與章節位置',
            value: (percent, heading, index, total) => `已閱讀 ${percent}%，第 ${index + 1} / ${total} 節：${heading}`,
            tocTitle: '章節目錄',
            tocShortTitle: '目錄',
            sections: '章節',
            pin: '釘選目錄',
            unpin: '取消釘選',
            close: '關閉目錄',
            copyLink: '複製含目錄網址',
            copySuccess: '已複製網址！',
            untitled: '未命名章節',
        }
        : {
            label: 'Reading progress and section',
            value: (percent, heading, index, total) => `${percent}% read, section ${index + 1} of ${total}: ${heading}`,
            tocTitle: 'Table of Contents',
            tocShortTitle: 'Contents',
            sections: 'sections',
            pin: 'Pin table of contents',
            unpin: 'Unpin table of contents',
            close: 'Close table of contents',
            copyLink: 'Copy link with TOC',
            copySuccess: 'Copied URL!',
            untitled: 'Untitled section',
        }
}

export const initReadingProgress = (root = document) => {
    const preview = root.querySelector('#preview-md, #preview-plain')
    if (!preview) return false

    const host = preview.closest('.preview-pane') || preview.parentElement
    if (!host || host.querySelector('.reading-progress')) return true

    const doc = preview.ownerDocument
    const labels = getProgressLabels(doc)
    const isShareView = doc.body?.classList?.contains('share-view') || false
    host.classList.add('reading-progress-host')

    const widget = doc.createElement('aside')
    widget.className = 'reading-progress is-hidden'
    widget.setAttribute('aria-label', labels.label)

    let toggleBtn = null
    let drawer = null
    let tocList = null
    let badge = null
    let copyBtn = null
    let pinBtn = null
    let closeBtn = null
    let openTimer = null
    let closeTimer = null

    if (isShareView) {
        widget.classList.add('has-drawer')

        toggleBtn = doc.createElement('button')
        toggleBtn.type = 'button'
        toggleBtn.className = 'reading-progress-toggle-btn'
        toggleBtn.setAttribute('aria-label', labels.tocTitle)
        toggleBtn.title = labels.tocTitle
        toggleBtn.innerHTML = ICONS.toc
        widget.append(toggleBtn)

        drawer = doc.createElement('nav')
        drawer.className = 'reading-toc-drawer'
        drawer.setAttribute('aria-label', labels.tocTitle)

        const drawerHeader = doc.createElement('div')
        drawerHeader.className = 'reading-toc-header'
        drawerHeader.innerHTML = `
            <div class="reading-toc-header-title">
                <span class="reading-toc-header-icon">${ICONS.toc}</span>
                <span class="reading-toc-heading-text">${labels.tocShortTitle}</span>
                <span class="reading-toc-badge">0</span>
            </div>
            <div class="reading-toc-header-actions">
                <button type="button" class="reading-toc-action-btn reading-toc-copy-btn" title="${labels.copyLink}" aria-label="${labels.copyLink}">
                    ${ICONS.copy}
                </button>
                <button type="button" class="reading-toc-action-btn reading-toc-pin-btn" title="${labels.pin}" aria-label="${labels.pin}" aria-pressed="false">
                    ${ICONS.pin}
                </button>
                <button type="button" class="reading-toc-action-btn reading-toc-close-btn" title="${labels.close}" aria-label="${labels.close}">
                    ${ICONS.close}
                </button>
            </div>
        `
        drawer.append(drawerHeader)

        const drawerBody = doc.createElement('div')
        drawerBody.className = 'reading-toc-body'
        tocList = doc.createElement('div')
        tocList.className = 'reading-toc-list'
        tocList.setAttribute('role', 'list')
        drawerBody.append(tocList)
        drawer.append(drawerBody)

        badge = drawerHeader.querySelector('.reading-toc-badge')
        copyBtn = drawerHeader.querySelector('.reading-toc-copy-btn')
        pinBtn = drawerHeader.querySelector('.reading-toc-pin-btn')
        closeBtn = drawerHeader.querySelector('.reading-toc-close-btn')
    }

    const track = doc.createElement('div')
    track.className = 'reading-progress-track'
    track.tabIndex = 0
    track.setAttribute('role', 'group')
    track.setAttribute('aria-label', labels.label)
    const indicator = doc.createElement('span')
    indicator.className = 'reading-progress-indicator'
    indicator.setAttribute('aria-hidden', 'true')
    track.append(indicator)
    const markers = doc.createElement('div')
    markers.className = 'reading-progress-markers'
    markers.setAttribute('aria-hidden', 'false')
    track.append(markers)
    const value = doc.createElement('output')
    value.className = 'reading-progress-value is-sr-only'

    const floatingTooltip = doc.createElement('div')
    floatingTooltip.className = 'reading-progress-tooltip'
    floatingTooltip.setAttribute('role', 'tooltip')
    floatingTooltip.setAttribute('aria-hidden', 'true')

    widget.append(track, value, floatingTooltip)

    if (drawer) {
        widget.append(drawer)
    }

    host.append(widget)

    let headings = []
    let activeHeadingIndex = 0
    let observer
    let hasAppliedAutoPin = false

    const win = doc.defaultView || (typeof window !== 'undefined' ? window : null)
    let shouldAutoPin = false
    if (isShareView) {
        if (doc.body?.classList?.contains('is-toc-pinned')) {
            shouldAutoPin = true
        } else if (win && win.location) {
            try {
                const searchParams = new URL(win.location.href).searchParams
                const tocParam = (searchParams.get('toc') || '').toLowerCase()
                if (tocParam === '1' || tocParam === 'true' || tocParam === 'pinned' || searchParams.has('toc')) {
                    shouldAutoPin = true
                }
            } catch {}
        }
    }

    const headingText = heading => heading?.textContent?.replace(/\s+/g, ' ').trim() || labels.untitled

    const syncUrlState = isPinned => {
        if (!isShareView || !win || !win.location || !win.history?.replaceState) return
        try {
            const url = new URL(win.location.href)
            if (isPinned) {
                url.searchParams.set('toc', '1')
            } else {
                url.searchParams.delete('toc')
            }
            const queryStr = url.searchParams.toString()
            const nextUrl = url.pathname + (queryStr ? '?' + queryStr : '') + url.hash
            win.history.replaceState(win.history.state, '', nextUrl)
        } catch {}
    }

    const scrollToHeading = (heading, syncHash = true) => {
        if (!heading) return
        if (typeof preview.scrollTo === 'function') {
            const previewRect = preview.getBoundingClientRect ? preview.getBoundingClientRect() : { top: 0 }
            const headingRect = heading.getBoundingClientRect ? heading.getBoundingClientRect() : { top: 0 }
            preview.scrollTo({
                top: (preview.scrollTop || 0) + (headingRect.top || 0) - (previewRect.top || 0) - 20,
                behavior: 'smooth',
            })
        } else if (typeof heading.scrollIntoView === 'function') {
            heading.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        if (syncHash && heading.id && isShareView && win && win.location && win.history?.replaceState) {
            try {
                const url = new URL(win.location.href)
                url.hash = '#' + heading.id
                const queryStr = url.searchParams.toString()
                const nextUrl = url.pathname + (queryStr ? '?' + queryStr : '') + url.hash
                win.history.replaceState(win.history.state, '', nextUrl)
            } catch {}
        }
    }

    const openDrawer = () => {
        if (!isShareView || !headings.length) return
        clearTimeout(closeTimer)
        widget.classList.add('is-drawer-open')
        if (tocList) {
            const activeItem = tocList.children[activeHeadingIndex]
            if (activeItem && typeof activeItem.scrollIntoView === 'function') {
                activeItem.scrollIntoView({ block: 'nearest' })
            }
        }
    }

    const closeDrawer = (force = false) => {
        if (!isShareView) return
        if (!force && widget.classList.contains('is-pinned')) return
        clearTimeout(openTimer)
        widget.classList.remove('is-drawer-open')
    }

    const updatePinState = (syncUrl = true) => {
        if (!pinBtn) return
        const isPinned = widget.classList.contains('is-pinned')
        pinBtn.classList.toggle('is-active', isPinned)
        pinBtn.setAttribute('aria-pressed', String(isPinned))
        pinBtn.title = isPinned ? labels.unpin : labels.pin
        pinBtn.setAttribute('aria-label', isPinned ? labels.unpin : labels.pin)
        doc.body?.classList?.toggle('is-toc-pinned', isPinned)
        if (syncUrl) {
            syncUrlState(isPinned)
        }
    }

    if (isShareView) {
        widget.addEventListener('mouseenter', () => {
            clearTimeout(closeTimer)
            openTimer = setTimeout(openDrawer, 120)
        })

        widget.addEventListener('mouseleave', () => {
            clearTimeout(openTimer)
            if (!widget.classList.contains('is-pinned')) {
                closeTimer = setTimeout(() => closeDrawer(), 250)
            }
        })

        toggleBtn?.addEventListener('click', e => {
            e.stopPropagation()
            if (widget.classList.contains('is-drawer-open')) {
                if (widget.classList.contains('is-pinned')) {
                    widget.classList.remove('is-pinned')
                    updatePinState()
                    closeDrawer(true)
                } else {
                    widget.classList.add('is-pinned')
                    updatePinState()
                }
            } else {
                openDrawer()
                widget.classList.add('is-pinned')
                updatePinState()
            }
        })

        pinBtn?.addEventListener('click', e => {
            e.stopPropagation()
            widget.classList.toggle('is-pinned')
            updatePinState()
        })

        copyBtn?.addEventListener('click', async e => {
            e.stopPropagation()
            const currentUrl = win?.location?.href || ''
            try {
                if (win?.navigator?.clipboard?.writeText) {
                    await win.navigator.clipboard.writeText(currentUrl)
                } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(currentUrl)
                } else {
                    const textarea = doc.createElement('textarea')
                    textarea.value = currentUrl
                    textarea.style.position = 'fixed'
                    textarea.style.opacity = '0'
                    doc.body.append(textarea)
                    textarea.select()
                    doc.execCommand('copy')
                    textarea.remove()
                }
                copyBtn.innerHTML = ICONS.check
                copyBtn.title = labels.copySuccess
                copyBtn.setAttribute('aria-label', labels.copySuccess)
                setTimeout(() => {
                    copyBtn.innerHTML = ICONS.copy
                    copyBtn.title = labels.copyLink
                    copyBtn.setAttribute('aria-label', labels.copyLink)
                }, 1800)
            } catch {}
        })

        closeBtn?.addEventListener('click', e => {
            e.stopPropagation()
            widget.classList.remove('is-pinned')
            updatePinState()
            closeDrawer(true)
        })

        doc.addEventListener('keydown', e => {
            if (isImeComposing(e)) return
            if (e.key === 'Escape' && widget.classList.contains('is-drawer-open')) {
                widget.classList.remove('is-pinned')
                updatePinState()
                closeDrawer(true)
            }
        })
    }

    const update = () => {
        const progress = getReadingProgress(preview)
        if (progress.percent >= 99 && headings.length) activeHeadingIndex = headings.length - 1
        else if (!observer && headings.length) {
            const previewTop = preview.getBoundingClientRect().top
            const activationLine = previewTop + preview.clientHeight * 0.2
            activeHeadingIndex = Math.max(0, headings.findIndex(heading => heading.getBoundingClientRect().top > activationLine) - 1)
        }
        const currentHeading = headingText(headings[activeHeadingIndex])
        widget.classList.toggle('is-hidden', !headings.length)
        widget.style.setProperty('--reading-progress', `${progress.percent}%`)
        track.setAttribute('aria-label', labels.value(progress.percent, currentHeading, activeHeadingIndex, headings.length || 1))
        value.value = String(progress.percent)
        if (headings.length) {
            value.innerHTML = `<span class="reading-progress-percent">${progress.percent}%</span><span class="reading-progress-sep"> · </span><span class="reading-progress-fraction">${activeHeadingIndex + 1}/${headings.length}</span>`
        } else {
            value.textContent = `${progress.percent}%`
        }
        track.title = labels.value(progress.percent, currentHeading, activeHeadingIndex, headings.length || 1)
        markers.querySelectorAll('.reading-progress-marker').forEach((marker, index) => {
            const isActive = index === activeHeadingIndex
            marker.classList.toggle('is-active', isActive)
            marker.setAttribute('aria-current', isActive ? 'true' : 'false')
        })
        const activeMarker = markers.children[activeHeadingIndex]
        if (activeMarker && typeof activeMarker.scrollIntoView === 'function' && track.scrollHeight > track.clientHeight) {
            activeMarker.scrollIntoView({ block: 'nearest' })
        }
        if (tocList) {
            tocList.querySelectorAll('.reading-toc-item').forEach((item, index) => {
                const isActive = index === activeHeadingIndex
                item.classList.toggle('is-active', isActive)
                if (isActive && widget.classList.contains('is-drawer-open') && typeof item.scrollIntoView === 'function') {
                    item.scrollIntoView({ block: 'nearest' })
                }
            })
        }
    }

    const refreshHeadings = () => {
        const previousHeading = headings[activeHeadingIndex]
        headings = [...preview.querySelectorAll('h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]')]
        const preservedIndex = previousHeading ? headings.indexOf(previousHeading) : -1
        activeHeadingIndex = preservedIndex >= 0 ? preservedIndex : Math.min(activeHeadingIndex, Math.max(0, headings.length - 1))

        if (toggleBtn) {
            toggleBtn.style.display = headings.length ? '' : 'none'
        }
        if (badge) {
            badge.textContent = String(headings.length)
        }

        markers.replaceChildren(...headings.map((heading, index) => {
            const marker = doc.createElement('button')
            marker.type = 'button'
            marker.className = 'reading-progress-marker'
            const tag = (heading.tagName || '').toLowerCase()
            const level = parseInt(tag.replace('h', '') || '1', 10)
            const isMajor = level <= 2
            marker.classList.add(isMajor ? 'is-heading-major' : 'is-heading-minor')
            marker.classList.add(`is-level-${level}`)
            marker.dataset.level = String(level)
            marker.dataset.index = String(index)
            const titleText = headingText(heading)
            marker.setAttribute('aria-label', titleText)

            const showTooltip = () => {
                floatingTooltip.textContent = titleText
                const widgetRect = widget.getBoundingClientRect ? widget.getBoundingClientRect() : { top: 0 }
                const markerRect = marker.getBoundingClientRect ? marker.getBoundingClientRect() : { top: 0, height: 10 }
                const topOffset = (markerRect.top || 0) - (widgetRect.top || 0) + ((markerRect.height || 10) / 2)
                floatingTooltip.style.top = `${topOffset}px`
                floatingTooltip.classList.add('is-visible')
                floatingTooltip.setAttribute('aria-hidden', 'false')
            }
            const hideTooltip = () => {
                floatingTooltip.classList.remove('is-visible')
                floatingTooltip.setAttribute('aria-hidden', 'true')
            }

            marker.addEventListener('mouseenter', showTooltip)
            marker.addEventListener('mouseleave', hideTooltip)
            marker.addEventListener('focus', showTooltip)
            marker.addEventListener('blur', hideTooltip)

            marker.addEventListener('click', e => {
                e.stopPropagation()
                scrollToHeading(heading)
            })
            return marker
        }))

        if (tocList) {
            tocList.replaceChildren(...headings.map((heading, index) => {
                const item = doc.createElement('a')
                item.className = 'reading-toc-item'
                item.href = `#${heading.id || ''}`
                const tag = (heading.tagName || '').toLowerCase()
                const level = parseInt(tag.replace('h', '') || '1', 10)
                const isMajor = level <= 2
                item.classList.add(isMajor ? 'is-level-major' : 'is-level-minor')
                item.dataset.level = String(level)
                item.dataset.index = String(index)

                const label = doc.createElement('span')
                label.className = 'reading-toc-item-text'
                label.textContent = headingText(heading)

                item.append(label)

                item.addEventListener('click', e => {
                    e.preventDefault()
                    scrollToHeading(heading)
                    if (!widget.classList.contains('is-pinned')) {
                        setTimeout(() => closeDrawer(), 120)
                    }
                })
                return item
            }))
        }

        observer?.disconnect()
        const Observer = doc.defaultView?.IntersectionObserver
        observer = Observer && headings.length ? new Observer(entries => {
            const visibleEntries = entries.filter(entry => entry.isIntersecting)
            if (!visibleEntries.length) return
            const activeEntry = visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
            const index = headings.indexOf(activeEntry.target)
            if (index >= 0) {
                activeHeadingIndex = index
                update()
            }
        }, { root: preview, rootMargin: '0px 0px -80% 0px', threshold: 0 }) : undefined
        observer?.observe && headings.forEach(heading => observer.observe(heading))

        if (shouldAutoPin && isShareView && headings.length && !hasAppliedAutoPin) {
            hasAppliedAutoPin = true
            widget.classList.add('is-drawer-open', 'is-pinned')
            updatePinState(false)
            if (win?.location?.hash) {
                try {
                    const targetId = decodeURIComponent(win.location.hash.slice(1))
                    const target = headings.find(h => h.id === targetId || h.id === 'user-content-' + targetId)
                    if (target) {
                        setTimeout(() => scrollToHeading(target, false), 80)
                    }
                } catch {}
            }
        }

        update()
    }

    track.addEventListener('keydown', event => {
        if (event.target !== track) return
        const progress = getReadingProgress(preview)
        if (!progress.maxScroll) return
        const step = Math.max(40, preview.clientHeight * 0.15)
        if (event.key === 'ArrowDown' || event.key === 'PageDown') {
            event.preventDefault()
            preview.scrollTop = Math.min(progress.maxScroll, preview.scrollTop + step)
            update()
        } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
            event.preventDefault()
            preview.scrollTop = Math.max(0, preview.scrollTop - step)
            update()
        } else if (event.key === 'Home') {
            event.preventDefault()
            preview.scrollTop = 0
            update()
        } else if (event.key === 'End') {
            event.preventDefault()
            preview.scrollTop = progress.maxScroll
            update()
        }
    })

    track.addEventListener('click', event => {
        if (event.target.closest('.reading-progress-marker')) return
        const rect = track.getBoundingClientRect()
        if (!rect.height) return
        const ratio = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))
        preview.scrollTop = ratio * getReadingProgress(preview).maxScroll
        update()
    })
    preview.addEventListener('scroll', update, { passive: true })
    const MutationObserverCtor = doc.defaultView?.MutationObserver
    if (MutationObserverCtor) new MutationObserverCtor(refreshHeadings).observe(preview, { childList: true, subtree: true })
    doc.defaultView?.addEventListener('resize', update, { passive: true })
    if (typeof window !== 'undefined') window.updateReadingProgress = update
    refreshHeadings()
    return true
}

if (typeof document !== 'undefined') {
    const initialize = () => initReadingProgress(document)
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true })
    else initialize()
}
