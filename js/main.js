(() => {
  const qs = (sel, root) => (root || document).querySelector(sel)
  const qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel))

  const header = qs('[data-header]')
  const toggleBtn = qs('[data-nav-toggle]')
  const mobileMenu = qs('[data-mobile-menu]')

  const setHeaderState = () => {
    if (!header) return
    const scrolled = window.scrollY > 8
    header.classList.toggle('is-scrolled', scrolled)
  }

  const openMenu = () => {
    if (!toggleBtn || !mobileMenu) return
    mobileMenu.hidden = false
    mobileMenu.setAttribute('aria-hidden', 'false')
    toggleBtn.setAttribute('aria-expanded', 'true')
    toggleBtn.setAttribute('aria-label', 'Zamknij menu')
    document.body.classList.add('menu-open')

    const firstFocusable = mobileMenu.querySelector('a, button')
    if (firstFocusable instanceof HTMLElement) firstFocusable.focus()
  }

  const closeMenu = () => {
    if (!toggleBtn || !mobileMenu) return
    mobileMenu.hidden = true
    mobileMenu.setAttribute('aria-hidden', 'true')
    toggleBtn.setAttribute('aria-expanded', 'false')
    toggleBtn.setAttribute('aria-label', 'Otwórz menu')
    document.body.classList.remove('menu-open')

    if (mobileMenu.contains(document.activeElement)) toggleBtn.focus()
  }

  const toggleMenu = () => {
    if (!toggleBtn || !mobileMenu) return
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true'
    if (isOpen) closeMenu()
    else openMenu()
  }

  const setupNav = () => {
    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleMenu)
    }

    closeMenu()

    qsa('[data-mobile-link]').forEach((a) => {
      a.addEventListener('click', () => closeMenu())
    })

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu()
    })

    document.addEventListener('click', (e) => {
      const isOpen = toggleBtn?.getAttribute('aria-expanded') === 'true'
      if (!isOpen) return
      const target = e.target
      if (!(target instanceof Node)) return
      if (toggleBtn?.contains(target)) return
      if (mobileMenu?.contains(target)) return
      closeMenu()
    })

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980) closeMenu()
    })

    window.addEventListener('scroll', setHeaderState, { passive: true })
    setHeaderState()
  }

  const setupYear = () => {
    qsa('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear())
    })
  }

  const setupTheme = () => {
    const toggles = qsa('[data-theme-toggle]')
    if (!toggles.length) return

    const storageKey = 'holimedic-theme'
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    const stored = window.localStorage ? window.localStorage.getItem(storageKey) : null
    let theme = stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light'

    const syncToggles = () => {
      const isDark = document.body.getAttribute('data-theme') === 'dark'
      toggles.forEach((btn) => {
        btn.setAttribute('aria-pressed', isDark ? 'true' : 'false')
        btn.setAttribute('aria-label', isDark ? 'Włącz tryb jasny' : 'Włącz tryb ciemny')
      })
    }

    const applyTheme = (next) => {
      if (next === 'dark') document.body.setAttribute('data-theme', 'dark')
      else document.body.removeAttribute('data-theme')
      syncToggles()
    }

    const toggle = () => {
      const isDark = document.body.getAttribute('data-theme') === 'dark'
      const next = isDark ? 'light' : 'dark'
      if (window.localStorage) window.localStorage.setItem(storageKey, next)
      theme = next
      applyTheme(next)
    }

    toggles.forEach((btn) => btn.addEventListener('click', toggle))
    applyTheme(theme)
  }

  const setupSmoothAnchors = () => {
    qsa('a[data-smooth], a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href') || ''
        if (!href.startsWith('#')) return
        const target = qs(href)
        if (!target) return
        e.preventDefault()
        closeMenu()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    })
  }

  const setupReveal = () => {
    const items = qsa('.reveal')
    if (!items.length) return

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          io.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    )

    items.forEach((el) => io.observe(el))
  }

  const setupMailtoForm = () => {
    const form = qs('[data-mailto-form]')
    if (!form) return

    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const fd = new FormData(form)
      const name = String(fd.get('name') || '').trim()
      const phone = String(fd.get('phone') || '').trim()
      const email = String(fd.get('email') || '').trim()
      const message = String(fd.get('message') || '').trim()

      const subject = encodeURIComponent('Zapytanie — HoliMedic Sp. z o.o.')
      const body = encodeURIComponent(
        `Imię: ${name}\nTelefon: ${phone}\nEmail: ${email}\n\nWiadomość:\n${message}`
      )

      window.location.href = `mailto:holimedic.biuro@wp.pl?subject=${subject}&body=${body}`
    })
  }

  const setupGallery = () => {
    const items = qsa('[data-gallery-item]')
    const lightbox = qs('[data-lightbox]')
    const img = qs('[data-lightbox-img]')
    const caption = qs('[data-lightbox-caption]')
    const prevBtn = qs('[data-lightbox-prev]')
    const nextBtn = qs('[data-lightbox-next]')
    const closeEls = qsa('[data-lightbox-close]')

    if (!items.length || !lightbox || !img || !caption || !prevBtn || !nextBtn) return

    let index = 0
    let lastFocus = null

    const open = (nextIndex) => {
      index = (nextIndex + items.length) % items.length
      const el = items[index]
      lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const src = el.getAttribute('data-src') || ''
      const alt = el.getAttribute('data-alt') || ''
      img.src = src
      img.alt = alt
      caption.textContent = alt
      lightbox.hidden = false
      lightbox.setAttribute('aria-hidden', 'false')
      document.body.classList.add('lb-open')
      closeMenu()
      nextBtn.focus()
    }

    const close = () => {
      lightbox.hidden = true
      lightbox.setAttribute('aria-hidden', 'true')
      document.body.classList.remove('lb-open')
      img.removeAttribute('src')
      img.alt = ''
      caption.textContent = ''
      if (lastFocus) lastFocus.focus()
    }

    const prev = () => open(index - 1)
    const next = () => open(index + 1)

    items.forEach((el, i) => {
      el.addEventListener('click', () => open(i))
    })

    prevBtn.addEventListener('click', prev)
    nextBtn.addEventListener('click', next)
    closeEls.forEach((el) => el.addEventListener('click', close))

    window.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    })
  }

  const setupDisabledLinks = () => {
    qsa('a.social-link[href="#"]').forEach((a) => {
      a.addEventListener('click', (e) => e.preventDefault())
    })
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupTheme()
    setupNav()
    setupYear()
    setupSmoothAnchors()
    setupReveal()
    setupMailtoForm()
    setupGallery()
    setupDisabledLinks()
  })
})()
