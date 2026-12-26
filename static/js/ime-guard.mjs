export const IME_POST_COMPOSITION_GUARD_MS = 120

export function isImeKeyEvent(event) {
    if (!event) return false
    return Boolean(
        event.isComposing ||
        event.nativeEvent?.isComposing ||
        event.keyCode === 229 ||
        event.nativeEvent?.keyCode === 229 ||
        event.which === 229 ||
        event.key === 'Process'
    )
}

export function createImeGuard({ now = () => Date.now(), graceMs = IME_POST_COMPOSITION_GUARD_MS } = {}) {
    let composing = false
    let lastEndedAt = Number.NEGATIVE_INFINITY
    let blockSubmitUntil = Number.NEGATIVE_INFINITY

    const inGrace = () => {
        const elapsed = now() - lastEndedAt
        return elapsed >= 0 && elapsed < graceMs
    }

    return {
        onCompositionStart() {
            composing = true
            blockSubmitUntil = Number.NEGATIVE_INFINITY
        },
        onCompositionEnd() {
            composing = false
            lastEndedAt = now()
        },
        onBlur() {
            composing = false
        },
        isComposing(event) {
            return composing || isImeKeyEvent(event) || inGrace()
        },
        handleInputKeyDown(event) {
            if (!event || event.key !== 'Enter') return false
            if (composing || isImeKeyEvent(event) || inGrace()) {
                event.preventDefault?.()
                blockSubmitUntil = Math.max(blockSubmitUntil, now() + graceMs)
                return true
            }
            blockSubmitUntil = Number.NEGATIVE_INFINITY
            return false
        },
        shouldIgnoreSubmit() {
            const currentTime = now()
            if (composing || inGrace() || currentTime < blockSubmitUntil) {
                blockSubmitUntil = Number.NEGATIVE_INFINITY
                return true
            }
            blockSubmitUntil = Number.NEGATIVE_INFINITY
            return false
        },
    }
}

export function attachImeFormGuard(form, input) {
    const guard = createImeGuard()
    if (!form) return guard
    const target = input || form
    target.addEventListener('compositionstart', () => guard.onCompositionStart())
    target.addEventListener('compositionend', () => guard.onCompositionEnd())
    target.addEventListener('blur', () => guard.onBlur())
    target.addEventListener('keydown', event => {
        guard.handleInputKeyDown(event)
    })
    form.addEventListener('submit', event => {
        if (guard.shouldIgnoreSubmit()) {
            event.preventDefault()
            event.stopImmediatePropagation()
        }
    }, true)
    return guard
}
