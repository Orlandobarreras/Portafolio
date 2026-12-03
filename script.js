const URL_API = "https://portfolio-api-three-black.vercel.app/api/v1";
const MI_ID_ITSON = "268842"; 
const IMAGEN_POR_DEFECTO =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQfhGMS8Q7IR3EmBFw_bjB84_YQ5Lxd534RfOqFQSFbAMQ4muKf6YXKdC8&s=10";

const FRASES_ANIMADAS = [
  "Java/javascript",
  "HTML",
  "SQL",
];

const listaProyectos = document.getElementById("lista-proyectos");
const barraFiltros = document.getElementById("barra-filtros");
const contadorProyectos = document.getElementById("contador-proyectos");
const botonMenu = document.getElementById("boton-menu");
const enlacesMenu = document.getElementById("enlaces-menu");

let proyectosGuardados = [];

document.addEventListener("DOMContentLoaded", () => {

  configurarMenu();
  iniciarAnimaciones();
  cargarProyectos();
});

function configurarMenu() {
  botonMenu.addEventListener("click", () => {
    enlacesMenu.classList.toggle("activo");
  });

  enlacesMenu.querySelectorAll("a").forEach((enlace) => {
    enlace.addEventListener("click", () => enlacesMenu.classList.remove("activo"));
  });
}

function iniciarAnimaciones() {
  if (window.AOS) {
    AOS.init({ duration: 700, once: true, offset: 80 });
  }

  if (window.Typed) {
    new Typed("#texto-animado", {
      strings: FRASES_ANIMADAS,
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 1800,
      loop: true,
    });
  }
}

async function cargarProyectos() {
  const urlCompleta = `${URL_API}/publicProjects/${encodeURIComponent(MI_ID_ITSON)}`;

  try {
    const respuesta = await fetch(urlCompleta);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: No se pudieron obtener los proyectos.`);
    }

    const datos = await respuesta.json();
    const proyectosCrudos = Array.isArray(datos)
      ? datos
      : datos.projects || datos.data || [];

    proyectosGuardados = proyectosCrudos.map(limpiarProyecto);
    contadorProyectos.textContent = proyectosGuardados.length;

    if (proyectosGuardados.length === 0) {
      mostrarSinProyectos();
      return;
    }

    mostrarFiltros(proyectosGuardados);
    mostrarProyectos(proyectosGuardados);
  } catch (error) {
    console.error("Error al cargar proyectos:", error);
    mostrarError(error.message);
  }
}

function limpiarProyecto(proyecto) {
  const primeraImagen =
    Array.isArray(proyecto.images) && proyecto.images.length > 0
      ? proyecto.images[0]
      : null;

  const tecnologias = Array.isArray(proyecto.technologies)
    ? proyecto.technologies
    : typeof proyecto.technologies === "string"
      ? proyecto.technologies.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

  return {
    id: proyecto._id || proyecto.id || crypto.randomUUID(),
    titulo: proyecto.title || proyecto.name || "Proyecto sin título",
    descripcion: proyecto.description || "Sin descripción disponible.",
    tecnologias,
    repositorio: proyecto.repository || proyecto.repoUrl || proyecto.githubUrl || "",
    demo: proyecto.demoUrl || proyecto.liveUrl || proyecto.url || "",
    imagen: primeraImagen || proyecto.image || IMAGEN_POR_DEFECTO,
  };
}

function mostrarFiltros(proyectos) {
  const tecnologiasUnicas = [
    ...new Set(proyectos.flatMap((p) => p.tecnologias)),
  ].sort();

  if (tecnologiasUnicas.length === 0) {
    barraFiltros.innerHTML = "";
    return;
  }

  barraFiltros.innerHTML = "";
  const opciones = ["Todos", ...tecnologiasUnicas];

  opciones.forEach((tecnologia, indice) => {
    const boton = document.createElement("button");
    boton.className = `boton-filtro ${indice === 0 ? "activo" : ""}`;
    boton.textContent = tecnologia;

    boton.addEventListener("click", () => {
      barraFiltros.querySelectorAll(".boton-filtro").forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      const filtrados =
        tecnologia === "Todos"
          ? proyectosGuardados
          : proyectosGuardados.filter((p) => p.tecnologias.includes(tecnologia));

      mostrarProyectos(filtrados);
    });

    barraFiltros.appendChild(boton);
  });
}

function mostrarProyectos(proyectos) {
  listaProyectos.innerHTML = "";

  proyectos.forEach((proyecto, indice) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta-proyecto";
    tarjeta.setAttribute("data-aos", "fade-up");
    tarjeta.setAttribute("data-aos-delay", String((indice % 3) * 100));

    const imagen = document.createElement("img");
    imagen.className = "foto-proyecto";
    imagen.src = proyecto.imagen;
    imagen.alt = proyecto.titulo;
    imagen.loading = "lazy";
    imagen.onerror = () => {
      imagen.src = IMAGEN_POR_DEFECTO;
    };

    const cuerpo = document.createElement("div");
    cuerpo.className = "contenido-proyecto";

    const titulo = document.createElement("h3");
    titulo.className = "titulo-proyecto";
    titulo.textContent = proyecto.titulo;

    const descripcion = document.createElement("p");
    descripcion.className = "texto-proyecto";
    descripcion.textContent = proyecto.descripcion;

    const etiquetas = document.createElement("div");
    etiquetas.className = "etiquetas";
    proyecto.tecnologias.forEach((tec) => {
      const span = document.createElement("span");
      span.className = "etiqueta";
      span.textContent = tec;
      etiquetas.appendChild(span);
    });

    const pie = document.createElement("div");
    pie.className = "pie-proyecto";

    if (proyecto.repositorio) {
      const enlaceCodigo = document.createElement("a");
      enlaceCodigo.className = "enlace-proyecto";
      enlaceCodigo.href = proyecto.repositorio;
      enlaceCodigo.target = "_blank";
      enlaceCodigo.rel = "noopener noreferrer";
      enlaceCodigo.innerHTML = `<i class="fa-brands fa-github"></i> Resositorio en GitHub`;
      pie.appendChild(enlaceCodigo);
    }

    cuerpo.append(titulo, descripcion, etiquetas, pie);
    tarjeta.append(imagen, cuerpo);
    listaProyectos.appendChild(tarjeta);
  });

  if (window.AOS) {
    AOS.refresh();
  }
}

function mostrarSinProyectos() {
  listaProyectos.innerHTML = `
    <div class="caja-aviso">
      <i class="fa-regular fa-folder-open"></i>
      <h3>Aún no hay proyectos públicos</h3>
      <p>Agrega proyectos desde tu backoffice para que aparezcan aquí automáticamente.</p>
    </div>
  `;
}

function mostrarError(mensaje) {
  listaProyectos.innerHTML = `
    <div class="caja-aviso">
      <i class="fa-solid fa-triangle-exclamation"></i>
      <h3>No se pudieron cargar los proyectos</h3>
      <p>${limpiarTextoSeguro(mensaje)}</p>
      <button class="boton boton-borde" style="margin-top: 1rem;" onclick="cargarProyectos()">
        <i class="fa-solid fa-rotate-right"></i> Reintentar
      </button>
    </div>
  `;
}

function limpiarTextoSeguro(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}