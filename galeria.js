(() => {
  const gallery = document.querySelector(".artemisa-gallery");
  const tabs = [...gallery.querySelectorAll('[role="tab"]')];
  const panel = gallery.querySelector('[role="tabpanel"]');
  const photo = gallery.querySelector(".artemisa-gallery__photo");
  const status = gallery.querySelector('[role="status"]');

  const caption = gallery.querySelector(".gallery-caption");
  const count = gallery.querySelector(".gallery-count");

  const albums = [
    [
      ["sala-social", "Sala común con comedor y ventanales hacia un patio ajardinado"],
      ["vestibulo", "Vestíbulo de residentes con sillones y vista al jardín interior"],
      ["piscina", "Piscina cubierta con ventanales hacia el patio"],
      ["gimnasio", "Gimnasio común con máquinas de cardio y equipo de fuerza"],
      ["billar", "Sala de juegos con mesa de billar"],
      ["parrillas", "Terraza común con parrilla, pérgola y mesa para compartir"]
    ],
    [
      ["fachada", "Fachada principal con balcones y jardineras"],
      ["entrada", "Entrada principal con acceso peatonal y jardineras"],
      ["estacionamiento", "Estacionamiento exterior con plazas y jardineras"],
      ["parque", "Parque cercano con árboles, bancas y senderos"]
    ],
    [
      ["sala-comedor", "Sala de estar y comedor integrados del departamento"],
      ["cocina", "Cocina contemporánea con acabados crema y de roble"],
      ["dormitorio", "Dormitorio principal con acabados de lino y roble"],
      ["dormitorio-secundario", "Dormitorio secundario con cama, escritorio y luz natural"],
      ["bano", "Baño principal con acabados de roble y travertino"],
      ["balcon-privado", "Balcón privado con mesa para dos y vista hacia el vecindario"]
    ]
  ];

  let albumIndex = 0;
  let photoIndex = 0;

  function showPhoto(index, announce = true) {
    const photos = albums[albumIndex];
    photoIndex = (index + photos.length) % photos.length;
    const [file, description] = photos[photoIndex];
    photo.src = `assets/galeria/${file}.webp`;
    photo.alt = description;
    caption.textContent = description;
    count.textContent = [photoIndex + 1, photos.length].map(value => String(value).padStart(2, "0")).join(" / ");
    if (announce) status.textContent = `Imagen ${photoIndex + 1} de ${photos.length}: ${description}`;
  }

  function selectAlbum(index, announce = true) {
    albumIndex = index;
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tabs[index].id);
    showPhoto(0, announce);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      if (albumIndex !== index) selectAlbum(index);
    });
    tab.addEventListener("keydown", (event) => {
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      const next = destinations[event.key];
      if (albumIndex !== next) selectAlbum(next);
      tabs[next].focus();
    });
  });

  gallery.querySelector(".artemisa-gallery__arrow--previous").addEventListener("click", () => showPhoto(photoIndex - 1));
  gallery.querySelector(".artemisa-gallery__arrow--next").addEventListener("click", () => showPhoto(photoIndex + 1));
  panel.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    showPhoto(photoIndex + (event.key === "ArrowLeft" ? -1 : 1));
  });
  selectAlbum(0, false);
})();
