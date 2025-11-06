const container = document.getElementById('pokemon-container');

// Botones de paginación
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const firstBtn = document.getElementById('first');
const lastBtn = document.getElementById('last');

// Acciones de filtrado
const nameInput = document.getElementById('nameFilter');
const idInput = document.getElementById('idFilter');
const typeSelect = document.getElementById('typeFilter');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');

let offset = 0;
const limit = 15;
let totalPokemons = 0;

// Función para obtener y mostrar los Pokémon
async function getPokemons() {
    try {
        let url = `http://localhost:3000/api/pokemons?offset=${offset}&limit=${limit}`;

        if (nameInput.value.trim()) url += `&name=${nameInput.value.trim().toLowerCase()}`;
        if (idInput.value.trim()) url += `&id=${idInput.value.trim()}`;
        if (typeSelect.value) url += `&type=${typeSelect.value}`;

        const res = await fetch(url);
        const data = await res.json();

        if (!data.ok) throw new Error('Error al obtener Pokémon');

        totalPokemons = data.total; // guardar el total de Pokémon
        console.log(data);

        container.innerHTML = '';

        data.results.forEach(p => {
            const card = document.createElement('div');
            card.className = 'bg-white shadow-lg rounded-2xl p-4 text-center hover:scale-105 transition-transform';
            card.innerHTML = `
        <img src="${p.sprite ? p.sprite : './assets/images/avatar-default.png'}" alt="${p.name}" class="mx-auto w-32 h-32">
        <h2 class="text-xl font-semibold capitalize mt-2">${p.name}</h2>
        <p class="text-gray-600">Tipo: ${p.types.map(t => t).join(', ')}</p>
      `;

            // Evento para abrir el modal con detalles del pokemon seleccionado
            card.addEventListener('click', () => abriModal(p.name));
            container.appendChild(card);
        });

        // Deshabilitar botones según sea necesario
        prevBtn.disabled = offset === 0;
        nextBtn.disabled = offset + limit >= totalPokemons;
        firstBtn.disabled = offset === 0;
        lastBtn.disabled = offset + limit >= totalPokemons;

    } catch (error) {
        console.error('Error al obtener los Pokémon:', error);
    }
}

//Funcion para abrir el modal
async function abriModal(pokemonSelect) {

    try {
        // Obtener los detalles del pokemon seleccionado
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonSelect}`);
        const pokemon = await res.json(); //datos del pokemon en formato json

        // elementos del modal
        document.getElementById('modal-name').textContent = pokemon.name;
        //document.getElementById('modal-img').src = pokemon.sprites.other['official-artwork'].front_default;
        document.getElementById('modal-id').textContent = pokemon.id;
        document.getElementById('modal-tipo').textContent = pokemon.types.map(t => t.type.name).join(', ');
        document.getElementById('modal-exp').textContent = pokemon.base_experience;
        document.getElementById('modal-altura').textContent = pokemon.height;
        document.getElementById('modal-peso').textContent = pokemon.weight;


        //array con las imagenes del pokemon para el slide en el modal
        const images = [
            pokemon.sprites.other['official-artwork'].front_default,
            pokemon.sprites.front_default,
            pokemon.sprites.back_default,
            pokemon.sprites.front_shiny,
        ].filter(Boolean); 

        carousel.innerHTML = ''; // limpiar el carrusel antes de agregar nuevas imágenes sino se acumulan
        images.forEach(url => {
            const img = document.createElement('img');
            img.src = url;
            img.className = 'w-40 h-40 md:w-48 md:h-48 object-contain flex-shrink-0';
            carousel.appendChild(img); 
        });

        // Se muestra el modal 
        document.getElementById('pokemon-modal').classList.remove('hidden');
    } catch (err) {
        console.error('Error al cargar detalle del Pokemon', err);
    }
}


// Eventos de los botones
prevBtn.addEventListener('click', () => {
    if (offset >= limit) {
        offset -= limit;
        getPokemons();
    }
});

nextBtn.addEventListener('click', () => {
    offset += limit;
    getPokemons();
});

firstBtn.addEventListener('click', () => {
    offset = 0;
    getPokemons();
});

lastBtn.addEventListener('click', () => {
    // Calcular offset para la última página
    offset = Math.floor((totalPokemons - 1) / limit) * limit;
    getPokemons();
});

searchBtn.addEventListener('click', () => {
    offset = 0;
    getPokemons();
});

clearBtn.addEventListener('click', () => {
    nameInput.value = '';
    idInput.value = '';
    typeSelect.value = '';
    offset = 0;
    getPokemons();
});

// Cargar al inicio
getPokemons();

// Evento para cerrar el modal
document.getElementById('close-modal').addEventListener('click', () => {
    document.getElementById('pokemon-modal').classList.add('hidden');
});

// Evento para cerrar el modal si se hace click fuera del modal
document.getElementById('pokemon-modal').addEventListener('click', (e) => {
    if (e.target.id === 'pokemon-modal') {
        document.getElementById('pokemon-modal').classList.add('hidden');
    }
});
