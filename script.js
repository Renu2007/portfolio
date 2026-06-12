/* ==========================================================================
   AI PORTFOLIO INTERACTIVITY CORE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initTypingEffect();
  initParticlesCanvas();
  initTopicModals();
  initCertLightbox();
  initProjectFilters();
  initContactForm();
});

/* ==========================================================================
   1. LIGHT / DARK THEME SYSTEM
   ========================================================================== */
function initTheme() {
  const themeToggle = document.getElementById("theme-toggle");
  const body = document.body;

  // Retrieve previous choice or default to light mode
  const savedTheme = localStorage.getItem("portfolio-theme") || "light-mode";
  body.className = savedTheme;
  updateThemeIcon(savedTheme);

  themeToggle.addEventListener("click", () => {
    if (body.classList.contains("light-mode")) {
      body.classList.replace("light-mode", "dark-mode");
      localStorage.setItem("portfolio-theme", "dark-mode");
      updateThemeIcon("dark-mode");
    } else {
      body.classList.replace("dark-mode", "light-mode");
      localStorage.setItem("portfolio-theme", "light-mode");
      updateThemeIcon("light-mode");
    }
  });

  function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector("i");
    if (theme === "dark-mode") {
      icon.className = "fa-solid fa-sun"; // Sun icon for dark mode (to toggle back)
    } else {
      icon.className = "fa-solid fa-moon"; // Moon icon for light mode (to toggle back)
    }
  }
}

/* ==========================================================================
   2. STICKY HEADER, MOBILE MENU & SCROLLSPY
   ========================================================================== */
function initNavigation() {
  const navbar = document.getElementById("navbar");
  const mobileToggle = document.getElementById("mobile-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section");

  // Add scroll class to navbar
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    scrollSpy();
  });

  // Mobile Menu Toggle
  mobileToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");
    const icon = mobileToggle.querySelector("i");
    if (navMenu.classList.contains("open")) {
      icon.className = "fa-solid fa-xmark";
    } else {
      icon.className = "fa-solid fa-bars-staggered";
    }
  });

  // Close Mobile Menu on link clicks
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      mobileToggle.querySelector("i").className = "fa-solid fa-bars-staggered";
    });
  });

  // Scrollspy logic
  function scrollSpy() {
    let currentSectionId = "home";
    const scrollPosition = window.scrollY + 120; // offset for navbar height

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSectionId = sec.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentSectionId}`) {
        link.classList.add("active");
      }
    });
  }
}

/* ==========================================================================
   3. AUTO-TYPING HEADLINE TEXT ANIMATION
   ========================================================================== */
function initTypingEffect() {
  const target = document.getElementById("typing-target");
  const words = [
    "Artificial Intelligence.",
    "Machine Learning.",
    "Software Development.",
    "Data Science Foundations."
  ];
  
  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function type() {
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
      target.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // faster deleting
    } else {
      target.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 120; // natural typing speed
    }

    if (!isDeleting && charIndex === currentWord.length) {
      // Pause at full word
      typingSpeed = 1500;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      // Move to next word
      wordIndex = (wordIndex + 1) % words.length;
      typingSpeed = 300; // pause before typing next
    }

    setTimeout(type, typingSpeed);
  }

  // Launch typing loop if target exists
  if (target) {
    type();
  }
}

/* ==========================================================================
   4. NEURAL NETWORK CANVAS ANIMATION (Particles Engine)
   ========================================================================== */
function initParticlesCanvas() {
  const canvas = document.getElementById("canvas-particles");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let particlesArray = [];
  const numberOfParticles = 75;

  // Track Mouse movement
  let mouse = {
    x: null,
    y: null,
    radius: 120 // attraction/repulsion radius
  };

  // Enable mouse position logging on hero section hover
  const heroSection = document.getElementById("home");
  
  heroSection.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  heroSection.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Resize canvas
  function resizeCanvas() {
    canvas.width = heroSection.offsetWidth;
    canvas.height = heroSection.offsetHeight;
    initParticles();
  }
  
  window.addEventListener("resize", resizeCanvas);
  
  // Set dimensions initially
  canvas.width = heroSection.offsetWidth;
  canvas.height = heroSection.offsetHeight;

  // Particle Blueprint
  class Particle {
    constructor(x, y, directionX, directionY, size, color) {
      this.x = x;
      this.y = y;
      this.directionX = directionX;
      this.directionY = directionY;
      this.size = size;
      this.color = color;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
      ctx.fillStyle = this.color;
      ctx.fill();
    }

    update() {
      // Check boundaries - bounce
      if (this.x > canvas.width || this.x < 0) {
        this.directionX = -this.directionX;
      }
      if (this.y > canvas.height || this.y < 0) {
        this.directionY = -this.directionY;
      }

      // Physics interactions with mouse
      if (mouse.x !== null && mouse.y !== null) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < mouse.radius) {
          // Push particles slightly away or pull (we will push away for interactive feel)
          let forceDirectionX = dx / distance;
          let forceDirectionY = dy / distance;
          let force = (mouse.radius - distance) / mouse.radius;
          let directionX = forceDirectionX * force * 1.5;
          let directionY = forceDirectionY * force * 1.5;
          
          this.x -= directionX;
          this.y -= directionY;
        }
      }

      // Move particle
      this.x += this.directionX;
      this.y += this.directionY;
      
      this.draw();
    }
  }

  // Populate particle field
  function initParticles() {
    particlesArray = [];
    
    // Choose particle colors based on current active theme
    const isDark = document.body.classList.contains("dark-mode");
    const particleColor = isDark ? "rgba(96, 165, 250, 0.45)" : "rgba(37, 99, 235, 0.25)";

    for (let i = 0; i < numberOfParticles; i++) {
      let size = Math.random() * 2.5 + 1.5;
      let x = Math.random() * (canvas.width - size * 2) + size;
      let y = Math.random() * (canvas.height - size * 2) + size;
      let directionX = (Math.random() * 0.4) - 0.2;
      let directionY = (Math.random() * 0.4) - 0.2;

      particlesArray.push(new Particle(x, y, directionX, directionY, size, particleColor));
    }
  }

  // Connect particles close to each other
  function connect() {
    const isDark = document.body.classList.contains("dark-mode");
    const maxDistance = 110;
    
    for (let a = 0; a < particlesArray.length; a++) {
      for (let b = a; b < particlesArray.length; b++) {
        let dx = particlesArray[a].x - particlesArray[b].x;
        let dy = particlesArray[a].y - particlesArray[b].y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDistance) {
          // Opacity decreases as distance increases
          let opacityValue = 1 - (distance / maxDistance);
          let lineColor = isDark 
            ? `rgba(96, 165, 250, ${opacityValue * 0.15})` 
            : `rgba(37, 99, 235, ${opacityValue * 0.12})`;

          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
          ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particlesArray.forEach(p => p.update());
    connect();
  }

  // Listen to theme changes to re-init particle colors
  document.getElementById("theme-toggle").addEventListener("click", () => {
    setTimeout(initParticles, 100);
  });

  // Launch Engine
  resizeCanvas();
  animate();
}

/* ==========================================================================
   5. AI TOPICS EXPANDABLE DETAILS MODAL
   ========================================================================== */
function initTopicModals() {
  const topicCards = document.querySelectorAll(".topic-card");
  const modal = document.getElementById("topic-modal");
  const closeBtn = document.getElementById("topic-modal-close");
  
  const modalTitle = document.getElementById("modal-topic-title");
  const modalDesc = document.getElementById("modal-topic-desc");
  const modalBullets = document.getElementById("modal-topic-bullets");
  const modalIconBox = document.getElementById("modal-icon-box");

  // Curriculum information Database
  const topicData = {
    ai: {
      title: "Artificial Intelligence",
      iconClass: "fa-solid fa-gears",
      desc: "Artificial Intelligence represents the umbrella discipline focused on constructing computers and software capable of mimicking human cognitive patterns. It encompasses knowledge representation, automated heuristics, planning algorithms, and problem-solving structures.",
      bullets: [
        "Informed & Uninformed Search Methods (A* Search, Breadth-First, Depth-First)",
        "Constraint Satisfaction Problems (CSP)",
        "Knowledge-based logical reasoning and heuristic evaluations",
        "Introduction to agent-based systems and decision theory models"
      ]
    },
    ml: {
      title: "Machine Learning",
      iconClass: "fa-solid fa-diagram-project",
      desc: "Machine Learning details how software programs parse datasets dynamically to recognize patterns and make predictions without explicit coding commands. Supervised and unsupervised frameworks teach structures how to map inputs to mathematical outputs.",
      bullets: [
        "Supervised learning algorithms (Linear Regression, Logistic Regression, Decision Trees)",
        "Unsupervised models (K-Means Clustering, Principal Component Analysis - PCA)",
        "Hyperparameter tuning, Cross-Validation, and bias-variance balancing tradeoffs",
        "Implementation of baseline regression and classification models using Python frameworks"
      ]
    },
    dl: {
      title: "Deep Learning",
      iconClass: "fa-solid fa-network-wired",
      desc: "Deep Learning addresses deep, multi-layered artificial networks modeled loosely after human biology. It automates feature extraction from complex, unstructured datasets (images, speech, large text chunks) to solve high-dimensional prediction tasks.",
      bullets: [
        "Feedforward Architectures and Backpropagation mathematics",
        "Convolutional Neural Networks (CNNs) for vision and spatial processing",
        "Recurrent Neural Networks (RNNs) and LSTM networks for sequence parsing",
        "Gradient descent optimization protocols (Adam, RMSProp) and regularization methods"
      ]
    },
    nn: {
      title: "Neural Networks",
      iconClass: "fa-solid fa-circle-nodes",
      desc: "Neural Networks form the foundational grid of deep learning. This includes perceptrons, activation function layers, and computational weight values that process feed-forward signals and adjust backward via error optimization gradients.",
      bullets: [
        "Single-layer and Multi-layer perceptrons mathematical definitions",
        "Activation functions behavior analysis (ReLU, Sigmoid, Tanh, Softmax)",
        "Loss/Cost functions calculations (MSE, Binary and Categorical Cross-Entropy)",
        "Weight initialization methods and parameter optimization models"
      ]
    },
    transformers: {
      title: "Transformers",
      iconClass: "fa-solid fa-shuffle",
      desc: "Transformers revolutionized natural language processing by introducing the Self-Attention mechanism. Unlike recurrent layouts, Transformers compute relations between all tokens simultaneously, allowing highly parallelized dataset training.",
      bullets: [
        "Self-Attention mathematical formulations (Key, Query, Value matrices)",
        "Multi-Head Attention layers and Positional Encoding calculations",
        "Encoder-Decoder paradigms (BERT masked modeling vs. GPT generative models)",
        "Understanding sequence-to-sequence scaling factors and context operations"
      ]
    },
    llms: {
      title: "Large Language Models (LLMs)",
      iconClass: "fa-solid fa-comments-dollar",
      desc: "Large Language Models are massive, multi-billion parameter autoregressive systems pre-trained on colossal amounts of textual data. They predict the probability distribution of subsequent tokens to generate human-like prose and functional code.",
      bullets: [
        "Tokenization methodologies (Byte-Pair Encoding, WordPiece)",
        "Pre-training objectives (Masked Language Modeling, Next-Token Prediction)",
        "Instruction Fine-Tuning (SFT) and Reinforcement Learning from Human Feedback (RLHF)",
        "Understanding context windows, temperature settings, and top-p sampling logic"
      ]
    },
    prompt: {
      title: "Prompt Engineering",
      iconClass: "fa-solid fa-wand-magic-sparkles",
      desc: "Prompt Engineering focuses on the empirical process of optimizing natural language commands to direct LLM outputs effectively. It utilizes structured reasoning techniques to yield precise, factual responses without modifying model weights.",
      bullets: [
        "Designing System instructions, System Roles, and Contextual framing templates",
        "Zero-Shot, One-Shot, and Multi-Shot contextual conditioning",
        "Chain-of-Thought (CoT) and Least-to-Most decomposition prompting",
        "Mitigating model hallucination risk via semantic constraints and structural prompts"
      ]
    },
    rag: {
      title: "Retrieval Augmented Generation (RAG)",
      iconClass: "fa-solid fa-magnifying-glass-chart",
      desc: "Retrieval Augmented Generation connects generative LLMs to external, verified vector databases. When a user submits a query, RAG retrieves relevant document contexts semantically, injecting them into the LLM prompt to assure factual accuracy.",
      bullets: [
        "Creating document vector embeddings using encoding models",
        "Index mapping in Vector Databases (ChromaDB, Pinecone, FAISS)",
        "Semantic similarity search algorithms (Cosine similarity, Euclidean distance)",
        "Augmenting LLM context windows to eliminate internal model knowledge gaps"
      ]
    },
    ethics: {
      title: "AI Ethics",
      iconClass: "fa-solid fa-scale-balanced",
      desc: "AI Ethics covers the social responsibility issues surrounding artificial systems deployment. It ensures models are designed for fairness, transparency, and data safety while actively reducing bias and protecting intellectual rights.",
      bullets: [
        "Mitigating datasets bias and training skew inside machine learning models",
        "Algorithmic transparency, model explainability (XAI), and interpretability",
        "Data privacy compliance, user consent parameters, and anonymization pipelines",
        "Evaluating economic impacts, safety guardrails, and copyright protections"
      ]
    }
  };

  // Open Modal logic
  topicCards.forEach(card => {
    card.addEventListener("click", () => {
      const topicKey = card.getAttribute("data-topic");
      const data = topicData[topicKey];
      if (!data) return;

      // Populate elements
      modalTitle.textContent = data.title;
      modalDesc.textContent = data.desc;
      modalIconBox.querySelector("i").className = data.iconClass;

      // Clear and populate bullets
      modalBullets.innerHTML = "";
      data.bullets.forEach(bullet => {
        const li = document.createElement("li");
        li.textContent = bullet;
        modalBullets.appendChild(li);
      });

      // Show Modal
      modal.classList.add("open");
      document.body.style.overflow = "hidden"; // disable scroll
    });
  });

  // Close Modal logic
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = ""; // restore scroll
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  // Click outside to close
  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // ESC key to close
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
}

/* ==========================================================================
   6. CERTIFICATION LIGHTBOX MODAL
   ========================================================================== */
function initCertLightbox() {
  const viewBtn = document.getElementById("view-cert-mockup");
  const modal = document.getElementById("cert-modal");
  const closeBtn = document.getElementById("cert-modal-close");

  if (!viewBtn || !modal) return;

  viewBtn.addEventListener("click", () => {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  });

  function closeCertModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeCertModal);
  }

  window.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeCertModal();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeCertModal();
    }
  });
}

/* ==========================================================================
   7. PROJECT CATEGORY FILTERS
   ========================================================================== */
function initProjectFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active from all buttons
      filterBtns.forEach(b => b.classList.remove("active"));
      // Add active to current
      btn.classList.add("active");

      const filterValue = btn.getAttribute("data-filter");

      projectCards.forEach(card => {
        const category = card.getAttribute("data-category");

        if (filterValue === "all" || category === filterValue) {
          card.classList.remove("fade-out");
          card.classList.add("fade-in");
        } else {
          card.classList.remove("fade-in");
          card.classList.add("fade-out");
        }
      });
    });
  });
}

/* ==========================================================================
   8. CONTACT FORM VALIDATION & SIMULATION
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById("portfolio-contact-form");
  const successAlert = document.getElementById("form-success-alert");
  const resetBtn = document.getElementById("reset-form-btn");
  const resumeBtn = document.getElementById("resume-download-btn");

  // Placeholder Resume action
  if (resumeBtn) {
    resumeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Resume Download Placeholder\n\nIn a live environment, this link will trigger a PDF file download of Renuka M's resume. You can customize the href tag in index.html to point to your actual PDF document!");
    });
  }

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    // Validate inputs
    const name = document.getElementById("form-name");
    const email = document.getElementById("form-email");
    const subject = document.getElementById("form-subject");
    const message = document.getElementById("form-message");

    let isFormValid = true;

    // Helper validation checkers
    validateField(name, name.value.trim() !== "");
    validateField(email, validateEmail(email.value.trim()));
    validateField(subject, subject.value.trim() !== "");
    validateField(message, message.value.trim() !== "");

    function validateField(field, condition) {
      const parent = field.closest(".form-group");
      if (condition) {
        parent.classList.remove("invalid");
      } else {
        parent.classList.add("invalid");
        isFormValid = false;
      }
    }

    if (isFormValid) {
      // Show success states with animations
      form.style.display = "none";
      successAlert.style.display = "flex";
      
      // Console log form details
      console.log("Form Submitted Successfully:", {
        Name: name.value,
        Email: email.value,
        Subject: subject.value,
        Message: message.value
      });
    }
  });

  // Validate Email Regex
  function validateEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  }

  // Real-time error hiding on input keys
  const fields = form.querySelectorAll("input, textarea");
  fields.forEach(field => {
    field.addEventListener("input", () => {
      const parent = field.closest(".form-group");
      if (parent.classList.contains("invalid")) {
        parent.classList.remove("invalid");
      }
    });
  });

  // Reset form alert back to input fields
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      form.style.display = "block";
      successAlert.style.display = "none";
    });
  }
}
