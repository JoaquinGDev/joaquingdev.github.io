document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const langBtn = document.getElementById("lang-toggle");
  const cvPickerBtn = document.getElementById("cv-picker-btn");
  const cvPickerMenu = document.getElementById("cv-picker-menu");

  const CONTACT_EMAIL = "joaquingonzalezdev02@gmail.com";
  const WEB3FORMS_KEY = "4afcbeeb-8e8d-4b31-b804-c9f939aaaf5f";
  const FORMSUBMIT_URL = "https://formsubmit.co/ajax/0a05f583284a554b99198bfb4fd95fe0";

  function detectBrowserLang() {
    const pref = (navigator.languages && navigator.languages[0]) || navigator.language || "es";
    return String(pref).toLowerCase().startsWith("es") ? "es" : "en";
  }

  const savedTheme = localStorage.getItem("joaco_theme") || "dark";
  const savedLang = localStorage.getItem("joaco_lang");
  let currentLang = savedLang === "es" || savedLang === "en" ? savedLang : detectBrowserLang();
  let currentFormStatusKey = null;
  let lastFailedPayload = null;
  let activeModalProject = null;

  // --- Smooth scroll premium (Lenis) ---
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lenis = null;

  if (window.Lenis && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    function lenisRaf(time) {
      lenis.raf(time);
      requestAnimationFrame(lenisRaf);
    }
    requestAnimationFrame(lenisRaf);
  }

// --- Scroll reveal: progresivo, continuo y sincronizado con Lenis ---
  function getLayoutTop(el) {
    let top = 0;
    while (el) {
      top += el.offsetTop;
      el = el.offsetParent;
    }
    return top;
  }

  const revealEls = prefersReducedMotion ? [] : Array.from(document.querySelectorAll("[data-reveal]"));
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  // Curva progresiva: responde desde el primer píxel sin acelerar de golpe en el medio
  const progressiveEase = (t) => 1 - Math.pow(1 - t, 1.65);
  let revealTicking = false;

  function measureReveal() {
    revealEls.forEach((el) => {
      const group = el.closest(".projects-rows, .about-grid, .contact-wrapper, .outer-panel");
      const refEl = group || el;

      let stagger = 0;
      if (el.classList.contains("project-row") && group) {
        const siblings = Array.from(group.children);
        stagger = Math.max(0, siblings.indexOf(el)) * 32;
      }

      el._layoutTop = getLayoutTop(refEl) + stagger;
      el._layoutHeight = refEl.offsetHeight;
    });
  }

  function updateReveal() {
    revealTicking = false;
    const vh = window.innerHeight;
    const scrollY = lenis ? lenis.scroll : window.scrollY;
    const enterDistance = vh * 0.82;

    revealEls.forEach((el) => {
      let p;
      if (el.dataset.reveal === "exit") {
        p = 1 - clamp01(scrollY / (el._layoutTop + el._layoutHeight));
      } else {
        const top = el._layoutTop - scrollY;
        p = progressiveEase(clamp01((vh - top) / enterDistance));
      }
      el.style.setProperty("--reveal", p.toFixed(4));
    });
  }

  function requestReveal() {
    if (!revealTicking) {
      revealTicking = true;
      requestAnimationFrame(updateReveal);
    }
  }

  if (revealEls.length) {
    measureReveal();
    updateReveal();

    if (lenis) {
      lenis.on("scroll", requestReveal);
    } else {
      window.addEventListener("scroll", requestReveal, { passive: true });
    }

    window.addEventListener("load", () => {
      measureReveal();
      requestReveal();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureReveal();
        requestReveal();
      });
    }

    window.addEventListener("resize", () => {
      measureReveal();
      requestReveal();
    });
  }

  const translations = {
    es: {
      page_title: "Joaco Dev | Desarrollador de Software y Web",
      nav_home: "Inicio",
      nav_about: "Sobre Mí",
      nav_projects: "Proyectos",
      nav_contact: "Contacto",
      hero_greeting: "Hola, soy Joaquín 👋",
      hero_role: "Desarrollador de Software y Web",
      btn_cv: "Descargar CV",
      btn_portfolio: "Portafolio",
      cv_choose: "Elegí el idioma del CV:",
      cv_es: "CV en Español",
      cv_en: "CV en Inglés",
      about_title: "Sobre Mí",
      about_desc: "Soy Desarrollador de Software y Web (Full-Stack) con experiencia en aplicaciones de escritorio, desarrollo web y diseño de sistemas. Cuento con dominio de C, C++, C#, Python, JavaScript, Java y SQL, además de manejo de HTML/CSS, Node.js, Electron, modelos UML, documentación SRS y redes. Me apasiona crear soluciones de software eficientes, limpias, escalables y adaptadas a las necesidades reales de cada proyecto.",
      stack_title: "Tecnologías",
      edu_title: "Educación",
      edu_1_title: "Tecnicatura Universitaria en Desarrollo de Software",
      edu_1_desc: "Universidad Provincial de Ezeiza (UPE) — Algoritmos, Estructuras de Datos, Bases de Datos, Ingeniería de Requisitos, Redes, Desarrollo Web, Ciberseguridad y Testing.",
      edu_1_date: "2024 – Actualidad (Último año)",
      edu_2_title: "Desarrollador Web y Software Freelance",
      edu_2_desc: "Upwork & Freelancer — Desarrollo de sitios web responsivos, aplicaciones de escritorio en Electron y APIs REST.",
      edu_2_date: "2024 – Actualidad",
      edu_3_title: "Bachillerato en Comunicación e Informática",
      edu_3_desc: "Bachillerato San Carlos Borromeo — Orientación en Sistemas Informáticos y Comunicación Digital.",
      projects_title: "Proyectos Destacados",
      projects_subtitle: "Hacé clic en cualquier proyecto para ver detalles, arquitectura y multimedia",
      btn_reroute: "Nueva Ruta",
      btn_swap_dir: "Invertir Sentido",
      btn_change_dest: "Cambiar Destino",
      btn_query_id: "Consultar ID",
      btn_scene: "Cambiar Escena",
      view_details: "Ver detalles →",
      proj_1_kind: "Algoritmos y Grafos · C++",
      proj_1_title: "SIGLOR — Sistema Inteligente de Gestión Logística y Optimización de Rutas",
      proj_1_desc: "Motor de cálculo de rutas óptimas implementado en C++ mediante nodos, grafos ponderados y el algoritmo de Dijkstra para entornos visualmente ultraligeros.",
      proj_2_kind: "Sistemas y Persistencia · C",
      proj_2_title: "Gestor Comercial e Inventario en C",
      proj_2_desc: "Sistema integral de administración de tienda creado desde cero en C para control de stock, precios e indexación por ID con base de datos estructurada propia.",
      proj_3_kind: "Hardware + Desktop · ESP32 & Electron",
      proj_3_title: "Hub Controlador de Audio MIDI e Iluminación IP",
      proj_3_desc: "Ecosistema hardware-software con firmware C++ en ESP32 sobre redes IP locales, gestionado desde una app de escritorio en HTML/CSS/JS, Node.js y Electron.",
      contact_title: "Contacto",
      contact_sub: "Construyamos algo increíble juntos.",
      form_name: "Nombre",
      form_email: "Correo",
      form_msg: "Mensaje",
      ph_name: "Tu Nombre",
      ph_email: "tu@correo.com",
      ph_msg: "Escribe un mensaje...",
      form_submit: "Enviar Mensaje",
      form_sending: "Enviando mensaje...",
      form_sent: "¡Mensaje enviado con éxito! Te responderé pronto.",
      form_error: "No se pudo enviar. Escribime directo a joaquingonzalezdev02@gmail.com",
      modal_overview: "Descripción General y Arquitectura",
      modal_features: "Características Técnicas Clave",
      modal_gallery: "Capturas y Multimedia",
      modal_repo: "Ver Repositorio en GitHub",
      modal_close: "Cerrar"
    },
    en: {
      page_title: "Joaco Dev | Software and Web Developer",
      nav_home: "Home",
      nav_about: "About",
      nav_projects: "Projects",
      nav_contact: "Contact",
      hero_greeting: "Hi, I'm Joaquín 👋",
      hero_role: "Software and Web Developer",
      btn_cv: "Resume CV",
      btn_portfolio: "Portfolio",
      cv_choose: "Choose CV language:",
      cv_es: "Spanish CV",
      cv_en: "English CV",
      about_title: "About Me",
      about_desc: "I am a Software and Web Developer (Full-Stack) with experience in desktop applications, web development, and systems design. Proficient in C, C++, C#, Python, JavaScript, Java, and SQL, alongside HTML/CSS, Node.js, Electron, UML models, SRS documentation, and networking. I am passionate about building efficient, clean, and scalable software solutions tailored to each project's real needs.",
      stack_title: "Tech Stack",
      edu_title: "Education",
      edu_1_title: "University Technical Degree in Software Development",
      edu_1_desc: "Universidad Provincial de Ezeiza (UPE) — Algorithms, Data Structures, Databases, Requirements Engineering, Networking, Web Development, Cybersecurity, and Testing.",
      edu_1_date: "2024 – Present (Final Year)",
      edu_2_title: "Freelance Web & Software Developer",
      edu_2_desc: "Upwork & Freelancer — Development of responsive websites, Electron desktop applications, and REST APIs.",
      edu_2_date: "2024 – Present",
      edu_3_title: "High School Diploma in Communication & Informatics",
      edu_3_desc: "Bachillerato San Carlos Borromeo — Focused on Information Systems and Digital Communication.",
      projects_title: "Featured Projects",
      projects_subtitle: "Click on any project to view details, architecture, and media",
      btn_reroute: "New Route",
      btn_swap_dir: "Reverse Direction",
      btn_change_dest: "Change Target",
      btn_query_id: "Query ID",
      btn_scene: "Switch Scene",
      view_details: "View details →",
      proj_1_kind: "Algorithms & Graphs · C++",
      proj_1_title: "SIGLOR — Intelligent Logistics Management & Route Optimization System",
      proj_1_desc: "Optimal route calculation engine implemented in C++ using nodes, weighted graphs, and Dijkstra's algorithm for visually ultra-lightweight environments.",
      proj_2_kind: "Systems & Persistence · C",
      proj_2_title: "Commercial Store & Inventory Manager in C",
      proj_2_desc: "Comprehensive store management system built from scratch in C for stock control, pricing, and ID indexing with its own structured database.",
      proj_3_kind: "Hardware + Desktop · ESP32 & Electron",
      proj_3_title: "MIDI Audio & IP Lighting Controller Hub",
      proj_3_desc: "Hardware-software ecosystem with C++ firmware on ESP32 over local IP networks, managed from an HTML/CSS/JS, Node.js, and Electron desktop app.",
      contact_title: "Contact",
      contact_sub: "Let's build something awesome together.",
      form_name: "Name",
      form_email: "Email",
      form_msg: "Message",
      ph_name: "Your Name",
      ph_email: "your@email.com",
      ph_msg: "Write a message...",
      form_submit: "Send Message",
      form_sending: "Sending message...",
      form_sent: "Message sent successfully! I'll get back to you soon.",
      form_error: "Could not send. Email me directly at joaquingonzalezdev02@gmail.com",
      modal_overview: "Overview & Architecture",
      modal_features: "Key Technical Features",
      modal_gallery: "Screenshots & Media",
      modal_repo: "View Repository on GitHub",
      modal_close: "Close"
    }
  };

  const projectDetails = {
    gps: {
      tags: ["C++", "Graphs", "Dijkstra", "Binary Persistence", "Data Structures"],
      repo: "https://github.com/JoaquinGDev/SIGLOR",
      es: {
        title: "SIGLOR — Sistema Inteligente de Gestión Logística y Optimización de Rutas",
        paragraphs: [
          "SIGLOR (Sistema Inteligente de Gestión Logística y Optimización de Rutas) es un motor de enrutamiento y navegación desarrollado íntegramente en C++ con una interfaz gráfica minimalista y de muy bajo consumo.",
          "La arquitectura separa la lógica de entidades, el motor de grafos ponderados y la capa de persistencia binaria, permitiendo cargar redes de nodos y calcular caminos mínimos mediante el algoritmo de Dijkstra en tiempo real."
        ],
        highlights: [
          "Implementación propia de listas de adyacencia y cola de prioridad para Dijkstra.",
          "Serialización y persistencia binaria rápida de mapas, nodos y pesos de aristas.",
          "Cálculo instantáneo de rutas alternativas, inversión de sentido y selección dinámica de destinos.",
          "Arquitectura modular dividida en capas de dominio, algoritmo y visualización."
        ],
        gallery: []
      },
      en: {
        title: "SIGLOR — Intelligent Logistics Management & Route Optimization System",
        paragraphs: [
          "SIGLOR (Intelligent Logistics Management & Route Optimization System) is a routing and navigation engine developed entirely in C++ with a minimalist, ultra-low-footprint graphical interface.",
          "The architecture separates entity logic, the weighted graph engine, and the binary persistence layer, allowing node networks to be loaded and shortest paths to be calculated in real time using Dijkstra's algorithm."
        ],
        highlights: [
          "Custom implementation of adjacency lists and a priority queue for Dijkstra's algorithm.",
          "Fast binary serialization and persistence of maps, nodes, and edge weights.",
          "Instant calculation of alternative routes, direction reversal, and dynamic destination selection.",
          "Modular architecture divided into domain, algorithm, and visualization layers."
        ],
        gallery: []
      }
    },
    store: {
      tags: ["C", "Binary DB", "ID Indexing", "File Streams", "Memory Management"],
      repo: "https://github.com/JoaquinGDev/Gestion-de-inventario-en-C",
      es: {
        title: "Gestor Comercial e Inventario en C",
        paragraphs: [
          "Aplicación de gestión comercial desarrollada íntegramente en lenguaje C sin motores de bases de datos externos, pensada para operar con máxima velocidad y estabilidad.",
          "Utiliza registros estructurados en archivos binarios junto con una tabla de índices en memoria que permite localizar, actualizar o dar de baja productos por ID de forma inmediata."
        ],
        highlights: [
          "Motor propio de almacenamiento en archivos binarios con acceso directo por offset.",
          "Indexación por ID único para búsquedas instantáneas de stock y precios.",
          "Gestión explícita de memoria dinámica y validación estricta de entradas.",
          "Reportes de inventario, alertas de bajo stock y auditoría de movimientos."
        ],
        gallery: [
          {
            type: "section",
            title: "Consola — Flujo de ventas e inventario",
            text: "Interfaz en consola para consultar el catálogo indexado por ID, editar ítems de la orden en curso y generar el cierre con impuestos."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/store_inventory.png",
            title: "1 · Catálogo e ingreso de orden",
            caption: "Tabla estructurada en consola con ID único, categoría, especificaciones técnicas, modelo y precio unitario para seleccionar productos y cargar cantidades."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/eliminar_producto.png",
            title: "2 · Eliminación de productos por ID",
            caption: "Búsqueda directa por código de producto (ej. 0003) con vista previa de nombre, cantidad y precio unitario, solicitando confirmación [Y/N] antes de quitarlo de la orden."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/Calculo_iva.png",
            title: "3 · Resumen de compra y cálculo de IVA",
            caption: "Liquidación automática del subtotal de ítems cargados, desglose del IVA (21%), total final a pagar y confirmación definitiva del pedido."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/historial.png",
            title: "4 · Historial de compras y facturación",
            caption: "Registro persistente de ventas cerradas con número de factura, fecha y hora, datos fiscales del cliente (DNI y correo), medio de pago, terminal de caja, detalle de ítems y totales abonados."
          }
        ]
      },
      en: {
        title: "Commercial Store & Inventory Manager in C",
        paragraphs: [
          "Commercial management application developed entirely in C without external database engines, designed to operate with maximum speed and stability.",
          "Uses structured records in binary files paired with an in-memory index table to locate, update, or remove products by ID immediately."
        ],
        highlights: [
          "Custom binary file storage engine with direct offset access.",
          "Unique ID indexing for instant stock and price lookups.",
          "Explicit dynamic memory management and strict input validation.",
          "Inventory reports, low-stock alerts, and transaction auditing."
        ],
        gallery: [
          {
            type: "section",
            title: "Console — Sales & inventory workflow",
            text: "Console interface to browse the ID-indexed catalog, edit items in the current order, and generate the tax-calculated checkout."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/store_inventory.png",
            title: "1 · Catalog & order entry",
            caption: "Structured console table with unique ID, category, technical specifications, model, and unit price to select products and enter quantities."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/eliminar_producto.png",
            title: "2 · Product removal by ID",
            caption: "Direct lookup by product ID (e.g., 0003) with a preview of name, quantity, and unit price, requesting [Y/N] confirmation before removing it from the order."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/Calculo_iva.png",
            title: "3 · Order summary & VAT calculation",
            caption: "Automatic calculation of the loaded items' subtotal, 21% VAT breakdown, final total payable, and final order confirmation."
          },
          {
            type: "image",
            shot: true,
            src: "assets/inventory/historial.png",
            title: "4 · Purchase & billing history",
            caption: "Persistent log of completed sales with invoice number, date and time, customer tax details (DNI and email), payment method, cashier terminal, itemized products, and totals paid."
          }
        ]
      }
    },
    midi: {
      tags: [
        "ESP32",
        "C++",
        "IP Networking",
        "Node.js",
        "Electron",
        "HTML",
        "CSS",
        "JavaScript",
        "JSON",
        "MIDI / OSC"
      ],
      repo: "https://github.com/JoaquinGDev/Controlador-Master-Hub",
      es: {
        title: "Hub Controlador de Audio MIDI e Iluminación IP",
        paragraphs: [
          "Sistema híbrido de hardware y software que integra microcontroladores ESP32 programados en C++ con una aplicación de escritorio multiplataforma construida con Electron, Node.js y HTML/CSS/JS.",
          "Permite sincronizar mensajes MIDI en tiempo real hacia estaciones de trabajo de audio (DAW) y controlar iluminación ambiental mediante paquetes UDP/HTTP en la red local."
        ],
        highlights: [
          "Firmware C++ en ESP32 con lectura de faders físicos, pantalla OLED y comunicación Wi-Fi/IP.",
          "Puente bidireccional en Node.js para enrutamiento MIDI virtual, OSC y WebSockets.",
          "Interfaz de escritorio en Electron para crear escenas, macros y perfiles de estudio.",
          "Latencia ultrabaja tanto en disparadores de audio como en transiciones de iluminación."
        ],
        gallery: [
          {
            type: "section",
            title: "Hardware — Controlador físico",
            text: "El dispositivo físico: 3 faders, un botón metálico y una pantalla OLED que muestra los valores en vivo, conectado por USB."
          },
          {
            type: "image",
            src: "assets/hub/hardware-setup.webp",
            featured: true,
            cover: true,
            position: "50% 55%"
          },
          {
            type: "image",
            src: "assets/hub/hardware-front.webp",
            cover: true,
            position: "50% 50%",
            caption: "3 faders físicos, botón metálico y pantalla OLED con los valores MIDI en vivo."
          },
          {
            type: "image",
            src: "assets/hub/hardware-angle.webp",
            cover: true,
            position: "50% 50%",
            caption: "Carcasa impresa en 3D con acabado texturizado y conexión USB."
          },
          {
            type: "section",
            title: "Software — Studio Master Hub",
            text: "Aplicación de escritorio hecha con Electron y Node.js para configurar escenas, mapear los faders físicos y sincronizar todo con el hardware."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-scenes.webp",
            title: "1 · Escenas virtuales",
            caption: "Escenas en pestañas (Audio, MIDI, Micrófonos, Luces y XY) con secciones reordenables. Cada fader se asigna a una app, como Web (Chrome y Opera), Spotify o Master, y se ajusta su ancho, largo y estilo."
          },
          {
            type: "image",
            shot: true,
            images: [
              "assets/hub/Escena Virtual.png",
              "assets/hub/Escena Virtual 2.png"
            ],
            title: "2 · Simulador virtual bidireccional",
            caption: "Permite abrir un panel virtual desde multiples dispositivos en la red para controlar los faders en tiempo real. La sincronización es bidireccional con el hardware y el software, y soporta múltiples escenas independientes (como mezcla de apps o controles MIDI CC)."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-hardware-mapping.webp",
            title: "3 · Mapeo del hardware",
            caption: "Configuración de cada fader físico: app de audio, texto en la pantalla OLED (máx. 6 caracteres), luz que controla (WiZ o Magic, brillo o temperatura) y MIDI CC por escena. Incluye un simulador de escenas y un pedal opcional como cuarto fader."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-network-sync.webp",
            title: "4 · Red, luces y sincronización",
            caption: "Carga de MAC e IP del foco WiZ y de la tira Magic, más la red Wi-Fi para el modo standalone. El botón Save and Sync guarda y sincroniza la configuración con el hardware."
          }
        ]
      },
      en: {
        title: "MIDI Audio & IP Lighting Controller Hub",
        paragraphs: [
          "Hybrid hardware-software system integrating ESP32 microcontrollers programmed in C++ with a cross-platform desktop application built with Electron, Node.js, and HTML/CSS/JS.",
          "Synchronizes MIDI messages in real time with Digital Audio Workstations (DAWs) and controls ambient lighting via UDP/HTTP packets over the local network."
        ],
        highlights: [
          "C++ firmware on ESP32 with physical fader reading, OLED display, and Wi-Fi/IP communication.",
          "Bidirectional Node.js bridge for virtual MIDI routing, OSC, and WebSockets.",
          "Electron desktop interface to create scenes, macros, and studio profiles.",
          "Ultra-low latency for both audio triggers and lighting transitions."
        ],
        gallery: [
          {
            type: "section",
            title: "Hardware — Physical controller",
            text: "The physical device: 3 faders, a metal button, and an OLED screen showing live values, connected via USB."
          },
          {
            type: "image",
            src: "assets/hub/hardware-setup.webp",
            featured: true,
            cover: true,
            position: "50% 55%"
          },
          {
            type: "image",
            src: "assets/hub/hardware-front.webp",
            cover: true,
            position: "50% 50%",
            caption: "3 physical faders, metal button, and OLED screen showing live MIDI values."
          },
          {
            type: "image",
            src: "assets/hub/hardware-angle.webp",
            cover: true,
            position: "50% 50%",
            caption: "3D-printed enclosure with a textured finish and USB connection."
          },
          {
            type: "section",
            title: "Software — Studio Master Hub",
            text: "Desktop application built with Electron and Node.js to configure scenes, map the physical faders, and sync everything with the hardware."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-scenes.webp",
            title: "1 · Virtual scenes",
            caption: "Tabbed scenes (Audio, MIDI, Mics, Lights, and XY) with reorderable sections. Each fader is assigned to an app—such as Web (Chrome and Opera), Spotify, or Master—and its width, length, and style can be adjusted."
          },
          {
            type: "image",
            shot: true,
            images: [
              "assets/hub/Escena Virtual.png",
              "assets/hub/Escena Virtual 2.png"
            ],
            title: "2 · Bidirectional virtual simulator",
            caption: "Allows opening a virtual panel from multiple devices on the network to control the faders in real time. Synchronization is bidirectional with both the hardware and the software, and it supports multiple independent scenes (such as app mixing or MIDI CC controls)."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-hardware-mapping.webp",
            title: "3 · Hardware mapping",
            caption: "Configuration of each physical fader: audio app, OLED screen text (max. 6 characters), controlled light (WiZ or Magic, brightness or temperature), and MIDI CC per scene. Includes a scene simulator and an optional pedal as a fourth fader."
          },
          {
            type: "image",
            shot: true,
            src: "assets/hub/software-network-sync.webp",
            title: "4 · Network, lights & sync",
            caption: "MAC and IP configuration for the WiZ bulb and Magic strip, plus the Wi-Fi network for standalone mode. The Save and Sync button saves and syncs the configuration with the hardware."
          }
        ]
      }
    }
  };

  function setCvMenuOpen(open) {
    if (!cvPickerBtn || !cvPickerMenu) return;
    cvPickerBtn.setAttribute("aria-expanded", String(open));
    cvPickerMenu.setAttribute("aria-hidden", String(!open));
    cvPickerMenu.classList.toggle("open", open);
  }

  if (cvPickerBtn && cvPickerMenu) {
    cvPickerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = cvPickerMenu.classList.contains("open");
      setCvMenuOpen(!isOpen);
    });

    cvPickerMenu.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.closest("a.cv-choice-link")) {
        setCvMenuOpen(false);
      }
    });

    document.addEventListener("click", () => {
      setCvMenuOpen(false);
    });
  }

  function applyTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "dark" ? "☀" : "☾";
    localStorage.setItem("joaco_theme", theme);
  }

  function renderFormStatus() {
    const statusEl = document.getElementById("form-status");
    if (!statusEl) return;

    if (!currentFormStatusKey) {
      statusEl.textContent = "";
      return;
    }

    if (currentFormStatusKey === "form_error" && lastFailedPayload) {
      const { name, email, message } = lastFailedPayload;
      const subject = encodeURIComponent(`Nuevo mensaje del Portafolio - ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      const link = document.createElement("a");
      link.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      link.textContent = currentLang === "es" ? "Abrir en mi correo ✉" : "Open in my email ✉";
      link.style.marginLeft = "6px";
      link.style.textDecoration = "underline";

      statusEl.textContent = translations[currentLang].form_error + " ";
      statusEl.appendChild(link);
      return;
    }

    statusEl.textContent = translations[currentLang][currentFormStatusKey] || "";
  }

  function applyLanguage(lang, persist = true) {
    htmlEl.classList.remove("lang-pending");
    currentLang = lang;
    htmlEl.setAttribute("lang", lang);
    langBtn.textContent = lang === "es" ? "ES ⌄" : "EN ⌄";
    if (translations[lang].page_title) {
      document.title = translations[lang].page_title;
    }
    if (persist) {
      localStorage.setItem("joaco_lang", lang);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (translations[lang][key]) {
        el.textContent = translations[lang][key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (translations[lang][key]) {
        el.setAttribute("placeholder", translations[lang][key]);
      }
    });

    renderFormStatus();
  }

  themeBtn.addEventListener("click", () => {
    const nextTheme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  });

  langBtn.addEventListener("click", () => {
    applyLanguage(currentLang === "es" ? "en" : "es");
    if (activeModalProject) {
      populateModal(activeModalProject);
    }
  });

  applyTheme(savedTheme);
  applyLanguage(currentLang, Boolean(savedLang));

  // --- Interactive Canvas 1: SIGLOR GPS Dijkstra Graph ---
  const gpsCanvas = document.getElementById("canvas-gps");
  const gpsCtx = gpsCanvas.getContext("2d");

  const nodes = [
    { id: "N0", x: 55, y: 105 },
    { id: "N1", x: 135, y: 44 },
    { id: "N2", x: 145, y: 156 },
    { id: "N3", x: 220, y: 98 },
    { id: "N4", x: 285, y: 44 },
    { id: "N5", x: 295, y: 154 },
    { id: "N6", x: 355, y: 102 }
  ];

  const weightedEdges = [
    [0, 1, 4], [0, 2, 6], [1, 3, 5], [1, 4, 4],
    [2, 3, 4], [2, 5, 5], [3, 4, 3], [3, 5, 4],
    [4, 6, 4], [5, 6, 5]
  ];

  let startNodeIdx = 0;
  let endNodeIdx = 6;
  let routeVariant = 0;
  let gpsPulse = 0;
  let cachedRoutes = [];

  function computeShortestPaths(start, end) {
    const allPaths = [];
    function dfs(curr, visited, path, cost) {
      if (curr === end) {
        allPaths.push({ path: [...path], cost });
        return;
      }
      weightedEdges.forEach(([a, b, w]) => {
        const next = a === curr ? b : b === curr ? a : null;
        if (next !== null && !visited.has(next) && path.length < 6) {
          visited.add(next);
          path.push(next);
          dfs(next, visited, path, cost + w);
          path.pop();
          visited.delete(next);
        }
      });
    }
    dfs(start, new Set([start]), [start], 0);
    allPaths.sort((a, b) => a.cost - b.cost);
    return allPaths.slice(0, 4);
  }

  function refreshGpsRoutes() {
    cachedRoutes = computeShortestPaths(startNodeIdx, endNodeIdx);
  }
  refreshGpsRoutes();

  function renderGpsOnContext(ctx, width, height, detailed) {
    const scaleX = width / 400;
    const scaleY = height / 200;
    const scale = Math.min(scaleX, scaleY);
    const chosen = cachedRoutes[routeVariant % cachedRoutes.length] || { path: [startNodeIdx, endNodeIdx], cost: 12 };
    const currentPath = chosen.path;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, width, height);

    if (detailed) {
      ctx.strokeStyle = "rgba(48, 156, 213, 0.06)";
      ctx.lineWidth = 1;
      const gridStep = Math.round(28 * scale);
      for (let gx = gridStep; gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = gridStep; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
    }

    weightedEdges.forEach(([a, b, w]) => {
      const ax = nodes[a].x * scaleX;
      const ay = nodes[a].y * scaleY;
      const bx = nodes[b].x * scaleX;
      const by = nodes[b].y * scaleY;

      ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      if (detailed) {
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        ctx.fillStyle = "#0b1020";
        ctx.fillRect(mx - 12 * scale, my - 9 * scale, 24 * scale, 16 * scale);
        ctx.fillStyle = "#64748b";
        ctx.font = `${Math.round(10 * scale)}px 'JetBrains Mono', monospace`;
        ctx.fillText(`${w}k`, mx - 8 * scale, my + 3 * scale);
      }
    });

    ctx.strokeStyle = "#309cd5";
    ctx.lineWidth = (detailed ? 4 : 3.5) * scale;
    ctx.beginPath();
    currentPath.forEach((nodeIdx, i) => {
      const n = nodes[nodeIdx];
      if (i === 0) ctx.moveTo(n.x * scaleX, n.y * scaleY);
      else ctx.lineTo(n.x * scaleX, n.y * scaleY);
    });
    ctx.stroke();

    if (currentPath.length > 1) {
      const totalSegments = currentPath.length - 1;
      const progress = ((gpsPulse % 120) / 120) * totalSegments;
      const segIdx = Math.min(Math.floor(progress), totalSegments - 1);
      const segT = progress - segIdx;
      const fromN = nodes[currentPath[segIdx]];
      const toN = nodes[currentPath[segIdx + 1]];
      const px = (fromN.x + (toN.x - fromN.x) * segT) * scaleX;
      const py = (fromN.y + (toN.y - fromN.y) * segT) * scaleY;

      ctx.fillStyle = "#fefefe";
      ctx.beginPath();
      ctx.arc(px, py, (detailed ? 4.5 : 3.5) * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    nodes.forEach((n, idx) => {
      const nx = n.x * scaleX;
      const ny = n.y * scaleY;
      const isStart = idx === startNodeIdx;
      const isEnd = idx === endNodeIdx;
      const radius = (isStart || isEnd ? (detailed ? 8 : 6) : (detailed ? 6 : 4.5)) * scale;

      ctx.beginPath();
      ctx.arc(nx, ny, radius, 0, Math.PI * 2);
      if (isStart) ctx.fillStyle = "#22c55e";
      else if (isEnd) ctx.fillStyle = "#f43f5e";
      else if (currentPath.includes(idx)) ctx.fillStyle = "#309cd5";
      else ctx.fillStyle = "#64748b";
      ctx.fill();

      if (detailed) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `${Math.round(10 * scale)}px 'JetBrains Mono', monospace`;
        ctx.fillText(n.id, nx - 7 * scale, ny - 11 * scale);
      }
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = `${Math.round(11 * scale)}px 'JetBrains Mono', monospace`;
    const routeLabel = currentPath.map((i) => nodes[i].id).join("→");
    ctx.fillText(
      detailed
        ? `SIGLOR :: ${routeLabel} | COST: ${chosen.cost}.0 km`
        : `SIGLOR :: DIJKSTRA: ${chosen.cost}.0 km`,
      16 * scale,
      24 * scale
    );
  }

  function rerouteGps() {
    routeVariant++;
    gpsPulse = 0;
  }

  function reverseGpsDirection() {
    const tmp = startNodeIdx;
    startNodeIdx = endNodeIdx;
    endNodeIdx = tmp;
    routeVariant = 0;
    gpsPulse = 0;
    refreshGpsRoutes();
  }

  function cycleGpsDestination() {
    const candidates = nodes.map((_, i) => i).filter((i) => i !== startNodeIdx);
    const currentPos = candidates.indexOf(endNodeIdx);
    endNodeIdx = candidates[(currentPos + 1) % candidates.length];
    routeVariant = 0;
    gpsPulse = 0;
    refreshGpsRoutes();
  }

  document.getElementById("btn-reroute").addEventListener("click", (e) => {
    e.stopPropagation();
    rerouteGps();
  });

  // --- Interactive Canvas 2: C Binary Inventory Database ---
  const storeCanvas = document.getElementById("canvas-store");
  const storeCtx = storeCanvas.getContext("2d");

  const records = [
    { id: "ID#1042", item: "SSD_NVME_1TB", stock: 24, price: "$89.00" },
    { id: "ID#1088", item: "ESP32_S3_DEV", stock: 15, price: "$14.50" },
    { id: "ID#1105", item: "MONITOR_24", stock: 9, price: "$99.00" },
    { id: "ID#1149", item: "PSU_600W_80P", stock: 11, price: "$64.00" }
  ];
  let selectedRec = 0;

  function renderStoreOnContext(ctx, width, height) {
    const scaleX = width / 400;
    const scaleY = height / 200;
    const scale = Math.min(scaleX, scaleY);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#f2a93b";
    ctx.font = `bold ${Math.round(11 * scale)}px 'JetBrains Mono', monospace`;
    ctx.fillText("C_STORE_DB :: BINARY_INDEX", 16 * scaleX, 24 * scaleY);

    records.forEach((r, idx) => {
      const y = (52 + idx * 32) * scaleY;
      if (idx === selectedRec) {
        ctx.fillStyle = "rgba(242, 169, 59, 0.16)";
        ctx.fillRect(12 * scaleX, y - 14 * scaleY, 376 * scaleX, 24 * scaleY);
        ctx.fillStyle = "#fefefe";
      } else {
        ctx.fillStyle = "#94a3b8";
      }
      ctx.font = `${Math.round(11 * scale)}px 'JetBrains Mono', monospace`;
      ctx.fillText(`${r.id}  ${r.item.padEnd(13, " ")} [${String(r.stock).padStart(2, "0")}] ${r.price}`, 18 * scaleX, y);
    });
  }

  function drawStore() {
    renderStoreOnContext(storeCtx, storeCanvas.width, storeCanvas.height);
    if (activeModalProject === "store") {
      renderStoreOnContext(modalCtx, modalCanvas.width, modalCanvas.height);
    }
  }

  function queryNextStoreRecord() {
    selectedRec = (selectedRec + 1) % records.length;
    drawStore();
  }

  document.getElementById("btn-query-id").addEventListener("click", (e) => {
    e.stopPropagation();
    queryNextStoreRecord();
  });

  // --- Interactive Canvas 3: MIDI & IP Hub ---
  const midiCanvas = document.getElementById("canvas-midi");
  const midiCtx = midiCanvas.getContext("2d");
  const scenes = [
    { name: "Audio Scene", color: "#309cd5" },
    { name: "MIDI Scene", color: "#a855f7" },
    { name: "Light Scene", color: "#10b981" }
  ];
  let sceneIdx = 0;
  let pulseStep = 0;

  function renderMidiOnContext(ctx, width, height) {
    const scaleX = width / 400;
    const scaleY = height / 200;
    const scale = Math.min(scaleX, scaleY);
    const scene = scenes[sceneIdx];

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#94a3b8";
    ctx.font = `${Math.round(11 * scale)}px 'JetBrains Mono', monospace`;
    ctx.fillText(`IP 192.168.1.50  →  ${scene.name}`, 16 * scaleX, 24 * scaleY);

    const boxes = [
      { x: 24,  y: 78,  w: 94, h: 48, label: "ELECTRON\nNODE.JS" },
      { x: 152, y: 78,  w: 90, h: 48, label: "ESP32\nC++ IP" },
      { x: 278, y: 36,  w: 98, h: 32, label: "AUDIO PC" },
      { x: 278, y: 86,  w: 98, h: 32, label: "MIDI OUT" },
      { x: 278, y: 136, w: 98, h: 32, label: "LED / IP" }
    ];

    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(118 * scaleX, 102 * scaleY);
    ctx.lineTo(152 * scaleX, 102 * scaleY);
    ctx.moveTo(242 * scaleX, 102 * scaleY);
    ctx.lineTo(278 * scaleX, 52 * scaleY);
    ctx.moveTo(242 * scaleX, 102 * scaleY);
    ctx.lineTo(278 * scaleX, 102 * scaleY);
    ctx.moveTo(242 * scaleX, 102 * scaleY);
    ctx.lineTo(278 * scaleX, 152 * scaleY);
    ctx.stroke();

    boxes.forEach((b) => {
      ctx.fillStyle = "#151a2a";
      ctx.strokeStyle = scene.color;
      ctx.lineWidth = 1.5 * scale;
      ctx.fillRect(b.x * scaleX, b.y * scaleY, b.w * scaleX, b.h * scaleY);
      ctx.strokeRect(b.x * scaleX, b.y * scaleY, b.w * scaleX, b.h * scaleY);

      ctx.fillStyle = "#fefefe";
      ctx.font = `${Math.round(10 * scale)}px 'JetBrains Mono', monospace`;
      const lines = b.label.split("\n");
      lines.forEach((line, idx) => {
        const offsetY = lines.length === 1 ? 20 : 21 + idx * 14;
        ctx.fillText(line, (b.x + 11) * scaleX, (b.y + offsetY) * scaleY);
      });
    });

    const cycle = (pulseStep % 90) / 90;
    ctx.fillStyle = scene.color;

    if (cycle < 0.45) {
      const t = cycle / 0.45;
      const dotX = (118 + t * 34) * scaleX;
      ctx.beginPath();
      ctx.arc(dotX, 102 * scaleY, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const t = (cycle - 0.45) / 0.55;
      const targetYs = [52, 102, 152];
      targetYs.forEach((ty) => {
        const dotX = (242 + t * 36) * scaleX;
        const dotY = (102 + (ty - 102) * t) * scaleY;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 3.6 * scale, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    pulseStep++;
  }

  document.getElementById("btn-scene").addEventListener("click", (e) => {
    e.stopPropagation();
    sceneIdx = (sceneIdx + 1) % scenes.length;
  });

  // --- Project Detail Modal Logic ---
  const modal = document.getElementById("project-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalTags = document.getElementById("modal-tags");
  const modalParagraphs = document.getElementById("modal-paragraphs");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalGalleryBlock = document.getElementById("modal-gallery-block");
  const modalGallery = document.getElementById("modal-gallery");
  const modalRepoLink = document.getElementById("modal-repo-link");
  const modalStageControls = document.getElementById("modal-stage-controls");
  const modalCanvas = document.getElementById("modal-canvas");
  const modalCtx = modalCanvas.getContext("2d");
  const modalBody = modal.querySelector(".modal-body");

  modalCanvas.addEventListener("click", (e) => {
    if (activeModalProject !== "gps") return;
    const rect = modalCanvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 400;
    const clickY = ((e.clientY - rect.top) / rect.height) * 200;

    let closestIdx = -1;
    let minDist = 26;
    nodes.forEach((n, idx) => {
      const dist = Math.hypot(n.x - clickX, n.y - clickY);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== -1 && closestIdx !== startNodeIdx) {
      endNodeIdx = closestIdx;
      routeVariant = 0;
      gpsPulse = 0;
      refreshGpsRoutes();
    }
  });

  function renderModalControls(projectKey) {
    modalStageControls.innerHTML = "";

    if (projectKey === "gps") {
      const btnRoute = document.createElement("button");
      btnRoute.type = "button";
      btnRoute.textContent = translations[currentLang].btn_reroute;
      btnRoute.addEventListener("click", rerouteGps);

      const btnDir = document.createElement("button");
      btnDir.type = "button";
      btnDir.textContent = translations[currentLang].btn_swap_dir;
      btnDir.addEventListener("click", reverseGpsDirection);

      const btnDest = document.createElement("button");
      btnDest.type = "button";
      btnDest.textContent = translations[currentLang].btn_change_dest;
      btnDest.addEventListener("click", cycleGpsDestination);

      modalStageControls.append(btnRoute, btnDir, btnDest);
    } else if (projectKey === "store") {
      const btnQuery = document.createElement("button");
      btnQuery.type = "button";
      btnQuery.textContent = translations[currentLang].btn_query_id;
      btnQuery.addEventListener("click", queryNextStoreRecord);
      modalStageControls.appendChild(btnQuery);
    } else if (projectKey === "midi") {
      const btnScene = document.createElement("button");
      btnScene.type = "button";
      btnScene.textContent = translations[currentLang].btn_scene;
      btnScene.addEventListener("click", () => {
        sceneIdx = (sceneIdx + 1) % scenes.length;
      });
      modalStageControls.appendChild(btnScene);
    }
  }

  function populateModal(projectKey) {
    const project = projectDetails[projectKey];
    if (!project) return;

    const localized = project[currentLang];
    modalTitle.textContent = localized.title;
    modalRepoLink.href = project.repo;

    modalTags.innerHTML = "";
    project.tags.forEach((tagText) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tagText;
      modalTags.appendChild(span);
    });

    modalParagraphs.innerHTML = "";
    localized.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      modalParagraphs.appendChild(p);
    });

    modalHighlights.innerHTML = "";
    localized.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalGallery.innerHTML = "";
    if (localized.gallery && localized.gallery.length > 0) {
      modalGalleryBlock.style.display = "block";
      localized.gallery.forEach((media) => {
        if (media.type === "section") {
          const sec = document.createElement("div");
          sec.className = "gallery-section";

          const secTitle = document.createElement("h5");
          secTitle.className = "gallery-section-title";
          secTitle.textContent = media.title;
          sec.appendChild(secTitle);

          if (media.text) {
            const secText = document.createElement("p");
            secText.className = "gallery-section-text";
            secText.textContent = media.text;
            sec.appendChild(secText);
          }

          modalGallery.appendChild(sec);
          return;
        }

        const figure = document.createElement("figure");
        figure.className = "gallery-item";
        if (media.cover) figure.classList.add("is-photo");
        if (media.featured) figure.classList.add("is-featured");
        if (media.shot) figure.classList.add("is-shot");

        if (Array.isArray(media.images)) {
          const grid = document.createElement("div");
          grid.style.display = "grid";
          grid.style.gridTemplateColumns = "repeat(auto-fit, minmax(260px, 1fr))";
          grid.style.gap = "8px";
          grid.style.background = "#0b1020";

          media.images.forEach((src) => {
            const img = document.createElement("img");
            img.src = src;
            img.alt = media.title || media.caption || "";
            img.loading = "lazy";
            grid.appendChild(img);
          });

          figure.appendChild(grid);
        } else {
          const img = document.createElement("img");
          img.src = media.src;
          img.alt = media.title || media.caption || "";
          img.loading = "lazy";
          if (media.position) img.style.objectPosition = media.position;
          figure.appendChild(img);
        }

        if (media.title || media.caption) {
          const figcaption = document.createElement("figcaption");
          figcaption.className = "gallery-caption";

          if (media.title) {
            const capTitle = document.createElement("strong");
            capTitle.className = "gallery-caption-title";
            capTitle.textContent = media.title;
            figcaption.appendChild(capTitle);
          }

          if (media.caption) {
            const capText = document.createElement("span");
            capText.textContent = media.caption;
            figcaption.appendChild(capText);
          }

          figure.appendChild(figcaption);
        }

        modalGallery.appendChild(figure);
      });
    } else {
      modalGalleryBlock.style.display = "none";
    }

    renderModalControls(projectKey);

    if (projectKey === "gps") {
      renderGpsOnContext(modalCtx, modalCanvas.width, modalCanvas.height, true);
    } else if (projectKey === "store") {
      renderStoreOnContext(modalCtx, modalCanvas.width, modalCanvas.height);
    } else if (projectKey === "midi") {
      renderMidiOnContext(modalCtx, modalCanvas.width, modalCanvas.height);
    }
  }

  // --- Canvas Visibility & Loop Controller ---
  let isProjectsVisible = true;
  let gpsLoopActive = false;
  let midiLoopActive = false;

  function canRenderCanvases() {
    return !document.hidden && (isProjectsVisible || activeModalProject !== null);
  }

  function animateGps() {
    if (!canRenderCanvases()) {
      gpsLoopActive = false;
      return;
    }
    gpsLoopActive = true;

    if (activeModalProject === null) {
      renderGpsOnContext(gpsCtx, gpsCanvas.width, gpsCanvas.height, true);
    } else if (activeModalProject === "gps") {
      renderGpsOnContext(modalCtx, modalCanvas.width, modalCanvas.height, true);
    }

    gpsPulse++;
    requestAnimationFrame(animateGps);
  }

  function animateMidi() {
    if (!canRenderCanvases()) {
      midiLoopActive = false;
      return;
    }
    midiLoopActive = true;

    if (activeModalProject === null) {
      renderMidiOnContext(midiCtx, midiCanvas.width, midiCanvas.height);
    } else if (activeModalProject === "midi") {
      renderMidiOnContext(modalCtx, modalCanvas.width, modalCanvas.height);
    }

    requestAnimationFrame(animateMidi);
  }

  function resumeCanvasLoops() {
    if (!canRenderCanvases()) return;
    if (!gpsLoopActive) animateGps();
    if (!midiLoopActive) animateMidi();
  }

  function openProjectModal(projectKey) {
    activeModalProject = projectKey;
    populateModal(projectKey);
    if (modalBody) modalBody.scrollTop = 0;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();
    resumeCanvasLoops();
  }

  function closeProjectModal() {
    activeModalProject = null;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenis) lenis.start();
    resumeCanvasLoops();
  }

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a") || e.target.closest(".demo-trigger")) return;
      const key = card.getAttribute("data-project");
      openProjectModal(key);
    });
  });

  document.getElementById("modal-close").addEventListener("click", closeProjectModal);
  document.getElementById("modal-close-btn").addEventListener("click", closeProjectModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (cvPickerMenu && cvPickerMenu.classList.contains("open")) {
        setCvMenuOpen(false);
      }
      if (modal.classList.contains("open")) {
        closeProjectModal();
      }
    }
  });

  const projectsSection = gpsCanvas.closest("section");
  if (projectsSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isProjectsVisible = entries[0].isIntersecting;
        if (isProjectsVisible) resumeCanvasLoops();
      },
      { threshold: 0.05 }
    );
    observer.observe(projectsSection);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resumeCanvasLoops();
  });

  drawStore();
  resumeCanvasLoops();

  // --- Contact Form Handling (Web3Forms + FormSubmit de respaldo + mailto final) ---
  const contactForm = document.getElementById("contact-form");
  const submitBtn = contactForm.querySelector(".btn-submit");

  async function postJSON(url, payload, timeoutMs = 12000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(payload)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || String(data.success) !== "true") {
        throw new Error(data.message || `HTTP ${response.status}`);
      }
      return data;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function sendViaWeb3Forms({ name, email, message }) {
    return postJSON("https://api.web3forms.com/submit", {
      access_key: WEB3FORMS_KEY,
      subject: `Nuevo mensaje del Portafolio - ${name}`,
      from_name: "Portafolio Joaco Dev",
      name,
      email,
      replyto: email,
      message
    });
  }

  function sendViaFormSubmit({ name, email, message }) {
    return postJSON(FORMSUBMIT_URL, {
      name,
      email,
      message,
      _subject: `Nuevo mensaje del Portafolio - ${name}`,
      _replyto: email,
      _template: "table",
      _captcha: "false"
    });
  }

  function setFormStatus(key, failedPayload = null) {
    currentFormStatusKey = key;
    lastFailedPayload = failedPayload;
    renderFormStatus();
  }

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      message: document.getElementById("message").value.trim()
    };

    submitBtn.disabled = true;
    setFormStatus("form_sending");

    const senders = [sendViaWeb3Forms, sendViaFormSubmit];
    let sent = false;

    for (const send of senders) {
      try {
        await send(payload);
        sent = true;
        break;
      } catch (err) {
        console.warn(`[contacto] ${send.name} falló:`, err.message);
      }
    }

    if (sent) {
      setFormStatus("form_sent");
      contactForm.reset();
    } else {
      setFormStatus("form_error", payload);
    }

    submitBtn.disabled = false;
  });

  // --- Copiar correo al portapapeles ---
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    const defaultCopyIcon = copyEmailBtn.innerHTML;
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
        copyEmailBtn.classList.add("copied");
        copyEmailBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
        setTimeout(() => {
          copyEmailBtn.classList.remove("copied");
          copyEmailBtn.innerHTML = defaultCopyIcon;
        }, 1800);
      } catch (err) {
        console.warn("No se pudo copiar:", err);
      }
    });
  }

  // --- Centrado exacto al navegar desde el menú y footer ---
  document.querySelectorAll('.nav-links a[href^="#"], .footer-links a[href^="#"], .hero-actions a[href^="#"], a.logo[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const navHeight = document.querySelector(".navbar").offsetHeight || 72;
      const availableHeight = window.innerHeight - navHeight;
      const elementTop = getLayoutTop(targetEl);
      const elementHeight = targetEl.offsetHeight;

      let scrollTarget;
      if (elementHeight < availableHeight) {
        scrollTarget = elementTop - navHeight - (availableHeight - elementHeight) / 2;
      } else {
        scrollTarget = elementTop - navHeight - 24;
      }

      const finalTarget = Math.max(0, scrollTarget);

      if (lenis) {
        lenis.scrollTo(finalTarget, { duration: 1.4 });
      } else {
        window.scrollTo({ top: finalTarget, behavior: "smooth" });
      }
    });
  });
});