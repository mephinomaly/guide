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
function applyFilters() {
  const getSelected = name => [
    ...document.querySelectorAll (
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
  const searchTerm = searchInput
  ? searchInput.value.trim().toLowerCase()
    : "";

         
         

  document.querySelectorAll(".story-card").forEach(card => {
    const matchesSearch = (card.dataset.search || "").includes(searchTerm);

const matchesEra =
  selectedEras.length === 0 ||
  selectedEras.includes(card.dataset.era.toLowerCase());
    const matchesType =
  selectedTypes.length === 0 ||
  selectedTypes.includes(card.dataset.storyType.toLowerCase());
     
    const storyUnits = card.dataset.unit.toLowerCase().split(" ");
    const matchesUnit =
      selectedUnits.length === 0 ||
      selectedUnits.some(unit => storyUnits.includes(unit));
     const storyCharacters = card.dataset.characters
      .toLowerCase()
      .split(" ");
     const matchesCharacters =
      selectedCharacters.length === 0 ||
      selectedCharacters.every(character =>
        storyCharacters.includes(character)
      );
     const matchesSeason =
      selectedSeasons.length === 0 ||
      selectedSeasons.includes(card.dataset.season.toLowerCase());
    const matchesImportance =
      selectedImportance.length === 0 ||
      selectedImportance.includes(card.dataset.importance);



 const isVisible =
      matchesSearch &&
      matchesEra &&
      matchesType &&
      matchesUnit &&
      matchesCharacters &&
      matchesSeason &&
      matchesImportance;

    card.classList.toggle("character-filter-hidden", !isVisible);
  });
}
  


function createStoryCard(story, charactersById) {
  const card = createElement("article", "story-card");
  card.dataset.characters = (story.characters || []).join(" ");
  card.dataset.era = story.era || "";
  card.dataset.storyType = story.storyType || "";
  card.dataset.season = story.season || "";
  card.dataset.importance = String(story.importance || "");
  card.dataset.unit = Array.isArray(story.unit)
  ? story.unit.join(" ")
    : (story.unit || "");

  const characterNames = (story.characters || []).map(id => {
    const character = charactersById.get(id);
    return character ? character.name : id;
  });
  card.dataset.search = [
    story.title,
    story.era,
    story.storyType,
    story.storyTypeTitle,
    story.season,
    ...(story.keyTakeaways || []),
    ...(story.characters || []),
    ...characterNames,
    ...(Array.isArray(story.unit) ? story.unit : [story.unit || ""])
    ].join(" ").toLowerCase();
 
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
  const importance = Number(story.importance) || 0;
  content.appendChild(
    createElement(
      "p",
      "story-stars",
      "⟡".repeat(Math.max(0, Math.min(5, importance)))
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
  summary.appendChild(createElement("b", null, "Summary"));
  summary.appendChild(
    createElement("p", null, story.summary || "")
  );
  content.appendChild(summary);
  card.appendChild(content);
  if (Array.isArray(story.keyTakeaways) &&
      story.keyTakeaways.length > 0) {

    const facts = createElement("div", "story-facts");

    facts.appendChild(
      createElement("b", null, "Key Takeaways")
    );
    const list = createElement("ul");
    story.keyTakeaways.forEach(point => {
      list.appendChild(createElement("li", null, point));
    });

    facts.appendChild(list);
    card.appendChild(facts);
  }

  return card;
}
async function loadStories() {
  const grid = document.getElementById("story-grid");
  try {
    const response = await fetch("./data/stories.json");
    if (!response.ok) {
      throw new Error("Could not load stories.json: " + response.status);
    }
    const data = await response.json();
    populateCharacterFilters(data.characters || []);
    const charactersById = new Map(
      (data.characters || []).map(character => [
        character.id,
        character
      ])
    );
    grid.replaceChildren();
    (data.stories || []).forEach(story => {
      const card = createStoryCard(story, charactersById);
      grid.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    grid.textContent =
      "Couldn't load the stories. Please check stories.json.";
  }
}
const filterForm = document.getElementById("guide-filter-form");
if (filterForm) {
  filterForm.addEventListener("change", applyFilters);
  filterForm.addEventListener("reset", () => {
    requestAnimationFrame(applyFilters);
  });
}
const searchInput = document.getElementById("story-search");
if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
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
