/**
 * 共用 IME（中文／日文／韓文輸入法）組字防護工具
 *
 * 同時防護以下四種瀏覽器 IME 邊界情境：
 * 1. 標準 `event.isComposing === true`
 * 2. 傳統 / Android / 舊版 WebKit `event.keyCode === 229`（或 `which === 229` / `key === 'Process'`）
 * 3. `compositionstart` ～ `compositionend` 期間的原生狀態追蹤
 * 4. Safari / WebKit 在 `compositionend` 後緊接派發 `keydown (Enter / Escape)` 的時間窗與單次消費防護
 *    （在 ~100ms 時間窗內擋掉緊接的 `Enter` / `Escape`，並於消費後立即清零，不影響下一次真正的按鍵）
 */

export const DEFAULT_POST_COMPOSITION_WINDOW_MS = 100

const MODIFIER_OR_PROCESS_KEYS = new Set([
    'Shift',
    'Control',
    'Alt',
    'Meta',
    'CapsLock',
    'NumLock',
    'ScrollLock',
    'Process',
    'Unidentified',
])

function unwrapEvent(event) {
    if (event && typeof event === 'object' && event.nativeEvent) {
        return event.nativeEvent
    }
    return event
}

export function createImeGuard({
    windowMs = DEFAULT_POST_COMPOSITION_WINDOW_MS,
    now = () => Date.now(),
} = {}) {
    let composing = false
    let lastCompositionEndAt = 0

    const guardedEvents = typeof WeakSet === 'function' ? new WeakSet() : null
    const composingTargets = typeof WeakSet === 'function' ? new WeakSet() : null
    const attachedRoots = typeof WeakSet === 'function' ? new WeakSet() : null
    const guardedForms = typeof WeakSet === 'function' ? new WeakSet() : null

    const onCompositionStart = (event) => {
        composing = true
        lastCompositionEndAt = 0
        const target = event?.target
        if (composingTargets && target && typeof target === 'object') {
            composingTargets.add(target)
        }
    }

    const onCompositionEnd = (event) => {
        composing = false
        lastCompositionEndAt = now()
        const target = event?.target
        if (composingTargets && target && typeof target === 'object') {
            composingTargets.delete(target)
        }
    }

    const onBlur = (event) => {
        composing = false
        const target = event?.target
        if (composingTargets && target && typeof target === 'object') {
            composingTargets.delete(target)
        }
    }

    const attach = (root = typeof document !== 'undefined' ? document : null) => {
        if (!root || typeof root.addEventListener !== 'function') return () => {}
        if (attachedRoots?.has(root)) return () => {}
        attachedRoots?.add(root)
        root.addEventListener('compositionstart', onCompositionStart, true)
        root.addEventListener('compositionend', onCompositionEnd, true)
        root.addEventListener('blur', onBlur, true)
        return () => {
            root.removeEventListener('compositionstart', onCompositionStart, true)
            root.removeEventListener('compositionend', onCompositionEnd, true)
            root.removeEventListener('blur', onBlur, true)
        }
    }

    const isTargetComposing = (el) => Boolean(el && composingTargets?.has(el))

    const isComposing = (event) => {
        if (typeof document !== 'undefined') attach(document)
        const ownerDoc = event?.target?.ownerDocument
        if (ownerDoc && ownerDoc !== (typeof document !== 'undefined' ? document : null)) {
            attach(ownerDoc)
        }

        if (!event) return composing

        const raw = unwrapEvent(event)
        if (guardedEvents && raw && typeof raw === 'object' && guardedEvents.has(raw)) {
            return true
        }

        const keyCode = event.keyCode ?? raw?.keyCode
        const which = event.which ?? raw?.which
        const key = event.key ?? raw?.key
        const targetComposing = Boolean(
            composingTargets && event.target && typeof event.target === 'object' && composingTargets.has(event.target),
        )

        if (
            event.isComposing === true ||
            raw?.isComposing === true ||
            keyCode === 229 ||
            which === 229 ||
            key === 'Process' ||
            composing ||
            targetComposing
        ) {
            if (guardedEvents && raw && typeof raw === 'object') {
                guardedEvents.add(raw)
            }
            return true
        }

        if (lastCompositionEndAt > 0) {
            const elapsed = now() - lastCompositionEndAt
            if (key === 'Enter' || key === 'Escape') {
                // 單次消費：不論是否在時間窗內，一旦進入確認/取消按鍵判定即清零，避免誤傷下一次真正按鍵
                lastCompositionEndAt = 0
                if (elapsed >= 0 && elapsed <= windowMs) {
                    if (guardedEvents && raw && typeof raw === 'object') {
                        guardedEvents.add(raw)
                    }
                    return true
                }
                return false
            }
            if (key && !MODIFIER_OR_PROCESS_KEYS.has(key)) {
                lastCompositionEndAt = 0
            }
        }

        return false
    }

    const guardFormImeEnter = (formEl, { allowTextareaEnter = true } = {}) => {
        if (!formEl || typeof formEl.addEventListener !== 'function') return () => {}
        if (guardedForms?.has(formEl)) return () => {}
        guardedForms?.add(formEl)
        attach(formEl.ownerDocument || (typeof document !== 'undefined' ? document : null))

        let blockedSubmitUntil = 0

        const onKeyDown = (event) => {
            if (event?.key !== 'Enter') return
            const tagName = event?.target?.tagName?.toUpperCase?.()
            if (allowTextareaEnter && tagName === 'TEXTAREA' && !event.metaKey && !event.ctrlKey) {
                return
            }
            if (isComposing(event)) {
                event.preventDefault?.()
                blockedSubmitUntil = now() + 50
            }
        }

        const onSubmit = (event) => {
            if (composing || now() <= blockedSubmitUntil) {
                event.preventDefault?.()
                event.stopImmediatePropagation?.()
                blockedSubmitUntil = 0
            }
        }

        const onPointerDown = (event) => {
            if (event?.target?.closest?.('button, [type="submit"], [type="image"]')) {
                blockedSubmitUntil = 0
            }
        }

        formEl.addEventListener('keydown', onKeyDown, true)
        formEl.addEventListener('submit', onSubmit, true)
        formEl.addEventListener('pointerdown', onPointerDown, true)

        return () => {
            guardedForms?.delete(formEl)
            formEl.removeEventListener('keydown', onKeyDown, true)
            formEl.removeEventListener('submit', onSubmit, true)
            formEl.removeEventListener('pointerdown', onPointerDown, true)
        }
    }

    const guardLiveInput = (inputEl, onCommit, { onCompositionStart: onStartCb, onCompositionEnd: onEndCb } = {}) => {
        if (!inputEl || typeof inputEl.addEventListener !== 'function' || typeof onCommit !== 'function') {
            return () => {}
        }
        attach(inputEl.ownerDocument || (typeof document !== 'undefined' ? document : null))
        let localComposing = false

        const handleStart = (event) => {
            localComposing = true
            onStartCb?.(event)
        }

        const handleEnd = (event) => {
            localComposing = false
            onEndCb?.(event)
            onCommit(event)
        }

        const handleInput = (event) => {
            if (localComposing || event?.isComposing || isTargetComposing(inputEl)) {
                return
            }
            onCommit(event)
        }

        inputEl.addEventListener('compositionstart', handleStart)
        inputEl.addEventListener('compositionend', handleEnd)
        inputEl.addEventListener('input', handleInput)

        return () => {
            inputEl.removeEventListener('compositionstart', handleStart)
            inputEl.removeEventListener('compositionend', handleEnd)
            inputEl.removeEventListener('input', handleInput)
        }
    }

    const reset = () => {
        composing = false
        lastCompositionEndAt = 0
    }

    return {
        attach,
        onCompositionStart,
        onCompositionEnd,
        onBlur,
        isComposing,
        isImeComposing: isComposing,
        isTargetComposing,
        guardFormImeEnter,
        guardLiveInput,
        reset,
    }
}

export const defaultImeGuard = createImeGuard()

export function attachImeGuard(root) {
    return defaultImeGuard.attach(root)
}

export function isImeComposing(event) {
    return defaultImeGuard.isComposing(event)
}

export function guardFormImeEnter(formEl, options) {
    return defaultImeGuard.guardFormImeEnter(formEl, options)
}

export function guardLiveInput(inputEl, onCommit, options) {
    return defaultImeGuard.guardLiveInput(inputEl, onCommit, options)
}
