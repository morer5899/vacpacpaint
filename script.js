;(function fixBaseUrlAndCleanIndex() {
  // 1) Remove trailing "index.html" without reloading
  var path = location.pathname
  if (/\/index\.html$/i.test(path)) {
    var clean = path.replace(/index\.html$/i, "")
    history.replaceState(null, "", clean + location.search + location.hash)
  }

  // 2) Only treat "/test" as a base when the first segment is exactly "test"
  var segments = path.split("/").filter(Boolean)
  var basePrefix = segments[0] && segments[0].toLowerCase() === "test" ? "/test" : ""

  // If not under /test, do nothing (keeps local root like /about/about.html intact)
  if (!basePrefix) return

  // Helper to prefix values like "/products/..." -> "/test/products/..." (skip if already prefixed)
  function withBase(val) {
    return val && val.startsWith("/") && !val.startsWith(basePrefix + "/") ? basePrefix + val : val
  }

  // Rewrite absolute links and asset paths immediately
  document.querySelectorAll('a[href^="/"]').forEach((a) => {
    var href = a.getAttribute("href")
    a.setAttribute("href", withBase(href))
  })

  document.querySelectorAll('img[src^="/"], source[src^="/"], link[href^="/"], script[src^="/"]').forEach((el) => {
    var attr = el.tagName === "LINK" ? "href" : "src"
    var val = el.getAttribute(attr)
    if (val) el.setAttribute(attr, withBase(val))
  })
})()

// =============================================
// MAIN INITIALIZATION
// =============================================

document.addEventListener("DOMContentLoaded", () => {
  initializeAllFunctions()
})

function initializeAllFunctions() {
  // Mobile Navigation
  initializeMobileMenu()

  // Header Effects
  initializeHeaderEffects()

  // Navigation Management
  initializeNavigation()

  // FAQ Accordion
  initializeFAQAccordion()

  // Contact Form
  initializeContactForm()

  // Product Interactions
  initializeProductInteractions()

  // Sliders
  initializeHeroSlider()
  initializeProductSlider()
  initializeProductSpotlightSlider()
  initializeVideoSpotlightSlider()

  // Animations
  initializeCounterAnimation()
  initializeHeroAnimation()

  // Error Handling
  initializeErrorHandling()
}

// =============================================
// MOBILE MENU FUNCTIONALITY
// =============================================

function initializeMobileMenu() {
  const mobileMenuBtn = document.querySelector(".mobile-menu-btn")
  const navMenu = document.querySelector(".nav-menu")
  const mobileCloseBtn = document.querySelector(".mobile-close-btn")

  function toggleMobileMenu() {
    navMenu?.classList.toggle("active")
    document.body.style.overflow = navMenu?.classList.contains("active") ? "hidden" : ""

    if (mobileCloseBtn) {
      mobileCloseBtn.style.display = navMenu?.classList.contains("active") ? "block" : "none"
    }
  }

  mobileMenuBtn?.addEventListener("click", toggleMobileMenu)
  mobileCloseBtn?.addEventListener("click", toggleMobileMenu)

  // Close mobile menu when clicking on links
  document.querySelectorAll(".nav-link, .mobile-top-item").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth <= 768) {
        toggleMobileMenu()
      }
    })
  })

  // Close menu on resize to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && navMenu?.classList.contains("active")) {
      toggleMobileMenu()
    }
  })
}

// =============================================
// HEADER EFFECTS
// =============================================

function initializeHeaderEffects() {
  const header = document.getElementById("header")

  if (!header) return

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled")
    } else {
      header.classList.remove("scrolled")
    }
  })
}

// =============================================
// NAVIGATION MANAGEMENT
// =============================================

function initializeNavigation() {
  setActiveNavLink()
  initializeSmoothScrolling()
}

function setActiveNavLink() {
  const navLinks = document.querySelectorAll(".nav-link")
  const currentPath = window.location.pathname

  navLinks.forEach((link) => {
    link.classList.remove("active")

    const linkPath = link.getAttribute("href")

    if (linkPath === currentPath || (currentPath === "/" && linkPath === "/")) {
      link.classList.add("active")
    } else if (currentPath.includes("/products/") && linkPath.includes("products")) {
      link.classList.add("active")
    } else if (currentPath.includes(linkPath) && linkPath !== "/" && linkPath !== "#") {
      link.classList.add("active")
    }
  })
}

function initializeSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href")

      if (targetId === "#" || !targetId.startsWith("#")) return

      e.preventDefault()
      const targetElement = document.querySelector(targetId)

      if (targetElement) {
        const headerHeight = document.getElementById("header")?.offsetHeight || 100
        const targetPosition = targetElement.offsetTop - headerHeight

        window.scrollTo({
          top: targetPosition,
          behavior: "smooth",
        })

        // Close mobile menu if open
        if (window.innerWidth <= 768) {
          const navMenu = document.querySelector(".nav-menu")
          if (navMenu?.classList.contains("active")) {
            navMenu.classList.remove("active")
            document.body.style.overflow = ""
          }
        }

        history.pushState(null, null, targetId)
      }
    })
  })
}

// =============================================
// FAQ ACCORDION
// =============================================

function initializeFAQAccordion() {
  document.querySelectorAll(".faq-question").forEach((question) => {
    question.addEventListener("click", () => {
      const item = question.parentElement
      const isActive = item.classList.contains("active")

      // Close all other FAQ items
      document.querySelectorAll(".faq-item").forEach((faqItem) => {
        faqItem.classList.remove("active")
      })

      // Open clicked item if it wasn't active
      if (!isActive) {
        item.classList.add("active")
      }
    })
  })
}

// =============================================
// CONTACT FORM
// =============================================

function initializeContactForm() {
  const contactForm = document.getElementById("contactForm")

  if (!contactForm) return

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault()

    const name = document.getElementById("name").value.trim()
    const email = document.getElementById("email").value.trim()
    const subject = document.getElementById("subject").value.trim()
    const message = document.getElementById("message").value.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!name || !email || !subject || !message) {
      showNotification("Please fill in all required fields.", "error")
      return
    }

    if (!emailRegex.test(email)) {
      showNotification("Please enter a valid email address.", "error")
      return
    }

    // Simulate form submission
    const submitBtn = this.querySelector('button[type="submit"]')
    const originalText = submitBtn.textContent

    submitBtn.textContent = "Sending..."
    submitBtn.disabled = true

    setTimeout(() => {
      showNotification("Thank you for your message! We will get back to you soon.", "success")
      this.reset()
      submitBtn.textContent = originalText
      submitBtn.disabled = false
    }, 1500)
  })
}

// =============================================
// NOTIFICATION SYSTEM
// =============================================

function showNotification(message, type = "info") {
  const existingNotification = document.querySelector(".notification")
  if (existingNotification) {
    existingNotification.remove()
  }

  const notification = document.createElement("div")
  notification.className = `notification ${type}`
  notification.textContent = message

  if (!document.querySelector("#notification-styles")) {
    const styles = document.createElement("style")
    styles.id = "notification-styles"
    styles.textContent = `
      .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
      }
      .notification.success { background: #4CAF50; }
      .notification.error { background: #f44336; }
      .notification.info { background: #2196F3; }
      .notification.show { transform: translateX(0); }
    `
    document.head.appendChild(styles)
  }

  document.body.appendChild(notification)

  setTimeout(() => notification.classList.add("show"), 100)

  setTimeout(() => {
    notification.classList.remove("show")
    setTimeout(() => notification.remove(), 300)
  }, 5000)
}

// =============================================
// PRODUCT INTERACTIONS
// =============================================

function initializeProductInteractions() {
  // Product Image Thumbnail Switching
  const thumbnails = document.querySelectorAll(".product-thumbnail")
  const mainImage = document.getElementById("mainImage")

  if (thumbnails.length > 0 && mainImage) {
    thumbnails.forEach((thumbnail) => {
      thumbnail.addEventListener("click", function () {
        thumbnails.forEach((t) => t.classList.remove("active"))
        this.classList.add("active")
        mainImage.src = this.getAttribute("data-image")
      })
    })
  }

  // Tab Switching
  const tabButtons = document.querySelectorAll(".tab-button")
  const tabContents = document.querySelectorAll(".tab-content")

  if (tabButtons.length > 0) {
    tabButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const tabId = this.getAttribute("data-tab")

        tabButtons.forEach((btn) => btn.classList.remove("active"))
        tabContents.forEach((content) => content.classList.remove("active"))

        this.classList.add("active")
        document.getElementById(tabId)?.classList.add("active")
      })
    })
  }
}

// =============================================
// HERO SLIDER
// =============================================

function initializeHeroSlider() {
  const heroSlider = document.querySelector(".hero-slider")
  const heroSliderNav = document.querySelector(".hero-slider-nav")

  if (!heroSlider) return

  const heroSlidesData = [
    {
      type: "video",
      src: "./assets/video3.mp4",
      title: "Professional Painting",
    },
    {
      type: "image",
      src: "./assets/hero.png",
      title: "Premium Rust Remover",
    },
    {
      type: "image",
      src: "./assets/paint.png",
      title: "Creative Applications",
    },
  ]

  // Clear existing slides
  heroSlider.innerHTML = ""
  heroSliderNav.innerHTML = ""

  // Add CSS for full video visibility
  if (!document.querySelector("#hero-video-fix")) {
    const style = document.createElement("style")
    style.id = "hero-video-fix"
    style.textContent = `
      .hero-slide video {
        width: 100% !important;
        height: 100% !important;
        object-fit: cover !important;
        object-position: center center !important;
        display: block !important;
      }
      .hero-slider {
        height: 100vh !important;
        min-height: 100vh !important;
      }
      .hero-slide {
        height: 100% !important;
      }
    `
    document.head.appendChild(style)
  }

  heroSlidesData.forEach((slideData, index) => {
    const slide = document.createElement("div")
    slide.className = `hero-slide ${index === 0 ? "active" : ""}`
    slide.style.position = "absolute"
    slide.style.top = "0"
    slide.style.left = "0"
    slide.style.width = "100%"
    slide.style.height = "100%"
    slide.style.overflow = "hidden"

    if (slideData.type === "video") {
      const videoContainer = document.createElement("div")
      videoContainer.style.position = "absolute"
      videoContainer.style.top = "0"
      videoContainer.style.left = "0"
      videoContainer.style.width = "100%"
      videoContainer.style.height = "100%"
      videoContainer.style.overflow = "hidden"

      const video = document.createElement("video")
      video.style.width = "100%"
      video.style.height = "100%"
      video.style.objectFit = "cover"
      video.style.objectPosition = "center"
      video.style.display = "block"
      video.src = slideData.src
      video.autoplay = true
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.setAttribute("playsinline", "true")
      video.setAttribute("webkit-playsinline", "true")

      videoContainer.appendChild(video)
      slide.appendChild(videoContainer)
    } else {
      const img = document.createElement("img")
      img.src = slideData.src
      img.alt = slideData.title
      img.style.width = "100%"
      img.style.height = "100%"
      img.style.objectFit = "cover"
      img.style.objectPosition = "center"
      img.style.display = "block"
      slide.appendChild(img)
    }

    const overlay = document.createElement("div")
    overlay.style.position = "absolute"
    overlay.style.top = "0"
    overlay.style.left = "0"
    overlay.style.width = "100%"
    overlay.style.height = "100%"
    overlay.style.background = "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4))"
    overlay.style.zIndex = "1"
    slide.appendChild(overlay)

    heroSlider.appendChild(slide)

    const dot = document.createElement("div")
    dot.className = `hero-slider-dot ${index === 0 ? "active" : ""}`
    dot.addEventListener("click", () => goToHeroSlide(index))
    heroSliderNav.appendChild(dot)
  })

  const heroSlides = document.querySelectorAll(".hero-slide")
  const heroDots = document.querySelectorAll(".hero-slider-dot")
  const heroPrevBtn = document.querySelector(".hero-slider-arrow.prev")
  const heroNextBtn = document.querySelector(".hero-slider-arrow.next")

  let currentHeroSlide = 0
  let heroSlideInterval
  const heroSlideCount = heroSlides.length

  function goToHeroSlide(slideIndex) {
    if (slideIndex < 0) slideIndex = heroSlideCount - 1
    if (slideIndex >= heroSlideCount) slideIndex = 0

    heroSlides.forEach((slide) => slide.classList.remove("active"))
    heroSlides[slideIndex].classList.add("active")

    heroDots.forEach((dot) => dot.classList.remove("active"))
    heroDots[slideIndex].classList.add("active")

    currentHeroSlide = slideIndex
    resetHeroSliderTimer()
  }

  function resetHeroSliderTimer() {
    clearInterval(heroSlideInterval)
    heroSlideInterval = setInterval(() => {
      goToHeroSlide(currentHeroSlide + 1)
    }, 30000)
  }

  heroPrevBtn?.addEventListener("click", () => goToHeroSlide(currentHeroSlide - 1))
  heroNextBtn?.addEventListener("click", () => goToHeroSlide(currentHeroSlide + 1))

  resetHeroSliderTimer()

  heroSlider.addEventListener("mouseenter", () => clearInterval(heroSlideInterval))
  heroSlider.addEventListener("mouseleave", () => resetHeroSliderTimer())

  const videoElement = heroSlider.querySelector("video")
  if (videoElement) {
    videoElement.addEventListener("loadeddata", function () {
      this.style.width = "100%"
      this.style.height = "100%"
      this.style.objectFit = "cover"
    })

    videoElement.addEventListener("error", () => {
      console.error("Error loading video")
    })

    videoElement.addEventListener("canplay", function () {
      this.style.width = "100%"
      this.style.height = "100%"
    })
  }

  const heroSection = document.querySelector(".hero")
  if (heroSection) {
    heroSection.style.minHeight = "100vh"
    heroSection.style.height = "100vh"
  }
}

// =============================================
// PRODUCT SLIDER
// =============================================

function initializeProductSlider() {
  const slider = document.querySelector(".product-slider")
  const slides = document.querySelectorAll(".product-slide")
  const dots = document.querySelectorAll(".slider-dot")
  const prevBtn = document.querySelector(".slider-arrow.prev")
  const nextBtn = document.querySelector(".slider-arrow.next")

  if (!slider || slides.length === 0) return

  let currentSlide = 0
  const slideCount = slides.length

  function goToSlide(slideIndex) {
    if (slideIndex < 0) slideIndex = slideCount - 1
    if (slideIndex >= slideCount) slideIndex = 0

    slider.style.transform = `translateX(-${slideIndex * 100}%)`

    dots.forEach((dot) => dot.classList.remove("active"))
    dots[slideIndex]?.classList.add("active")

    currentSlide = slideIndex
  }

  prevBtn?.addEventListener("click", () => goToSlide(currentSlide - 1))
  nextBtn?.addEventListener("click", () => goToSlide(currentSlide + 1))

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => goToSlide(index))
  })
}

// =============================================
// PRODUCT SPOTLIGHT SLIDER
// =============================================

function initializeProductSpotlightSlider() {
  const slider = document.querySelector(".product-spotlight .spotlight-slider")
  const slides = document.querySelectorAll(".product-spotlight .spotlight-slide")
  const prevBtn = document.querySelector(".product-spotlight .spotlight-arrow.prev")
  const nextBtn = document.querySelector(".product-spotlight .spotlight-arrow.next")
  const dotsContainer = document.querySelector(".product-spotlight .spotlight-dots")

  if (!slider || slides.length === 0) return

  let currentSlide = 0
  const slideCount = slides.length
  let cardsPerView = 4
  let isTransitioning = false
  let resizeTimeout

  function cloneSlides() {
    for (let i = 0; i < cardsPerView; i++) {
      const clone = slides[i].cloneNode(true)
      slider.appendChild(clone)
    }

    for (let i = slideCount - cardsPerView; i < slideCount; i++) {
      const clone = slides[i].cloneNode(true)
      slider.insertBefore(clone, slider.firstChild)
    }

    const allSlides = document.querySelectorAll(".product-spotlight .spotlight-slide")
    currentSlide = cardsPerView
    slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`

    return allSlides
  }

  function updateCardsPerView() {
    if (window.innerWidth <= 768) {
      cardsPerView = 1
    } else if (window.innerWidth <= 900) {
      cardsPerView = 2
    } else if (window.innerWidth <= 1200) {
      cardsPerView = 3
    } else {
      cardsPerView = 4
    }

    const slideWidth = 100 / cardsPerView
    const allSlides = document.querySelectorAll(".product-spotlight .spotlight-slide")
    allSlides.forEach((slide) => {
      slide.style.flex = `0 0 ${slideWidth}%`
      slide.style.minWidth = `${slideWidth}%`
    })

    return allSlides
  }

  function createDots() {
    dotsContainer.innerHTML = ""
    const dotCount = slideCount

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement("div")
      dot.className = `spotlight-dot ${i === 0 ? "active" : ""}`
      dot.addEventListener("click", () => goToSlide(i + cardsPerView, true))
      dotsContainer.appendChild(dot)
    }
  }

  function goToSlide(slideIndex, fromDot = false) {
    if (isTransitioning) return

    isTransitioning = true

    const allSlides = document.querySelectorAll(".product-spotlight .spotlight-slide")
    const totalSlides = allSlides.length

    let targetIndex = slideIndex

    if (slideIndex < cardsPerView) {
      targetIndex = totalSlides - 2 * cardsPerView + slideIndex
    } else if (slideIndex >= totalSlides - cardsPerView) {
      targetIndex = cardsPerView + (slideIndex - (totalSlides - cardsPerView))
    }

    slider.style.transition = "transform 0.5s ease"
    slider.style.transform = `translateX(-${slideIndex * (100 / cardsPerView)}%)`

    if (!fromDot) {
      const dots = document.querySelectorAll(".product-spotlight .spotlight-dot")
      dots.forEach((dot) => dot.classList.remove("active"))

      let dotIndex = slideIndex - cardsPerView
      if (dotIndex < 0) dotIndex = slideCount - 1
      if (dotIndex >= slideCount) dotIndex = 0

      if (dots[dotIndex]) {
        dots[dotIndex].classList.add("active")
      }
    }

    for (let i = slideIndex; i < slideIndex + cardsPerView; i++) {
      if (allSlides[i]) {
        const card = allSlides[i].querySelector(".spotlight-card")
        if (card) {
          card.style.animationDelay = `${(i - slideIndex) * 0.1}s`
          card.style.animation = "cardSlideIn 0.6s forwards"
        }
      }
    }

    currentSlide = slideIndex

    setTimeout(() => {
      isTransitioning = false

      if (currentSlide < cardsPerView) {
        slider.style.transition = "none"
        currentSlide = totalSlides - 2 * cardsPerView
        slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`
      } else if (currentSlide >= totalSlides - cardsPerView) {
        slider.style.transition = "none"
        currentSlide = cardsPerView
        slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`
      }
    }, 500)
  }

  prevBtn?.addEventListener("click", () => {
    if (!isTransitioning) {
      goToSlide(currentSlide - 1)
    }
  })

  nextBtn?.addEventListener("click", () => {
    if (!isTransitioning) {
      goToSlide(currentSlide + 1)
    }
  })

  let slideInterval = setInterval(() => {
    if (!isTransitioning) {
      goToSlide(currentSlide + 1)
    }
  }, 5000)

  slider.addEventListener("mouseenter", () => {
    clearInterval(slideInterval)
  })

  slider.addEventListener("mouseleave", () => {
    slideInterval = setInterval(() => {
      if (!isTransitioning) {
        goToSlide(currentSlide + 1)
      }
    }, 5000)
  })

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && !isTransitioning) {
      goToSlide(currentSlide - 1)
    } else if (e.key === "ArrowRight" && !isTransitioning) {
      goToSlide(currentSlide + 1)
    }
  })

  function handleResize() {
    const allSlides = document.querySelectorAll(".product-spotlight .spotlight-slide")
    for (let i = slideCount; i < allSlides.length; i++) {
      if (allSlides[i]) {
        allSlides[i].remove()
      }
    }

    currentSlide = 0
    updateCardsPerView()
    const newSlides = cloneSlides()
    createDots()
    goToSlide(cardsPerView)
  }

  const allSlides = updateCardsPerView()
  cloneSlides()
  createDots()

  setTimeout(() => {
    goToSlide(cardsPerView)
  }, 100)

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout)
    resizeTimeout = setTimeout(handleResize, 250)
  })
}

// =============================================
// VIDEO SPOTLIGHT SLIDER (FIXED)
// =============================================

function initializeVideoSpotlightSlider() {
  const slider = document.querySelector(".video-spotlight .spotlight-slider")
  const slides = document.querySelectorAll(".video-spotlight .spotlight-slide")
  const prevBtn = document.querySelector(".video-spotlight .spotlight-arrow.prev")
  const nextBtn = document.querySelector(".video-spotlight .spotlight-arrow.next")
  const dotsContainer = document.querySelector(".video-spotlight .spotlight-dots")
  const videoModal = document.getElementById("videoModal")
  const modalVideo = document.getElementById("modalVideo")
  const closeModal = document.querySelector(".close-modal")

  if (!slider || slides.length === 0) return

  let currentSlide = 0
  const slideCount = slides.length
  let cardsPerView = 3 // Default number of videos visible
  let isTransitioning = false // Flag to prevent rapid clicking
  let resizeTimeout
  let slideInterval

  // Clone slides for infinite effect
  function cloneSlides() {
    // Clone first few slides and append to end
    for (let i = 0; i < cardsPerView; i++) {
      const clone = slides[i].cloneNode(true)
      slider.appendChild(clone)
    }

    // Clone last few slides and prepend to beginning
    for (let i = slideCount - cardsPerView; i < slideCount; i++) {
      const clone = slides[i].cloneNode(true)
      slider.insertBefore(clone, slider.firstChild)
    }

    // Update slides reference to include clones
    const allSlides = document.querySelectorAll(".video-spotlight .spotlight-slide")

    // Set initial position to show the first original slide
    currentSlide = cardsPerView
    slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`

    return allSlides
  }

  // Function to update cards per view based on screen size
  function updateCardsPerView() {
    if (window.innerWidth <= 768) {
      cardsPerView = 1
    } else if (window.innerWidth <= 1024) {
      cardsPerView = 2
    } else {
      cardsPerView = 3
    }

    // Update slide width based on cards per view
    const slideWidth = 100 / cardsPerView
    const allSlides = document.querySelectorAll(".video-spotlight .spotlight-slide")
    allSlides.forEach((slide) => {
      slide.style.flex = `0 0 ${slideWidth}%`
      slide.style.minWidth = `${slideWidth}%`
    })

    return allSlides
  }

  // Create dots
  function createDots() {
    dotsContainer.innerHTML = ""
    const dotCount = slideCount

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement("div")
      dot.className = `spotlight-dot ${i === 0 ? "active" : ""}`
      dot.addEventListener("click", () => goToSlide(i + cardsPerView, true))
      dotsContainer.appendChild(dot)
    }
  }

  function goToSlide(slideIndex, fromDot = false) {
    if (isTransitioning) return

    isTransitioning = true

    const allSlides = document.querySelectorAll(".video-spotlight .spotlight-slide")
    const totalSlides = allSlides.length

    // Calculate the actual slide index considering clones
    let targetIndex = slideIndex

    // If we're at the beginning (clones) and going backward
    if (slideIndex < cardsPerView) {
      targetIndex = totalSlides - 2 * cardsPerView + slideIndex
    }
    // If we're at the end (clones) and going forward
    else if (slideIndex >= totalSlides - cardsPerView) {
      targetIndex = cardsPerView + (slideIndex - (totalSlides - cardsPerView))
    }

    // Update slider position
    slider.style.transition = "transform 0.5s ease"
    slider.style.transform = `translateX(-${slideIndex * (100 / cardsPerView)}%)`

    // Update active dot (only if not from dot click to avoid loop)
    if (!fromDot) {
      const dots = document.querySelectorAll(".video-spotlight .spotlight-dot")
      dots.forEach((dot) => dot.classList.remove("active"))

      let dotIndex = slideIndex - cardsPerView
      if (dotIndex < 0) dotIndex = slideCount - 1
      if (dotIndex >= slideCount) dotIndex = 0

      if (dots[dotIndex]) {
        dots[dotIndex].classList.add("active")
      }
    }

    // Animate cards on slide change
    for (let i = slideIndex; i < slideIndex + cardsPerView; i++) {
      if (allSlides[i]) {
        const card = allSlides[i].querySelector(".spotlight-card")
        if (card) {
          card.style.animationDelay = `${(i - slideIndex) * 0.1}s`
          card.style.animation = "cardSlideIn 0.6s forwards"
        }
      }
    }

    currentSlide = slideIndex

    // Reset transition flag after animation completes
    setTimeout(() => {
      isTransitioning = false

      // Check if we need to jump to the other end for infinite effect
      if (currentSlide < cardsPerView) {
        // We're at the beginning clones, jump to the end
        slider.style.transition = "none"
        currentSlide = totalSlides - 2 * cardsPerView
        slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`
      } else if (currentSlide >= totalSlides - cardsPerView) {
        // We're at the end clones, jump to the beginning
        slider.style.transition = "none"
        currentSlide = cardsPerView
        slider.style.transform = `translateX(-${currentSlide * (100 / cardsPerView)}%)`
      }
    }, 500)
  }

  // Event listeners for arrows
  prevBtn?.addEventListener("click", () => {
    if (!isTransitioning) {
      goToSlide(currentSlide - 1)
    }
  })

  nextBtn?.addEventListener("click", () => {
    if (!isTransitioning) {
      goToSlide(currentSlide + 1)
    }
  })

  // Auto-slide functionality
  function startAutoSlide() {
    slideInterval = setInterval(() => {
      if (!isTransitioning) {
        goToSlide(currentSlide + 1)
      }
    }, 5000)
  }

  // Pause auto-slide on hover
  const sliderContainer = document.querySelector(".video-spotlight .spotlight-slider-container")
  if (sliderContainer) {
    sliderContainer.addEventListener("mouseenter", () => {
      clearInterval(slideInterval)
    })

    sliderContainer.addEventListener("mouseleave", () => {
      startAutoSlide()
    })
  }

  // Keyboard navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && !isTransitioning) {
      goToSlide(currentSlide - 1)
    } else if (e.key === "ArrowRight" && !isTransitioning) {
      goToSlide(currentSlide + 1)
    }
  })

  // Video modal functionality
  function openVideoModal(videoSrc) {
    if (modalVideo && videoModal) {
      modalVideo.src = videoSrc
      videoModal.style.display = "flex"
      document.body.style.overflow = "hidden"
      modalVideo.play().catch((e) => console.log("Autoplay prevented:", e))
    }
  }

  function closeVideoModal() {
    if (modalVideo && videoModal) {
      videoModal.style.display = "none"
      modalVideo.pause()
      modalVideo.currentTime = 0
      document.body.style.overflow = ""
    }
  }

  // Add event listeners to watch video buttons
  document.querySelectorAll(".video-spotlight .watch-video").forEach((btn) => {
    btn.addEventListener("click", () => {
      const videoSrc = btn.getAttribute("data-video")
      openVideoModal(videoSrc)
    })
  })

  // Add event listeners to play buttons on video thumbnails
  document.querySelectorAll(".video-spotlight .video-play-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const videoCard = e.target.closest(".spotlight-card")
      const watchBtn = videoCard.querySelector(".watch-video")
      const videoSrc = watchBtn.getAttribute("data-video")
      openVideoModal(videoSrc)
    })
  })

  // Close modal when clicking the X
  closeModal?.addEventListener("click", closeVideoModal)

  // Close modal when clicking outside the video
  videoModal?.addEventListener("click", (e) => {
    if (e.target === videoModal) {
      closeVideoModal()
    }
  })

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && videoModal?.style.display === "flex") {
      closeVideoModal()
    }
  })

  // Window resize handler
  function handleResize() {
    // Remove all cloned slides
    const allSlides = document.querySelectorAll(".video-spotlight .spotlight-slide")
    for (let i = slideCount; i < allSlides.length; i++) {
      if (allSlides[i]) {
        allSlides[i].remove()
      }
    }

    // Reset to first slide
    currentSlide = 0

    // Update cards per view and reclone slides
    updateCardsPerView()
    const newSlides = cloneSlides()
    createDots()

    // Reset position
    goToSlide(cardsPerView)
  }

  // Initialize the slider
  const allSlides = updateCardsPerView()
  cloneSlides()
  createDots()

  // Use a slight delay to ensure DOM is fully updated
  setTimeout(() => {
    goToSlide(cardsPerView)
  }, 100)

  // Start auto-slide
  startAutoSlide()

  // Throttled resize handler
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout)
    resizeTimeout = setTimeout(handleResize, 250)
  })
}

// =============================================
// ANIMATIONS
// =============================================

function initializeCounterAnimation() {
  const aboutSection = document.getElementById("about")
  const statNumbers = document.querySelectorAll(".stat-number")

  if (!aboutSection || statNumbers.length === 0) return

  let hasAnimated = false

  function animateCounter(element, target, duration = 2000) {
    let start = 0
    const increment = target / (duration / 16)

    element.textContent = "0"

    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        element.textContent = target.toLocaleString() + "+"
        clearInterval(timer)
      } else {
        element.textContent = Math.floor(start).toLocaleString()
      }
    }, 16)
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true
          statNumbers.forEach((stat) => {
            const target = Number.parseInt(stat.getAttribute("data-target"))
            animateCounter(stat, target)
          })
        }
      })
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    },
  )

  observer.observe(aboutSection)
}

function initializeHeroAnimation() {
  const heroTitle = document.querySelector(".hero-title")
  const heroSubtitle = document.querySelector(".hero-subtitle")
  const heroBtn = document.querySelector(".hero .btn")

  if (!heroTitle) return
  ;[heroTitle, heroSubtitle, heroBtn].forEach((el) => {
    if (el) {
      el.style.opacity = "0"
      el.style.transform = "translateY(30px)"
      el.style.transition = "opacity 0.6s ease, transform 0.6s ease"
    }
  })

  heroTitle.style.opacity = "1"
  heroTitle.style.transform = "translateY(0)"

  setTimeout(() => {
    if (heroSubtitle) {
      heroSubtitle.style.opacity = "1"
      heroSubtitle.style.transform = "translateY(0)"
    }
  }, 300)

  setTimeout(() => {
    if (heroBtn) {
      heroBtn.style.opacity = "1"
      heroBtn.style.transform = "translateY(0)"
    }
  }, 600)
}

function animateOnScroll() {
  const cards = document.querySelectorAll(".category-product-card")

  cards.forEach((card) => {
    const cardTop = card.getBoundingClientRect().top
    const windowHeight = window.innerHeight

    if (cardTop < windowHeight - 100) {
      card.classList.add("animated")
    }
  })
}

// =============================================
// ERROR HANDLING
// =============================================

function initializeErrorHandling() {
  window.addEventListener(
    "error",
    (e) => {
      const target = e.target
      if (target.tagName === "IMG" || target.tagName === "VIDEO") {
        console.warn("Failed to load media:", target.src)
        target.style.display = "none"
      }
    },
    true,
  )
}

// =============================================
// WINDOW EVENT LISTENERS
// =============================================

window.addEventListener("load", () => {
  document.body.classList.add("loaded")
  animateOnScroll()
})

window.addEventListener("scroll", animateOnScroll)
