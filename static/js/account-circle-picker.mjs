/**
 * static/js/account-circle-picker.mjs
 * Reusable Private-First Bookmark & Share Circle Picker modal.
 * Always saves to private /_space first; public Share Circles are unchecked opt-in only.
 */
import { accountFetch, AccountApiError } from './account-auth.mjs'

const STYLE_ID = 'cf-circle-picker-style'
const MODAL_ID = 'cf-circle-picker-modal'

const CHECK_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>'
const CLOSE_ICON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
const EXTERNAL_ICON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>'

function ensurePickerStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = `
#${MODAL_ID} {
    position: fixed;
    inset: 0;
    z-index: 1200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(15, 23, 42, 0.54);
    backdrop-filter: blur(4px);
}
#${MODAL_ID}[hidden] { display: none !important; }
#${MODAL_ID} .cp-dialog {
    width: min(460px, 100%);
    max-height: calc(100dvh - 32px);
    overflow-y: auto;
    border-radius: 14px;
    padding: 20px;
    background: var(--modal-bg, var(--sp-surface, #ffffff));
    color: var(--modal-text, var(--sp-text, #1f2937));
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    font-family: inherit;
}
#${MODAL_ID} .cp-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
}
#${MODAL_ID} .cp-title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
}
#${MODAL_ID} .cp-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    background: transparent;
    color: inherit;
    border-radius: 8px;
    width: 30px;
    height: 30px;
    cursor: pointer;
    flex-shrink: 0;
}
#${MODAL_ID} .cp-close:hover {
    background: var(--modal-surface, var(--sp-surface-muted, rgba(128, 128, 128, 0.12)));
}
#${MODAL_ID} .cp-saved-strip {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid rgba(34, 197, 94, 0.42);
    background: rgba(34, 197, 94, 0.1);
    margin-bottom: 16px;
}
#${MODAL_ID} .cp-saved-left {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 0;
    flex: 1;
}
#${MODAL_ID} .cp-saved-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 999px;
    background: rgba(34, 197, 94, 0.18);
    color: #15803d;
    flex-shrink: 0;
    margin-top: 1px;
}
body.dark-mode #${MODAL_ID} .cp-saved-icon,
[data-theme="dark"] #${MODAL_ID} .cp-saved-icon {
    color: #4ade80;
}
#${MODAL_ID} .cp-saved-copy {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
}
#${MODAL_ID} .cp-saved-title {
    font-size: 14px;
    font-weight: 700;
    line-height: 1.35;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#${MODAL_ID} .cp-saved-sub {
    font-size: 12px;
    opacity: 0.8;
    line-height: 1.4;
}
#${MODAL_ID} .cp-space-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    font-weight: 600;
    color: inherit;
    text-decoration: none;
    padding: 5px 9px;
    border-radius: 7px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    background: var(--modal-bg, rgba(255, 255, 255, 0.5));
    white-space: nowrap;
    flex-shrink: 0;
}
#${MODAL_ID} .cp-space-link:hover {
    border-color: var(--toolbar-accent, var(--sp-accent, #c8654b));
}
#${MODAL_ID} .cp-section {
    padding-top: 14px;
    border-top: 1px solid var(--modal-border, var(--sp-border, rgba(128, 128, 128, 0.22)));
}
#${MODAL_ID} .cp-section-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 4px;
}
#${MODAL_ID} .cp-section-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
}
#${MODAL_ID} .cp-section-desc {
    margin: 0 0 12px;
    font-size: 12.5px;
    line-height: 1.5;
    opacity: 0.78;
}
#${MODAL_ID} .cp-banner {
    padding: 10px 12px;
    border-radius: 9px;
    font-size: 13px;
    line-height: 1.5;
    margin-bottom: 12px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    background: var(--modal-surface, var(--sp-surface-muted, #f3f4f6));
}
#${MODAL_ID} .cp-banner.is-success {
    border-color: rgba(34, 197, 94, 0.45);
    background: rgba(34, 197, 94, 0.12);
}
#${MODAL_ID} .cp-banner.is-warn {
    border-color: rgba(245, 158, 11, 0.45);
    background: rgba(245, 158, 11, 0.14);
}
#${MODAL_ID} .cp-banner.is-error {
    border-color: rgba(239, 68, 68, 0.45);
    background: rgba(239, 68, 68, 0.12);
}
#${MODAL_ID} .cp-list {
    display: grid;
    gap: 8px;
    margin: 0 0 10px;
}
#${MODAL_ID} .cp-circle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 9px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
}
#${MODAL_ID} .cp-circle-row:hover {
    border-color: var(--toolbar-accent, var(--sp-accent, #c8654b));
}
#${MODAL_ID} .cp-circle-left {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    flex: 1;
}
#${MODAL_ID} .cp-circle-name {
    font-weight: 600;
    font-size: 13.5px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
#${MODAL_ID} .cp-pill {
    font-size: 11px;
    font-weight: 700;
    padding: 2px 7px;
    border-radius: 999px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    font-variant-numeric: tabular-nums;
}
#${MODAL_ID} .cp-create-form {
    display: flex;
    gap: 8px;
    align-items: center;
    margin: 4px 0 10px;
}
#${MODAL_ID} .cp-input {
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    background: var(--modal-surface, var(--sp-surface-muted, rgba(255, 255, 255, 0.7)));
    color: inherit;
    font: inherit;
    font-size: 13px;
}
#${MODAL_ID} .cp-input:focus {
    outline: 2px solid var(--toolbar-accent, var(--sp-accent, #c8654b));
    outline-offset: 1px;
}
#${MODAL_ID} .cp-inline-toggle {
    background: none;
    border: none;
    padding: 2px 0;
    color: var(--toolbar-accent, var(--sp-accent, #c8654b));
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
}
#${MODAL_ID} .cp-inline-toggle:hover {
    text-decoration: underline;
}
#${MODAL_ID} .cp-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--modal-border, var(--sp-border, rgba(128, 128, 128, 0.2)));
    flex-wrap: wrap;
}
#${MODAL_ID} .cp-actions-right {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
}
#${MODAL_ID} .cp-btn {
    min-height: 34px;
    padding: 0 13px;
    border-radius: 8px;
    border: 1px solid var(--modal-border, var(--sp-border, #d1d5db));
    background: var(--modal-surface, var(--sp-surface-muted, #f3f4f6));
    color: inherit;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
}
#${MODAL_ID} .cp-btn-primary {
    background: var(--toolbar-accent, var(--sp-accent, #c8654b));
    border-color: var(--toolbar-accent, var(--sp-accent, #c8654b));
    color: var(--sp-accent-text, #ffffff);
}
#${MODAL_ID} .cp-btn:disabled { opacity: 0.52; cursor: not-allowed; }
`
    document.head.appendChild(style)
}

export async function bookmarkToPrivateSpace({
    shareId = '',
    notePath = '',
    noteUid = '',
    editorFormat = 'markdown',
    titleSummary = '',
} = {}) {
    return accountFetch('/api/space/bookmark', {
        method: 'POST',
        body: {
            ...(shareId ? { shareId: String(shareId) } : {}),
            ...(notePath ? { notePath: String(notePath) } : {}),
            ...(noteUid ? { noteUid: String(noteUid) } : {}),
            editorFormat: String(editorFormat || 'markdown'),
            titleSummary: String(titleSummary || ''),
        },
    })
}

export async function listUserCircles() {
    return accountFetch('/api/circles', { method: 'GET' })
}

export async function createUserCircle(name, { isEnabled = false } = {}) {
    return accountFetch('/api/circles', {
        method: 'POST',
        body: { name: String(name || '').trim(), isEnabled: Boolean(isEnabled) },
    })
}

export async function addItemToCircle(circleId, { itemKey = '', spaceItemId = '', shareId = '', notePath = '', noteUid = '' } = {}) {
    return accountFetch(`/api/circles/${encodeURIComponent(String(circleId))}/items`, {
        method: 'POST',
        body: {
            ...(itemKey ? { itemKey: String(itemKey) } : {}),
            ...(spaceItemId ? { spaceItemId: String(spaceItemId) } : {}),
            ...(shareId ? { shareId: String(shareId) } : {}),
            ...(notePath ? { notePath: String(notePath) } : {}),
            ...(noteUid ? { noteUid: String(noteUid) } : {}),
        },
    })
}

function getTexts(lang) {
    const isZh = lang !== 'en-US'
    return {
        isZh,
        title: isZh ? '收藏筆記' : 'Save Note',
        close: isZh ? '關閉' : 'Close',
        loading: isZh ? '正在收藏至我的空間...' : 'Saving to My Space...',
        signInDesc: isZh ? '登入 Passkey 帳號後，即可將筆記跨裝置私密收藏至「我的空間」，並可選擇整理成分享圈。' : 'Sign in with Passkey to bookmark notes privately across devices and organize them into Share Circles.',
        goToSpaceSignIn: isZh ? '前往我的空間登入' : 'Sign in at My Space',
        openMySpace: isZh ? '前往我的空間' : 'Open My Space',
        viewSaved: isZh ? '查看收藏' : 'View Space',
        disabledDesc: isZh ? '此部署目前未啟用帳號功能（純 KV 模式）。' : 'Passkey accounts are disabled in this deployment.',
        savedSub: isZh ? '已私密收藏至我的空間（僅自己可見）' : 'Saved privately to My Space (only visible to you)',
        untitledNote: isZh ? '目前筆記' : 'Current Note',
        circlesHeading: isZh ? '同時整理進分享圈（選填）' : 'Also add to a Share Circle (optional)',
        circlesDesc: isZh ? '分享圈可將多篇公開筆記彙整成一個專屬精選集連結；未勾選時維持私密。' : 'Share Circles bundle selected public notes into one shareable collection link. Leave unchecked to keep private.',
        createPlaceholder: isZh ? '輸入新分享圈名稱（如：技術筆記）' : 'New circle name (e.g. Architecture Notes)',
        createAndAdd: isZh ? '建立並加入' : 'Create & Add',
        creating: isZh ? '建立中...' : 'Creating...',
        newCircleToggle: isZh ? '+ 新增分享圈' : '+ New Share Circle',
        onLabel: isZh ? '公開' : 'ON',
        offLabel: isZh ? '未公開' : 'OFF',
        addSelected: isZh ? '加入選取的分享圈' : 'Add to Selected',
        adding: isZh ? '加入中...' : 'Adding...',
        done: isZh ? '完成' : 'Done',
        legacyIneligible: isZh ? '此筆記已私密收藏至 /_space，但無法加入公開分享圈（僅新版 CSPRNG 且未設閱讀鎖/封印/焚毀的公開分享可加入分享圈）。' : 'Saved privately to /_space, but ineligible for public Share Circles (requires a live public CSPRNG share without vpw/Seal/burn).',
        addedSuccess: count => isZh ? `已加入 ${count} 個分享圈，可於「我的空間」管理公開連結。` : `Added to ${count} Share Circle(s). Manage links in My Space.`,
        createdAndAdded: name => isZh ? `已建立分享圈「${name}」並加入此筆記（預設未公開，可至我的空間開啟分享連結）。` : `Created circle "${name}" and added this note (private until enabled in My Space).`,
        selectCirclePrompt: isZh ? '請先勾選至少一個分享圈，或直接點擊「完成」。' : 'Check at least one Share Circle, or click Done.',
        emptyCircleName: isZh ? '請輸入分享圈名稱。' : 'Please enter a circle name.',
    }
}

export function closeCirclePicker() {
    if (typeof document === 'undefined') return
    const modal = document.getElementById(MODAL_ID)
    if (modal) {
        modal.hidden = true
        modal.setAttribute('aria-hidden', 'true')
    }
}

export async function openCirclePicker(options = {}) {
    if (typeof document === 'undefined') return null
    ensurePickerStyles()
    const lang = options.lang === 'en-US' ? 'en-US' : (document.documentElement.lang?.startsWith('en') ? 'en-US' : 'zh-TW')
    const t = getTexts(lang)

    let modal = document.getElementById(MODAL_ID)
    if (!modal) {
        modal = document.createElement('div')
        modal.id = MODAL_ID
        modal.setAttribute('role', 'dialog')
        modal.setAttribute('aria-modal', 'true')
        document.body.appendChild(modal)
    }

    const dialog = document.createElement('div')
    dialog.className = 'cp-dialog'

    const header = document.createElement('div')
    header.className = 'cp-header'
    const h2 = document.createElement('h2')
    h2.className = 'cp-title'
    h2.textContent = t.title
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'cp-close'
    closeBtn.setAttribute('aria-label', t.close)
    closeBtn.innerHTML = CLOSE_ICON_SVG
    header.append(h2, closeBtn)

    const body = document.createElement('div')
    const statusBox = document.createElement('div')
    statusBox.className = 'cp-banner'
    statusBox.textContent = t.loading
    body.appendChild(statusBox)

    dialog.append(header, body)
    modal.innerHTML = ''
    modal.appendChild(dialog)
    modal.hidden = false
    modal.setAttribute('aria-hidden', 'false')

    const onKeyDown = event => {
        if (event.key === 'Escape') {
            cleanup()
        }
    }
    const onBackdropClick = event => {
        if (event.target === modal) cleanup()
    }
    const cleanup = () => {
        document.removeEventListener('keydown', onKeyDown)
        modal.removeEventListener('click', onBackdropClick)
        closeCirclePicker()
        if (options.triggerEl && typeof options.triggerEl.focus === 'function') {
            options.triggerEl.focus()
        }
    }
    closeBtn.addEventListener('click', cleanup)
    document.addEventListener('keydown', onKeyDown)
    modal.addEventListener('click', onBackdropClick)

    const renderSignInState = () => {
        statusBox.className = 'cp-banner is-warn'
        statusBox.textContent = t.signInDesc
        const actions = document.createElement('div')
        actions.className = 'cp-actions'
        const right = document.createElement('div')
        right.className = 'cp-actions-right'
        const link = document.createElement('a')
        link.href = '/_space'
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        link.className = 'cp-btn cp-btn-primary'
        link.innerHTML = `<span>${t.goToSpaceSignIn}</span>${EXTERNAL_ICON_SVG}`
        const cancel = document.createElement('button')
        cancel.type = 'button'
        cancel.className = 'cp-btn'
        cancel.textContent = t.close
        cancel.addEventListener('click', cleanup)
        right.append(cancel, link)
        actions.appendChild(right)
        body.appendChild(actions)
    }

    try {
        const me = await accountFetch('/api/account/me', { method: 'GET' })
        if (!me || me.authenticated !== true) {
            renderSignInState()
            return { authenticated: false }
        }

        let spaceItem = options.spaceItem || null
        if (!options.skipAutoBookmark || !spaceItem?.itemKey) {
            const bookmarkRes = await bookmarkToPrivateSpace({
                shareId: options.shareId,
                notePath: options.notePath,
                noteUid: options.noteUid,
                editorFormat: options.editorFormat,
                titleSummary: options.titleSummary,
            })
            spaceItem = bookmarkRes?.item || bookmarkRes
        }

        if (typeof window !== 'undefined') {
            try { localStorage.setItem('cf-notepad:space-dirty-at', String(Date.now())) } catch {}
            if (typeof BroadcastChannel === 'function') {
                try {
                    const ch = new BroadcastChannel('cf-notepad:space')
                    ch.postMessage({ type: 'bookmarked', shareId: spaceItem?.shareId || options.shareId || '' })
                    ch.close()
                } catch {}
            }
            window.dispatchEvent(new CustomEvent('cf-notepad:space-bookmarked', {
                detail: {
                    itemKey: spaceItem?.itemKey || '',
                    shareId: spaceItem?.shareId || options.shareId || '',
                    accessLevel: spaceItem?.accessLevel || 'share_only',
                },
            }))
        }
        if (typeof options.onBookmarked === 'function') {
            options.onBookmarked(spaceItem)
        }

        const circlesRes = await listUserCircles()
        const circles = Array.isArray(circlesRes?.circles) ? circlesRes.circles : (Array.isArray(circlesRes) ? circlesRes : [])

        // Replace loading banner with a clean saved-note confirmation strip
        const noteLabel = String(spaceItem?.titleSummary || options.titleSummary || '').trim() || t.untitledNote
        const savedStrip = document.createElement('div')
        savedStrip.className = 'cp-saved-strip'

        const savedLeft = document.createElement('div')
        savedLeft.className = 'cp-saved-left'
        const savedIcon = document.createElement('span')
        savedIcon.className = 'cp-saved-icon'
        savedIcon.innerHTML = CHECK_ICON_SVG
        const savedCopy = document.createElement('div')
        savedCopy.className = 'cp-saved-copy'
        const savedTitle = document.createElement('div')
        savedTitle.className = 'cp-saved-title'
        savedTitle.textContent = noteLabel
        const savedSub = document.createElement('div')
        savedSub.className = 'cp-saved-sub'
        savedSub.textContent = t.savedSub
        savedCopy.append(savedTitle, savedSub)
        savedLeft.append(savedIcon, savedCopy)

        const viewSpaceLink = document.createElement('a')
        viewSpaceLink.href = '/_space'
        viewSpaceLink.target = '_blank'
        viewSpaceLink.rel = 'noopener noreferrer'
        viewSpaceLink.className = 'cp-space-link'
        viewSpaceLink.innerHTML = `<span>${t.viewSaved}</span>${EXTERNAL_ICON_SVG}`

        savedStrip.append(savedLeft, viewSpaceLink)
        statusBox.replaceWith(savedStrip)

        // Share Circles section
        const section = document.createElement('div')
        section.className = 'cp-section'
        const sectionHead = document.createElement('div')
        sectionHead.className = 'cp-section-head'
        const sectionTitle = document.createElement('h3')
        sectionTitle.className = 'cp-section-title'
        sectionTitle.textContent = t.circlesHeading
        sectionHead.appendChild(sectionTitle)

        const sectionDesc = document.createElement('p')
        sectionDesc.className = 'cp-section-desc'
        sectionDesc.textContent = t.circlesDesc

        const listEl = document.createElement('div')
        listEl.className = 'cp-list'

        const feedbackBox = document.createElement('div')
        feedbackBox.className = 'cp-banner'
        feedbackBox.hidden = true

        const checkboxes = []
        const appendCircleRow = (circle, checked = false) => {
            const row = document.createElement('label')
            row.className = 'cp-circle-row'

            const left = document.createElement('span')
            left.className = 'cp-circle-left'

            const input = document.createElement('input')
            input.type = 'checkbox'
            input.value = String(circle.id)
            input.checked = Boolean(checked)
            checkboxes.push(input)

            const nameSpan = document.createElement('span')
            nameSpan.className = 'cp-circle-name'
            nameSpan.textContent = String(circle.name || '')

            left.append(input, nameSpan)

            const right = document.createElement('span')
            right.style.display = 'inline-flex'
            right.style.gap = '6px'
            right.style.alignItems = 'center'

            const statusPill = document.createElement('span')
            statusPill.className = 'cp-pill'
            statusPill.textContent = circle.isEnabled ? t.onLabel : t.offLabel

            const countPill = document.createElement('span')
            countPill.className = 'cp-pill'
            countPill.textContent = `${Number(circle.itemCount || 0)}/200`

            right.append(statusPill, countPill)
            row.append(left, right)
            listEl.appendChild(row)
        }

        for (const circle of circles) {
            appendCircleRow(circle, false)
        }

        const buildItemPayload = () => ({
            itemKey: spaceItem?.itemKey || '',
            spaceItemId: spaceItem?.id || '',
            shareId: spaceItem?.shareId || options.shareId || '',
            notePath: spaceItem?.accessLevel === 'edit' ? (spaceItem.notePath || options.notePath || '') : '',
            noteUid: spaceItem?.accessLevel === 'edit' ? (spaceItem.noteUid || options.noteUid || '') : '',
        })

        // Inline Quick-Create Share Circle form (always visible when 0 circles, toggleable when >= 1)
        const createForm = document.createElement('form')
        createForm.className = 'cp-create-form'
        const nameInput = document.createElement('input')
        nameInput.type = 'text'
        nameInput.className = 'cp-input'
        nameInput.maxLength = 60
        nameInput.placeholder = t.createPlaceholder
        const createBtn = document.createElement('button')
        createBtn.type = 'submit'
        createBtn.className = 'cp-btn cp-btn-primary'
        createBtn.textContent = t.createAndAdd
        createForm.append(nameInput, createBtn)

        let toggleCreateBtn = null
        if (circles.length > 0) {
            toggleCreateBtn = document.createElement('button')
            toggleCreateBtn.type = 'button'
            toggleCreateBtn.className = 'cp-inline-toggle'
            toggleCreateBtn.textContent = t.newCircleToggle
            toggleCreateBtn.addEventListener('click', () => {
                if (createForm.isConnected) {
                    createForm.remove()
                } else {
                    toggleCreateBtn.after(createForm)
                    nameInput.focus()
                }
            })
        }

        createForm.addEventListener('submit', async event => {
            event.preventDefault()
            const circleName = nameInput.value.trim()
            if (!circleName) {
                feedbackBox.className = 'cp-banner is-warn'
                feedbackBox.textContent = t.emptyCircleName
                feedbackBox.hidden = false
                nameInput.focus()
                return
            }
            createBtn.disabled = true
            createBtn.textContent = t.creating
            try {
                const createdRes = await createUserCircle(circleName, { isEnabled: false })
                const createdCircle = createdRes?.circle || createdRes
                const newCircleId = createdCircle?.id
                if (!newCircleId) throw new Error('Circle creation returned no id')

                try {
                    await addItemToCircle(newCircleId, buildItemPayload())
                    appendCircleRow({ ...createdCircle, itemCount: 1 }, true)
                    nameInput.value = ''
                    feedbackBox.className = 'cp-banner is-success'
                    feedbackBox.textContent = t.createdAndAdded(circleName)
                    feedbackBox.hidden = false
                    if (typeof options.onAddedToCircles === 'function') {
                        options.onAddedToCircles([String(newCircleId)])
                    }
                } catch (addErr) {
                    appendCircleRow({ ...createdCircle, itemCount: 0 }, false)
                    if (addErr instanceof AccountApiError && (addErr.code === 'LEGACY_TOKEN_INELIGIBLE' || addErr.code === 'INELIGIBLE_NOTE' || addErr.status === 422)) {
                        feedbackBox.className = 'cp-banner is-warn'
                        feedbackBox.textContent = t.legacyIneligible
                    } else {
                        feedbackBox.className = 'cp-banner is-error'
                        feedbackBox.textContent = addErr?.message || 'Failed to add note to new circle.'
                    }
                    feedbackBox.hidden = false
                }
            } catch (err) {
                feedbackBox.className = 'cp-banner is-error'
                feedbackBox.textContent = err?.message || 'Failed to create circle.'
                feedbackBox.hidden = false
            } finally {
                createBtn.disabled = false
                createBtn.textContent = t.createAndAdd
            }
        })

        section.append(sectionHead, sectionDesc, listEl)
        if (toggleCreateBtn) {
            section.appendChild(toggleCreateBtn)
        } else {
            section.appendChild(createForm)
        }
        section.appendChild(feedbackBox)

        // Footer actions
        const actions = document.createElement('div')
        actions.className = 'cp-actions'

        const spaceFooterLink = document.createElement('a')
        spaceFooterLink.href = '/_space'
        spaceFooterLink.target = '_blank'
        spaceFooterLink.rel = 'noopener noreferrer'
        spaceFooterLink.className = 'cp-btn'
        spaceFooterLink.innerHTML = `<span>${t.openMySpace}</span>${EXTERNAL_ICON_SVG}`

        const rightActions = document.createElement('div')
        rightActions.className = 'cp-actions-right'

        const doneBtn = document.createElement('button')
        doneBtn.type = 'button'
        doneBtn.className = 'cp-btn'
        doneBtn.textContent = t.done
        doneBtn.addEventListener('click', cleanup)
        rightActions.appendChild(doneBtn)

        if (circles.length > 0) {
            const addBtn = document.createElement('button')
            addBtn.type = 'button'
            addBtn.className = 'cp-btn cp-btn-primary'
            addBtn.textContent = t.addSelected
            addBtn.addEventListener('click', async () => {
                const selectedIds = checkboxes.filter(cb => cb.checked).map(cb => cb.value)
                if (selectedIds.length === 0) {
                    feedbackBox.className = 'cp-banner is-warn'
                    feedbackBox.textContent = t.selectCirclePrompt
                    feedbackBox.hidden = false
                    return
                }
                addBtn.disabled = true
                addBtn.textContent = t.adding
                let addedCount = 0
                let ineligibleError = null
                let otherError = null
                for (const cid of selectedIds) {
                    try {
                        await addItemToCircle(cid, buildItemPayload())
                        addedCount += 1
                    } catch (err) {
                        if (err instanceof AccountApiError && (err.code === 'LEGACY_TOKEN_INELIGIBLE' || err.code === 'INELIGIBLE_NOTE' || err.status === 422)) {
                            ineligibleError = err
                        } else if (err instanceof AccountApiError && err.code === 'ALREADY_IN_CIRCLE') {
                            addedCount += 1
                        } else {
                            otherError = err
                        }
                    }
                }
                addBtn.disabled = false
                addBtn.textContent = t.addSelected

                if (ineligibleError) {
                    feedbackBox.className = 'cp-banner is-warn'
                    feedbackBox.textContent = t.legacyIneligible
                    feedbackBox.hidden = false
                } else if (otherError) {
                    feedbackBox.className = 'cp-banner is-error'
                    feedbackBox.textContent = otherError.message || 'Failed to add to circle.'
                    feedbackBox.hidden = false
                } else {
                    feedbackBox.className = 'cp-banner is-success'
                    feedbackBox.textContent = t.addedSuccess(addedCount)
                    feedbackBox.hidden = false
                    if (typeof options.onAddedToCircles === 'function') {
                        options.onAddedToCircles(selectedIds)
                    }
                }
            })
            rightActions.appendChild(addBtn)
        }

        actions.append(spaceFooterLink, rightActions)
        body.append(section, actions)
        return { authenticated: true, spaceItem }
    } catch (err) {
        if (err instanceof AccountApiError && (err.status === 401 || err.code === 'UNAUTHORIZED')) {
            renderSignInState()
            return { authenticated: false }
        }
        statusBox.className = 'cp-banner is-error'
        statusBox.textContent = (err instanceof AccountApiError && err.code === 'ACCOUNT_DISABLED')
            ? t.disabledDesc
            : (err?.message || 'Bookmark failed.')
        return { error: err }
    }
}
