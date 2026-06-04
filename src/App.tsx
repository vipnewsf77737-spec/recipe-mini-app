import { useEffect, useMemo, useState } from "react";
import { recipes } from "./data/recipes";
import "./styles.css";

const FAVORITES_STORAGE_KEY = "favoriteRecipeIds";

type CurrentTab = "home" | "catalog" | "favorites";

function App() {
    useEffect(() => {
    const telegram = window.Telegram?.WebApp;

    if (!telegram) {
      return;
    }

    telegram.ready();
    telegram.expand();
  }, []);
  const [currentTab, setCurrentTab] = useState<CurrentTab>("home");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Все");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);

    if (!savedFavorites) {
      return [];
    }

    try {
      return JSON.parse(savedFavorites) as string[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const categories = useMemo<string[]>(() => {
    return ["Все", ...Array.from(new Set(recipes.map((recipe) => recipe.category)))];
  }, []);

  const popularCategories = categories.filter((category) => category !== "Все");

  const latestRecipes = useMemo(() => {
    return recipes.slice(0, 3);
  }, []);

  const toggleFavorite = (recipeId: string) => {
    setFavoriteIds((currentFavoriteIds) => {
      if (currentFavoriteIds.includes(recipeId)) {
        return currentFavoriteIds.filter((id) => id !== recipeId);
      }

      return [...currentFavoriteIds, recipeId];
    });
  };

  const openRandomRecipe = () => {
    const randomRecipe = recipes[Math.floor(Math.random() * recipes.length)];
    setSelectedRecipeId(randomRecipe.id);
  };

  const openCategory = (category: string) => {
    setSelectedCategory(category);
    setCurrentTab("catalog");
  };

  const filteredRecipes = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    return recipes.filter((recipe) => {
      const matchesCategory =
        selectedCategory === "Все" || recipe.category === selectedCategory;

      const searchableText = [
        recipe.title,
        recipe.description,
        recipe.category,
        recipe.tags.join(" "),
        recipe.ingredients.join(" "),
        recipe.steps.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        normalizedSearch === "" || searchableText.includes(normalizedSearch);

      const matchesFavorites =
        currentTab !== "favorites" || favoriteIds.includes(recipe.id);

      return matchesCategory && matchesSearch && matchesFavorites;
    });
  }, [search, selectedCategory, currentTab, favoriteIds]);

  const selectedRecipe = selectedRecipeId
    ? recipes.find((recipe) => recipe.id === selectedRecipeId)
    : null;

  const renderRecipeCard = (recipe: (typeof recipes)[number]) => {
    const isFavorite = favoriteIds.includes(recipe.id);

    return (
      <article
        key={recipe.id}
        className="recipeCard"
        onClick={() => setSelectedRecipeId(recipe.id)}
      >
        <div className="recipeImageWrap">
          <img src={recipe.imageUrl} alt={recipe.title} />

          <button
            className={isFavorite ? "favoriteButton active" : "favoriteButton"}
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(recipe.id);
            }}
            aria-label={
              isFavorite ? "Убрать из избранного" : "Добавить в избранное"
            }
          >
            ♥
          </button>
        </div>

        <div className="recipeCardContent">
          <div className="recipeMeta">
            <span>{recipe.category}</span>
            <span>{recipe.cookingTimeMinutes} мин</span>
          </div>

          <h2>{recipe.title}</h2>
          <p>{recipe.description}</p>

          <div className="tags">
            {recipe.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        </div>
      </article>
    );
  };

  if (selectedRecipe) {
    const isFavorite = favoriteIds.includes(selectedRecipe.id);

    return (
      <main className="app">
        <button className="backButton" onClick={() => setSelectedRecipeId(null)}>
          ← Назад
        </button>

        <article className="recipePage">
          <img
            className="recipeHero"
            src={selectedRecipe.imageUrl}
            alt={selectedRecipe.title}
          />

          <div className="recipePageContent">
            <div className="recipePageTop">
              <div className="recipeMeta">
                <span>{selectedRecipe.category}</span>
                <span>{selectedRecipe.cookingTimeMinutes} мин</span>
              </div>

              <button
                className={isFavorite ? "favoriteButton active" : "favoriteButton"}
                onClick={() => toggleFavorite(selectedRecipe.id)}
                aria-label={
                  isFavorite ? "Убрать из избранного" : "Добавить в избранное"
                }
              >
                ♥
              </button>
            </div>

            <h1>{selectedRecipe.title}</h1>
            <p className="recipeDescription">{selectedRecipe.description}</p>

            <div className="recipeInfoGrid">
              <div>
                <strong>Время</strong>
                <span>{selectedRecipe.cookingTimeMinutes} мин</span>
              </div>

              {selectedRecipe.servings && (
                <div>
                  <strong>Порции</strong>
                  <span>{selectedRecipe.servings}</span>
                </div>
              )}

              <div>
                <strong>Категория</strong>
                <span>{selectedRecipe.category}</span>
              </div>
            </div>

            <div className="tags recipePageTags">
              {selectedRecipe.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>

            <section className="recipeSection">
              <h2>Ингредиенты</h2>
              <ul className="ingredientList">
                {selectedRecipe.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
            </section>

            <section className="recipeSection">
              <h2>Приготовление</h2>
              <ol className="stepList">
                {selectedRecipe.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>

            {selectedRecipe.sourceTelegramUrl && (
              <a
                className="telegramLink"
                href={selectedRecipe.sourceTelegramUrl}
                target="_blank"
                rel="noreferrer"
              >
                Открыть оригинальный пост в Telegram
              </a>
            )}
          </div>
        </article>
      </main>
    );
  }

  return (
    <main className="app withBottomNav">
      {currentTab === "home" && (
        <>
          <header className="header homeHeader">
            <p>Каталог рецептов</p>
            <h1>Что приготовим?</h1>
          </header>

          <section className="searchSection">
            <input
              className="searchInput"
              placeholder="Поиск: курица, салат, творог..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentTab("catalog");
              }}
            />
          </section>

          <section className="homeActions">
            <button
              className="homeActionButton"
              onClick={() => {
                setSelectedCategory("Все");
                setCurrentTab("catalog");
              }}
            >
              🔎 Все рецепты
            </button>

            <button className="homeActionButton" onClick={openRandomRecipe}>
              🎲 Случайный рецепт
            </button>
          </section>

          <section>
            <h2 className="sectionTitle">Категории</h2>

            <div className="homeCategoryGrid">
              {popularCategories.map((category) => (
                <button
                  key={category}
                  className="homeCategoryCard"
                  onClick={() => openCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="sectionTitle">Последние рецепты</h2>

            <div className="recipeGrid">
              {latestRecipes.map((recipe) => renderRecipeCard(recipe))}
            </div>
          </section>
        </>
      )}

      {currentTab !== "home" && (
        <>
          <header className="header">
            <h1>{currentTab === "favorites" ? "Избранное" : "Каталог"}</h1>
            <p>
              {currentTab === "favorites"
                ? "Ваши сохранённые рецепты"
                : "Поиск и фильтры по всем рецептам"}
            </p>
          </header>

          <section className="searchSection">
            <input
              className="searchInput"
              placeholder="Поиск: курица, салат, творог..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </section>

          <section className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  category === selectedCategory
                    ? "categoryButton active"
                    : "categoryButton"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </section>

          <section className="recipeGrid">
            {filteredRecipes.map((recipe) => renderRecipeCard(recipe))}
          </section>

          {filteredRecipes.length === 0 && (
            <p className="emptyText">
              {currentTab === "favorites"
                ? "В избранном пока ничего нет."
                : "Ничего не найдено. Попробуйте другой запрос."}
            </p>
          )}
        </>
      )}

      <nav className="bottomNav">
        <button
          className={currentTab === "home" ? "bottomNavButton active" : "bottomNavButton"}
          onClick={() => setCurrentTab("home")}
        >
          🏠
          <span>Главная</span>
        </button>

        <button
          className={
            currentTab === "catalog" ? "bottomNavButton active" : "bottomNavButton"
          }
          onClick={() => setCurrentTab("catalog")}
        >
          🔎
          <span>Каталог</span>
        </button>

        <button
          className={
            currentTab === "favorites" ? "bottomNavButton active" : "bottomNavButton"
          }
          onClick={() => setCurrentTab("favorites")}
        >
          ♥
          <span>Избранное</span>
        </button>
      </nav>
    </main>
  );
}

export default App;