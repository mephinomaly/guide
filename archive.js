let stories = [];
let charactersById = new Map();
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function populateCharacterFilters(characters) {
  const characterGrid = document.getElementById("character-filter-grid");
  if (!characterGrid) return;
  characterGrid.replaceChildren();
  characters.forEach(character => {
    const label = createElement("label", "character-chip");
  const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = "character";
    checkbox.value = character.id;
    const content = createElement("span", "character-chip-content");

    if (character.image) {
      const image = document.createElement("img");
      image.src = character.image;
      image.alt = "";
      image.loading = "lazy";
      content.appendChild(image);
    }

    label.appendChild(checkbox);
    label.appendChild(content);
    characterGrid.appendChild(label);
  });

}
function renderStories() {
  const grid = document.getElementById("story-grid");

  const getSelected = name => [
    ...document.querySelectorAll(
      `input[name="${name}"]:checked`
    )
  ].map(input => input.value.toLowerCase());

  const selectedEras = getSelected("era");
  const selectedTypes = getSelected("storyType");
  const selectedUnits = getSelected("unit");
  const selectedCharacters = getSelected("character");
  const selectedSeasons = getSelected("season");
  const selectedImportance = getSelected("importance");

  const searchInput = document.getElementById("story-search");
  const search = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const filteredStories = stories.filter(story => {
    const storyCharacters = (story.characters || [])
      .map(id => charactersById.get(id))
      .filter(Boolean);

    const characterNames = storyCharacters.map(
      character => character.name
    );
    const searchableText = [
      story.title,
      story.era,
      story.storyType,
      story.storyTypeTitle,
      story.season,
      story.summary,
      ...(story.keyTakeaways || []),
      ...(story.characters || []),
      ...characterNames,
      ...(Array.isArray(story.unit)
        ? story.unit
        : [story.unit || ""])
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(search);
    const matchesEra =
      selectedEras.length === 0 ||
      selectedEras.includes((story.era || "").toLowerCase());
    const matchesType =
      selectedTypes.length === 0 ||
      selectedTypes.includes((story.storyType || "").toLowerCase());
    const storyUnits = [
      ...(Array.isArray(story.unit)
        ? story.unit
        : [story.unit || ""]),
      ...storyCharacters.map(character => character.unit || "")
    ].map(unit => unit.toLowerCase()).filter(Boolean);
    const matchesUnit =
      selectedUnits.length === 0 ||
      selectedUnits.some(unit => storyUnits.includes(unit));
    const matchesCharacters = selectedCharacters.every(id =>
      (story.characters || []).includes(id)
    );
    const matchesSeason =
      selectedSeasons.length === 0 ||
      selectedSeasons.includes((story.season || "").toLowerCase());
    const matchesImportance =
      selectedImportance.length === 0 ||
      selectedImportance.includes(String(story.importance));
    return (
      matchesSearch &&
      matchesEra &&
      matchesType &&
      matchesUnit &&
      matchesCharacters &&
      matchesSeason &&
      matchesImportance
    );
  });
 const resultCount = document.getElementById("story-result-count");
if (resultCount) {
  const hasSearch = search !== "";
  const hasFilters =
    selectedEras.length > 0 ||
    selectedTypes.length > 0 ||
    selectedUnits.length > 0 ||
       selectedCharacters.length > 0 ||
       selectedSeasons.length > 0 ||
       selectedImportance.length > 0;
  if (!hasSearch && !hasFilters) {
    resultCount.textContent = filteredStories.length +
          (filteredStories.length === 1 ? " story available" : " stories available");
  } else {
    resultCount.textContent = filteredStories.length +
               (filteredStories.length === 1 ? " story found" : " stories found");
  }
}
  grid.replaceChildren();
  if (filteredStories.length === 0) {
    grid.appendChild(
      createElement(
        "p",
        "empty-state",
        "No stories found. Try changing your search or filters."
      )
    );
    return;
  }
  filteredStories.forEach(story => {
    const card = createStoryCard(story, charactersById);
    grid.appendChild(card);
  });
}
  


function createStoryCard(story, charactersById) {
  const card = createElement("article", "story-card");
 
 
  const imageWrapper = createElement("div", "card-pair-wrapper");
  const imageStick = createElement("div", "card-pair-stick");

  const unbloomed = createElement(
    "div",
    "card-single card-unbloomed"
  );

  const unbloomedImage = createElement("img");
  unbloomedImage.src = story.image;
  unbloomedImage.alt = story.title + " unbloomed artwork";
  unbloomedImage.loading = "lazy";
  unbloomed.appendChild(unbloomedImage);
  imageStick.appendChild(unbloomed);
  if (story.hoverImage) {
    const bloomed = createElement(
      "div",
      "card-single card-bloomed"
    );

    const bloomedImage = createElement("img");
    bloomedImage.src = story.hoverImage;
    bloomedImage.alt = story.title + " bloomed artwork";
    bloomedImage.loading = "lazy";

    bloomed.appendChild(bloomedImage);
    imageStick.appendChild(bloomed);
  }

  imageWrapper.appendChild(imageStick);
  card.appendChild(imageWrapper);

  if (story.hoverImage && window.matchMedia("(hover: none), (pointer: coarse)"
                                            ).matches){
    imageWrapper.setAttribute("role", "button");
    imageWrapper.setAttribute("tabindex", "0");
    imageWrapper.setAttribute("aria-pressed", "false");
    imageWrapper.setAttribute(
      "aria-label",
      "Show bloomed artwork for " + story.title
      );

    function toggleArtwork(){
      const isBloomed = imageWrapper.classList.toggle("is-bloomed");
      imageWrapper.setAttribute(
        "aria-pressed",
        String(isBloomed)
        );
      imageWrapper.setAttribute(
        "aria-label",
        isBloomed
        ? "Show unbloomed artwork for " + story.title
        : "Show bloomed artwork for " + story.title
        );
    }
    imageWrapper.addEventListener("click", toggleArtwork);
    imageWrapper.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleArtwork();
      }
    });
  }
        

  const content = createElement("div", "story-content");
  content.appendChild(
    createElement("h3", "story-title", story.title)
  );
  content.appendChild(
  createElement(
    "p",
    "story-storyTypeTitle",
    story.storyTypeTitle || story.storyType || ""
  )
);
const importance = Math.max(0, Math.min(5, Number(story.importance) || 0));
content.appendChild(
  createElement(
    "p",
    "story-stars",
    "✦".repeat(importance) + "✧".repeat(5 - importance)
  )
);
  const characterContainer = createElement(
    "div",
    "story-characters"
  );

  (story.characters || []).forEach(characterId => {
    const character = charactersById.get(characterId);

    if (!character) {
      console.warn("Character not found:", characterId);
      return;
    }

    const icon = createElement("img");
    icon.src = character.image;
    icon.alt = character.name;
    icon.title = character.name;
    icon.loading = "lazy";

    characterContainer.appendChild(icon);
  });

  content.appendChild(characterContainer);
  const summary = createElement("div", "story-summary");
  
  summary.appendChild(
    createElement("p", null, story.summary || "")
  );
  content.appendChild(summary);
  card.appendChild(content);
    const links = createElement("div", "story-card-links");
  const translationButton = document.createElement("a");
  translationButton.className = "nav-link";
  if (story.translator) {
  translationButton.textContent =
    "Translation by " + story.translator;
} else {
  translationButton.textContent = "Translation";
}
  translationButton.href = story.translationUrl || "#";
  translationButton.target = "_blank";
  translationButton.rel = "noopener noreferrer";

  /*rei pointers*/
  const pointersButton = document.createElement("button");
  pointersButton.type = "button";
  pointersButton.className = "nav-link rei-pointers-button";
  pointersButton.textContent = "Rei Pointers +";
  pointersButton.setAttribute("aria-expanded", "false");
  const pointersDropdown = createElement(
    "div",
    "rei-pointers-dropdown"
    );
  pointersDropdown.hidden = true;
  const pointersInfo = createElement (
    "div",
    "rei-pointers-info"
    );
  pointersInfo.textContent = story.reiPointers || "Rei Pointers TBA";
  pointersDropdown.appendChild(pointersInfo);
  pointersButton.addEventListener("click", () => {
    const isOpen = pointersDropdown.hidden;
    pointersDropdown.hidden = !isOpen;
    pointersButton.textContent = isOpen
    ? "Rei Pointers -"
      : "Rei Pointers +";
    pointersButton.setAttribute (
      "aria-expanded",
      String(isOpen)
      );
  });
  links.appendChild(translationButton);
  links.appendChild(pointersButton);

  card.appendChild(links);
  card.appendChild(pointersDropdown);

  return card;
}
async function loadStories() {
  const grid = document.getElementById("story-grid");

  try {
    const response = await fetch("./data/stories.json");

    if (!response.ok) {
      throw new Error("Error in stories.json. Please contact the site admin ASAP: " + response.status);
    }

    const data = await response.json();

    stories = data.stories || [];

    const characters = data.characters || [];

    populateCharacterFilters(characters);

    charactersById = new Map(
      characters.map(character => [
        character.id,
        character
      ])
    );

    renderStories();

  } catch (error) {
    console.error(error);
    grid.textContent =
      "Couldn't load the stories. Please check stories.json.";
  }
}
const filterForm = document.getElementById("guide-filter-form");
if (filterForm) {
  filterForm.addEventListener("change", renderStories);

  filterForm.addEventListener("reset", () => {
    const searchInput = document.getElementById("story-search");
    if (searchInput) {
      searchInput.value = "";
    }
    requestAnimationFrame(renderStories);
  });
}
const searchInput = document.getElementById("story-search");
if (searchInput) {
  searchInput.addEventListener("input", renderStories);
}
loadStories();
const themeToggle = document.querySelector(".theme-toggle");
if (themeToggle) {
  const themeIcon = themeToggle.querySelector(".theme-icon");
  function updateThemeIcon() {
    const isDark = document.documentElement.dataset.theme === "dark";
    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀" : "☾";
    }
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  }
  updateThemeIcon();
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    const newTheme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem("guide-theme", newTheme);
    updateThemeIcon();
  });
}
