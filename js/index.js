// ----------------------
// VARIABLE GLOBAL PARA DATOS JSON
// ----------------------
let datosJSON = {}; 
// Contendrá todos los datos cargados desde el archivo JSON, 
// como lenguas, idiomas, ciudades, profesiones, niveles de estudio, etc.
// Esto permite acceder a ellos desde cualquier función sin recargar el JSON.

// ----------------------
// VALIDACIONES
// ----------------------
const validarNIF = nif => /^[0-9]{8}[A-Za-z]$/.test(nif); 
// Comprueba que un NIF tenga exactamente 8 dígitos seguidos de una letra

const validarCP = cp => /^[0-9]{5}$/.test(cp); 
// Comprueba que el Código Postal tenga exactamente 5 dígitos

// ----------------------
// CLASE ALUMNO CON PROTOTYPE Y BUILDER
// ----------------------
function Alumno(nombre, apellidos, nif) {
  this.nombre = nombre;             
  this.apellidos = apellidos;       
  this.nif = nif;                   
  this.lenguaMaterna = '';          
  this.idiomas = [];                
  this.familiares = [];             
  this.direccion = {};              
  this.datosAcademicos = {};        
  this.infoMedica = {};             
  // Cada propiedad inicializa un campo del alumno
  // La información se irá llenando según los inputs del formulario
}

// Método que devuelve un resumen en HTML del alumno
Alumno.prototype.resumen = function() {
  // Genera un string HTML con toda la información del alumno y sus familiares
  return `
    <p><b>Nombre:</b> ${this.nombre} ${this.apellidos} (${this.nif})</p>
    <p><b>Lengua materna:</b> ${this.lenguaMaterna}</p>
    <p><b>Idiomas:</b> ${this.idiomas.join(', ')}</p>
    <p><b>Familiares:</b><br>${
      this.familiares.map(f =>
        `Nombre: ${f.nombre} ${f.apellidos} (${f.nif})<br>
         Profesión: ${f.profesion}<br>
         Ciudad nacimiento: ${f.ciudad}<br>
         Lengua materna: ${f.lenguaMaterna}<br>
         Idiomas: ${f.idiomas.join(', ')}` 
      ).join('<hr>') // Separador visual entre familiares
    }</p>
    <p><b>Dirección:</b> ${this.direccion.calle}, ${this.direccion.poblacion}, ${this.direccion.ciudad}, ${this.direccion.pais} - ${this.direccion.cp}</p>
    <p><b>Datos Académicos:</b> Colegio: ${this.datosAcademicos.colegio}, Nivel alcanzado: ${this.datosAcademicos.nivelAlcanzado}, Idiomas: ${this.datosAcademicos.idiomas.join(', ')}, Nivel solicitado: ${this.datosAcademicos.nivelSolicitado}</p>
    <p><b>Información Médica:</b> Alergias: ${this.infoMedica.alergias.join(', ')}, Medicación: ${this.infoMedica.medicacion}</p>
  `;
};

// ----------------------
// CARGA DE DATOS DESDE JSON
// ----------------------
async function cargarDatos() {
  // Carga los datos del archivo JSON de manera asíncrona
  const response = await fetch('json/index.json');
  datosJSON = await response.json(); 
  // Guardamos los datos globalmente para ser usados por selects, toggles y validaciones

  // Llenamos los selects de formulario con los datos cargados
  llenarSelect('lenguaMaternaAlumno', datosJSON.lenguas);      
  llenarSelect('nivelAlcanzado', datosJSON.niveles_estudio);  
  llenarSelect('nivelSolicitado', datosJSON.niveles_estudio); 

  // Generar botones toggle (checkbox con apariencia de botón) para idiomas y alergias
  generarBotonesToggle('idiomasAlumno', datosJSON.idiomas);
  generarBotonesToggle('idiomasEstudiados', datosJSON.idiomas);
  generarBotonesToggle('alergias', datosJSON.alergias);

  // Llenar select de países
  llenarSelect('paisAlumno', datosJSON.paises);

  // Actualiza las ciudades y poblaciones según la selección del país
  actualizarCiudades();
}

// ----------------------
// FUNCIONES AUXILIARES
// ----------------------

// Llena un select HTML usando el id del elemento y un array de valores
function llenarSelect(id, arr) {
  const sel = document.getElementById(id);
  sel.innerHTML = '<option value="" selected disabled>Seleccione una opción</option>' +
    arr.map(x => `<option value="${x}">${x}</option>`).join('');
}

// Llena un select pasado como elemento en lugar de por id
function llenarSelectElement(sel, arr){
  sel.innerHTML = '<option value="" selected disabled>Seleccione una opción</option>' +
                  arr.map(x=>`<option value="${x}">${x}</option>`).join('');
}

// Genera botones toggle (checkbox estilo botón) dentro de un contenedor por id
function generarBotonesToggle(containerId, array){
  const container = document.getElementById(containerId);
  container.innerHTML = ''; // Limpiamos contenido previo
  array.forEach(item=>{
    const input = document.createElement('input');
    input.type='checkbox';
    input.className='btn-check';
    input.id=`${containerId}_${item}`;
    input.autocomplete='off';
    const label=document.createElement('label');
    label.className='btn btn-outline-primary me-1 mb-1';
    label.htmlFor=input.id;
    label.innerText=item;
    container.appendChild(input);
    container.appendChild(label);
  });
}

// Misma función, pero recibe el contenedor como elemento y permite prefijo en ids
function generarBotonesToggleElement(container,array,prefix){
  container.innerHTML='';
  array.forEach(item=>{
    const input = document.createElement('input');
    input.type='checkbox';
    input.className='btn-check';
    input.id=`${prefix}_${item}`;
    input.autocomplete='off';
    const label=document.createElement('label');
    label.className='btn btn-outline-primary me-1 mb-1';
    label.htmlFor=input.id;
    label.innerText=item;
    container.appendChild(input);
    container.appendChild(label);
  });
}

// Devuelve un array con los valores de los checkboxes seleccionados en un contenedor
function obtenerSeleccionados(containerId){
  const container=document.getElementById(containerId);
  return Array.from(container.querySelectorAll('input[type="checkbox"]:checked'))
              .map(i=>i.id.split('_').pop()); // Extrae solo el nombre/valor final del id
}

// ----------------------
// FAMILIARES
// ----------------------

// Agregar un familiar dinámicamente al formulario
document.getElementById('agregarFamiliar').addEventListener('click', ()=>{
  const container = document.getElementById('familiaresContainer');
  const index = container.children.length + 1; // Número del nuevo familiar

  // HTML dinámico del familiar
  const html = `
  <div class="border p-3 mb-3 familiar">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <h5>Familiar ${index}</h5>
      <button type="button" class="btn btn-danger btn-sm eliminarFamiliar">Eliminar</button>
    </div>
    <!-- Campos del familiar -->
    <div class="mb-2">
      <label class="form-label">Nombre</label>
      <input type="text" class="form-control nombreFamiliar" placeholder="Nombre" required>
    </div>
    <div class="mb-2">
      <label class="form-label">Apellidos</label>
      <input type="text" class="form-control apellidosFamiliar" placeholder="Apellidos" required>
    </div>
    <div class="mb-2">
      <label class="form-label">NIF</label>
      <input type="text" class="form-control nifFamiliar" placeholder="Ejemplo: 12345678A" required>
    </div>
    <div class="mb-2">
      <label class="form-label">Profesión</label>
      <select class="form-select profesionFamiliar" required></select>
    </div>
    <div class="mb-2">
      <label class="form-label">Ciudad de nacimiento</label>
      <select class="form-select ciudadNacimientoFamiliar" required></select>
    </div>
    <div class="mb-2">
      <label class="form-label">Lengua materna</label>
      <select class="form-select lenguaMaternaFamiliar" required></select>
    </div>
    <div class="mb-2">
      <label class="form-label">Idiomas conocidos:</label>
      <div class="btn-group idiomasFamiliar" role="group"></div>
    </div>
  </div>`;

  // Insertamos el familiar en el contenedor
  container.insertAdjacentHTML('beforeend', html);
  const famDiv = container.lastElementChild;

  // Llenamos selects del familiar con datos del JSON
  llenarSelectElement(famDiv.querySelector('.profesionFamiliar'), datosJSON.profesiones);
  llenarSelectElement(famDiv.querySelector('.ciudadNacimientoFamiliar'), [].concat(...Object.values(datosJSON.ciudades)));
  llenarSelectElement(famDiv.querySelector('.lenguaMaternaFamiliar'), datosJSON.lenguas);

  // Generamos botones toggle para idiomas del familiar
  generarBotonesToggleElement(famDiv.querySelector('.idiomasFamiliar'), datosJSON.idiomas, `familiar_${index}_idioma`);

  // Botón para eliminar familiar
  famDiv.querySelector('.eliminarFamiliar').addEventListener('click', ()=>{
    famDiv.remove();
    // Re-numerar los familiares después de eliminar
    document.querySelectorAll('.familiar').forEach((f, i)=>{
      f.querySelector('h5').textContent = `Familiar ${i+1}`;
    });
  });
});

// ----------------------
// CIUDADES Y POBLACIONES DEPENDIENTES
// ----------------------
document.getElementById('paisAlumno').addEventListener('change', actualizarCiudades);
document.getElementById('ciudadAlumno').addEventListener('change', actualizarPoblaciones);

// Actualiza las ciudades según el país seleccionado
function actualizarCiudades(){
  const pais=document.getElementById('paisAlumno').value;
  llenarSelect('ciudadAlumno', datosJSON.ciudades[pais] || []);
  actualizarPoblaciones(); // Limpiar poblaciones si cambia la ciudad
}

// Actualiza las poblaciones según la ciudad seleccionada
function actualizarPoblaciones(){
  const ciudad=document.getElementById('ciudadAlumno').value;
  llenarSelect('poblacionAlumno', datosJSON.poblaciones[ciudad] || []);
}

// ----------------------
// ENVÍO FORMULARIO
// ----------------------
document.getElementById('formularioAlumno').addEventListener('submit', (e)=>{
  e.preventDefault(); // Evita el submit por defecto

  // Validación: al menos un familiar
  if(document.querySelectorAll('.familiar').length === 0){
    return alert('Debe agregar al menos un familiar.');
  }

  // Datos principales del alumno
  const nombre=document.getElementById('nombreAlumno').value.trim();
  const apellidos=document.getElementById('apellidosAlumno').value.trim();
  const nif=document.getElementById('nifAlumno').value.trim();

  // Validaciones básicas
  if(!nombre || !apellidos || !validarNIF(nif)) return alert('Datos del alumno incompletos o NIF inválido');
  if(!validarCP(document.getElementById('cpAlumno').value)) return alert('Código postal inválido');

  // Crear objeto Alumno y asignar propiedades
  const alumno=new Alumno(nombre,apellidos,nif);
  alumno.lenguaMaterna=document.getElementById('lenguaMaternaAlumno').value;
  alumno.idiomas=obtenerSeleccionados('idiomasAlumno');

  // Procesar familiares
  let validFam=true;// variable para validar los NIF
  document.querySelectorAll('.familiar').forEach(fam=>{ //Coge todos los div de la clase familiar
    const fNif=fam.querySelector('.nifFamiliar').value.trim();
    if(!validarNIF(fNif)){ validFam=false; return; } // Validar NIF familiar
    alumno.familiares.push({
      nombre: fam.querySelector('.nombreFamiliar').value.trim(),
      apellidos: fam.querySelector('.apellidosFamiliar').value.trim(),
      nif: fNif,
      profesion: fam.querySelector('.profesionFamiliar').value,
      ciudad: fam.querySelector('.ciudadNacimientoFamiliar').value,
      lenguaMaterna: fam.querySelector('.lenguaMaternaFamiliar').value,
      idiomas: Array.from(fam.querySelectorAll('input[type="checkbox"]:checked')).map(i=>i.id.split('_').pop())
    });
  });
  if(!validFam) return alert('Algún familiar tiene NIF inválido');

  // Dirección
  alumno.direccion={
    pais: document.getElementById('paisAlumno').value,
    ciudad: document.getElementById('ciudadAlumno').value,
    poblacion: document.getElementById('poblacionAlumno').value,
    calle: document.getElementById('direccionAlumno').value,
    cp: document.getElementById('cpAlumno').value
  };

  // Datos académicos
  alumno.datosAcademicos={
    colegio: document.getElementById('colegioAlumno').value,
    nivelAlcanzado: document.getElementById('nivelAlcanzado').value,
    idiomas: obtenerSeleccionados('idiomasEstudiados'),
    nivelSolicitado: document.getElementById('nivelSolicitado').value
  };

  // Información médica
  alumno.infoMedica={
    alergias: obtenerSeleccionados('alergias'),
    medicacion: document.getElementById('medicacion').value
  };

  // Mostrar resumen en modal Bootstrap
  document.getElementById('resumenAlumno').innerHTML = alumno.resumen();
  new bootstrap.Modal(document.getElementById('modalResumen')).show();
});

// ----------------------
// INICIALIZAR DATOS
// ----------------------
cargarDatos(); // Carga inicial del JSON, genera selects y botones toggle
