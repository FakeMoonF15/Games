// 1. Conexión a Supabase (pega aquí tus datos del botón "Connect")
const SUPABASE_URL = "https://jvebqobyliylftrtfitc.supabase.co";
const SUPABASE_KEY = "sb_publishable_tT3If97JgO-9wMNRvvFs4w_8VExUjyE";

const { createClient } = supabase;
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const IMAGEN_VACIA =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="#dcdcf5"/><text x="60" y="72" font-size="44" text-anchor="middle">🎮</text></svg>'
  );

const form = document.getElementById("formJuego");
const tituloForm = document.getElementById("tituloForm");
const inputNombre = document.getElementById("nombre");
const inputDescripcion = document.getElementById("descripcion");
const inputCosto = document.getElementById("costo");
const inputImagen = document.getElementById("imagen");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const buscador = document.getElementById("buscador");
const lista = document.getElementById("listaJuegos");

let juegos = [];
let idEditando = null;

// 2. Leer todos los juegos de la tabla
async function cargarJuegos() {
  const { data, error } = await db.from("juegos").select("*").order("id");
  if (error) {
    alert("No se pudieron cargar los juegos: " + error.message);
    return;
  }
  juegos = data;
}

function crearElemento(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function mostrar() {
  const filtro = buscador.value.trim().toLowerCase();
  const visibles = juegos.filter((j) => j.nombre.toLowerCase().includes(filtro));

  lista.innerHTML = "";

  if (visibles.length === 0) {
    const msg = juegos.length === 0
      ? "Aún no hay juegos. Agrega el primero con el formulario."
      : "No se encontraron juegos con ese nombre.";
    lista.appendChild(crearElemento("p", "vacio", msg));
    return;
  }

  visibles.forEach((juego) => {
    const tarjeta = crearElemento("article", "juego-tarjeta");

    const img = crearElemento("img", "juego-imagen");
    img.alt = juego.nombre;
    img.src = juego.imagen || IMAGEN_VACIA;
    img.onerror = () => { img.onerror = null; img.src = IMAGEN_VACIA; };

    const info = crearElemento("div", "juego-info");
    info.appendChild(crearElemento("h3", "juego-nombre", juego.nombre));
    info.appendChild(crearElemento("p", "juego-descripcion", juego.descripcion));
    info.appendChild(crearElemento("p", "juego-precio", "$" + Number(juego.costo).toFixed(2)));

    const acciones = crearElemento("div", "juego-acciones");
    const btnEditar = crearElemento("button", "btn-editar", "Editar");
    btnEditar.type = "button";
    btnEditar.addEventListener("click", () => editar(juego.id));
    const btnEliminar = crearElemento("button", "btn-eliminar", "Eliminar");
    btnEliminar.type = "button";
    btnEliminar.addEventListener("click", () => eliminar(juego.id));
    acciones.append(btnEditar, btnEliminar);

    info.appendChild(acciones);
    tarjeta.append(img, info);
    lista.appendChild(tarjeta);
  });
}

function limpiarFormulario() {
  form.reset();
  idEditando = null;
  tituloForm.textContent = "Agregar juego";
  btnGuardar.textContent = "Agregar juego";
}

function editar(id) {
  const juego = juegos.find((j) => j.id === id);
  if (!juego) return;
  idEditando = id;
  inputNombre.value = juego.nombre;
  inputDescripcion.value = juego.descripcion;
  inputCosto.value = juego.costo;
  inputImagen.value = juego.imagen || "";
  tituloForm.textContent = "Editar juego";
  btnGuardar.textContent = "Guardar cambios";
  form.scrollIntoView({ behavior: "smooth" });
  inputNombre.focus();
}

// 3. Borrar un juego de la tabla
async function eliminar(id) {
  const juego = juegos.find((j) => j.id === id);
  if (!juego || !confirm("¿Eliminar \"" + juego.nombre + "\"?")) return;

  const { error } = await db.from("juegos").delete().eq("id", id);
  if (error) {
    alert("No se pudo eliminar: " + error.message);
    return;
  }

  if (idEditando === id) limpiarFormulario();
  await cargarJuegos();
  mostrar();
}

// 4. Agregar o actualizar
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datos = {
    nombre: inputNombre.value.trim(),
    descripcion: inputDescripcion.value.trim(),
    costo: parseFloat(inputCosto.value),
    imagen: inputImagen.value.trim(),
  };

  if (!datos.nombre || !datos.descripcion || isNaN(datos.costo) || datos.costo < 0) {
    alert("Completa nombre, descripción y un precio válido.");
    return;
  }

  let resultado;
  if (idEditando === null) {
    resultado = await db.from("juegos").insert(datos);
  } else {
    resultado = await db.from("juegos").update(datos).eq("id", idEditando);
  }

  if (resultado.error) {
    alert("No se pudo guardar: " + resultado.error.message);
    return;
  }

  limpiarFormulario();
  await cargarJuegos();
  mostrar();
});

btnCancelar.addEventListener("click", limpiarFormulario);
buscador.addEventListener("input", mostrar);

// 5. Al abrir la página: traer los datos y dibujarlos
cargarJuegos().then(mostrar);
