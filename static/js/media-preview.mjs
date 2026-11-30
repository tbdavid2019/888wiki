const VIDEO_EXTENSIONS = new Set(['mp4', 'm4v', 'webm', 'ogv', 'mov', 'm3u8'])
const AUDIO_EXTENSIONS = new Set(['mp3', 'm4a', 'aac', 'wav', 'oga', 'ogg', 'flac', 'opus'])

const getHttpUrl = value => {
    try {
        const url = new URL(String(value || '').trim())
        return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
    } catch (error) {
        return null
    }
}

const isYouTubeHost = hostname => {
    const host = String(hostname || '').toLowerCase()
    return host === 'youtu.be'
        || host === 'youtube.com'
        || host.endsWith('.youtube.com')
        || host === 'youtube-nocookie.com'
        || host.endsWith('.youtube-nocookie.com')
}

export const getYouTubeVideoId = value => {
    const url = getHttpUrl(value)
    if (!url || !isYouTubeHost(url.hostname)) return null

    let videoId = ''
    if (url.hostname.toLowerCase() === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] || ''
    } else if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v') || ''
    } else {
        const pathParts = url.pathname.split('/').filter(Boolean)
        if (['embed', 'shorts', 'live'].includes(pathParts[0])) videoId = pathParts[1] || ''
    }

    return /^[A-Za-z0-9_-]{6,}$/.test(videoId) ? videoId : null
}

export const EMBED_PROVIDERS = [
    { kind: 'youtube', label: 'YouTube' },
    { kind: 'x', label: 'X (Twitter)' },
    { kind: 'codepen', label: 'CodePen' },
    { kind: 'spotify', label: 'Spotify' },
]

export const getProviderEmbed = value => {
    const url = getHttpUrl(value)
    if (!url || url.username || url.password || url.port) return null

    const youtubeId = getYouTubeVideoId(url.href)
    if (youtubeId) return {
        kind: 'youtube',
        url: `https://www.youtube.com/watch?v=${youtubeId}`,
        src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
    }

    const host = url.hostname.replace(/^(?:www|mobile)\./, '')
    if (host === 'x.com' || host === 'twitter.com') {
        const post = url.pathname.match(/^\/(i\/web|[A-Za-z0-9_]{1,15})\/status\/([0-9]{1,20})(?:\/(?:photo|video)\/[0-9]+)?\/?$/)
        if (!post) return null
        const [, author, id] = post
        return {
            kind: 'x',
            url: `https://x.com/${author}/status/${id}`,
            src: `https://platform.twitter.com/embed/Tweet.html?id=${id}&dnt=true`,
        }
    }

    if (host === 'codepen.io') {
        const pen = url.pathname.match(/^\/([A-Za-z0-9_-]+)\/(?:pen|full|details|embed(?:\/preview)?)\/([A-Za-z0-9_-]+)\/?$/)
        if (!pen) return null
        const [, author, id] = pen
        return {
            kind: 'codepen',
            url: `https://codepen.io/${author}/pen/${id}`,
            src: `https://codepen.io/${author}/embed/${id}?default-tab=result`,
        }
    }

    if (host === 'open.spotify.com') {
        const media = url.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|artist|playlist|episode|show)\/([A-Za-z0-9]{22})\/?$/)
        if (!media) return null
        const [, type, id] = media
        return {
            kind: 'spotify',
            url: `https://open.spotify.com/${type}/${id}`,
            src: `https://open.spotify.com/embed/${type}/${id}`,
        }
    }
    return null
}

const getFileExtension = url => {
    const lastPathPart = url.pathname.split('/').pop() || ''
    const dotIndex = lastPathPart.lastIndexOf('.')
    return dotIndex === -1 ? '' : lastPathPart.slice(dotIndex + 1).toLowerCase()
}

export const getMediaPreviewDescriptor = value => {
    const url = getHttpUrl(value)
    if (!url) return null

    const provider = getProviderEmbed(url.href)
    if (provider) return { kind: provider.kind, src: provider.src }

    const extension = getFileExtension(url)
    if (extension === 'pdf') return { kind: 'pdf', src: url.toString() }
    if (VIDEO_EXTENSIONS.has(extension)) return { kind: 'video', src: url.toString() }
    if (AUDIO_EXTENSIONS.has(extension)) return { kind: 'audio', src: url.toString() }
    return null
}

const getPreviewTitle = anchor => {
    const label = String(anchor?.textContent || '').trim()
    return label || 'Media preview'
}

const createMediaElement = (documentRef, descriptor, title) => {
    if (descriptor.kind !== 'video' && descriptor.kind !== 'audio') {
        const iframe = documentRef.createElement('iframe')
        iframe.src = descriptor.src
        iframe.title = title
        iframe.loading = 'lazy'
        iframe.referrerPolicy = 'strict-origin-when-cross-origin'
        if (descriptor.kind === 'youtube') {
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
            iframe.allowFullscreen = true
        }
        if (descriptor.kind === 'spotify') {
            iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
        }
        if (descriptor.kind === 'codepen') iframe.allowFullscreen = true
        return iframe
    }

    const media = documentRef.createElement(descriptor.kind)
    media.src = descriptor.src
    media.controls = true
    media.preload = 'metadata'
    if (descriptor.kind === 'video') media.playsInline = true
    return media
}

export const decorateMediaPreviews = (root, documentRef = typeof document === 'undefined' ? null : document) => {
    if (!root || !documentRef?.createElement) return 0

    let decoratedCount = 0
    root.querySelectorAll('a[href]').forEach(anchor => {
        if (anchor.closest('.media-preview')) return
        const descriptor = getMediaPreviewDescriptor(anchor.getAttribute('href'))
        if (!descriptor) return
        const paragraph = anchor.parentElement
        const standalone = paragraph?.tagName === 'P' && paragraph.children.length === 1
            && paragraph.textContent.trim() === anchor.textContent.trim()
        if (['x', 'codepen', 'spotify'].includes(descriptor.kind) && !standalone) return

        const title = getPreviewTitle(anchor)
        const wrapper = documentRef.createElement('figure')
        wrapper.className = `media-preview media-preview-${descriptor.kind}`
        wrapper.dataset.mediaPreview = descriptor.kind

        const media = createMediaElement(documentRef, descriptor, title)
        media.className = 'media-preview-player'
        media.setAttribute('aria-label', title)

        const caption = documentRef.createElement('figcaption')
        const fallbackLink = anchor.cloneNode(true)
        fallbackLink.classList.add('media-preview-fallback')
        caption.appendChild(fallbackLink)
        wrapper.appendChild(media)
        wrapper.appendChild(caption)
        const target = standalone ? paragraph : anchor
        target.replaceWith(wrapper)
        decoratedCount += 1
    })

    return decoratedCount
}
