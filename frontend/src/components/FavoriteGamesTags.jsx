import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { Icon } from './common.jsx';
import { favoriteGenreLabel } from '../lib/talent.js';
import { gamesForGenres } from '../lib/gameCatalog.js';
import {
  gamesForGenre,
  pruneFavoriteGames,
  topGamesForGenre,
  MAX_GAMES_PER_TYPE
} from '../lib/favoriteGames.js';

/**
 * Juegos favoritos por categoría. En el registro muestra un catálogo conocido
 * filtrado por género; en perfil y ajustes permite escribir títulos y ver las
 * sugerencias más repetidas entre la comunidad.
 *
 * En el registro las categorías son géneros; en el perfil son tipos de juego.
 * El valor viaja en `value` como { categoria: [titulo, titulo] }.
 */
export default function FavoriteGamesTags({
  categories = [],
  value = {},
  onChange,
  labelFor = favoriteGenreLabel,
  catalogSelector = false
}) {
  const { t, lang, users, user } = useApp();
  const [drafts, setDrafts] = useState({});

  const currentValue = pruneFavoriteGames(value, categories);

  const saveCategory = (category, games) => {
    onChange(pruneFavoriteGames({ ...currentValue, [category]: games }, categories));
  };

  const toggleCatalogGame = (category, name) => {
    const current = gamesForGenre(currentValue, category);
    if (current.some(item => item.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      saveCategory(category, current.filter(item => item.toLocaleLowerCase() !== name.toLocaleLowerCase()));
    } else if (current.length < MAX_GAMES_PER_TYPE) {
      saveCategory(category, [...current, name]);
    }
  };

  const addGame = (category, raw) => {
    const title = String(raw || '').trim();
    if (!title) return;
    const current = gamesForGenre(currentValue, category);
    if (current.length >= MAX_GAMES_PER_TYPE) return;
    if (current.some(name => name.toLocaleLowerCase() === title.toLocaleLowerCase())) return;
    saveCategory(category, [...current, title]);
    setDrafts(prev => ({ ...prev, [category]: '' }));
  };

  const removeGame = (category, name) =>
    saveCategory(category, gamesForGenre(currentValue, category).filter(item => item !== name));

  if (categories.length === 0) {
    return <p className="form-hint favgames-empty">{t('games.selectTypeHint')}</p>;
  }

  const others = (users || []).filter(person => person?.id !== user?.id);

  return (
    <div className="favgames">
      {categories.map(category => {
        const games = gamesForGenre(currentValue, category);
        const taken = new Set(games.map(name => name.toLocaleLowerCase()));
        const full = games.length >= MAX_GAMES_PER_TYPE;
        const catalogGames = catalogSelector ? gamesForGenres([category]) : [];
        const top = topGamesForGenre(others, category, 2);
        const label = labelFor(lang, category);
        const draft = drafts[category] || '';

        return (
          <section className="favgames-group" key={category} aria-labelledby={`favgames-${category}`}>
            <h4 className="favgames-title" id={`favgames-${category}`}>{label}</h4>

            {catalogSelector ? (
              <div className="favgames-catalog" role="group" aria-label={t('games.popularTitle')}>
                <p className="form-hint">{t('games.catalogHint')}</p>
                <ol className="favgames-top-list">
                  {catalogGames.map((item, index) => {
                    const isTaken = taken.has(item.title.toLocaleLowerCase());
                    const disabled = full && !isTaken;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`favgames-top-item${isTaken ? ' is-selected' : ''}`}
                          aria-pressed={isTaken}
                          disabled={disabled}
                          onClick={() => toggleCatalogGame(category, item.title)}
                        >
                          <span className="favgames-rank">{isTaken ? '✓' : index + 1}</span>
                          <span className="favgames-top-name">{item.title}</span>
                          <span className="favgames-top-count">{item.year}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <>

            <div className="favgames-tags" aria-live="polite">
              {games.length === 0 && <span className="form-hint">{t('games.noGamesYet')}</span>}
              {games.map(name => (
                <span className="favgames-tag" key={name}>
                  {name}
                  <button
                    type="button"
                    className="favgames-remove"
                    aria-label={t('games.remove', { name })}
                    onClick={() => removeGame(category, name)}
                  >
                    <Icon name="x" size={12} />
                  </button>
                </span>
              ))}
            </div>

            <div className="favgames-input-row">
              <input
                type="text"
                value={draft}
                maxLength={80}
                disabled={full}
                placeholder={full ? t('games.maxReached') : t('games.pickPlaceholder')}
                aria-label={`${label}: ${t('games.addLabel')}`}
                onChange={event => setDrafts(prev => ({ ...prev, [category]: event.target.value }))}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addGame(category, draft);
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={full || !draft.trim()}
                onClick={() => addGame(category, draft)}
              >
                {t('games.addLabel')}
              </button>
            </div>

            <div className="favgames-top">
              <span className="favgames-top-title">{t('games.topTitle')}</span>
              {top.length === 0 ? (
                <span className="form-hint">{t('games.topEmpty')}</span>
              ) : (
                <ol className="favgames-top-list">
                  {top.map((item, index) => {
                    const isTaken = taken.has(item.name.toLocaleLowerCase());
                    return (
                      <li key={item.name}>
                        <button
                          type="button"
                          className="favgames-top-item"
                          disabled={full || isTaken}
                          onClick={() => addGame(category, item.name)}
                          title={isTaken ? t('games.alreadyAdded') : t('games.addTop', { name: item.name })}
                        >
                          <span className="favgames-rank">{index + 1}</span>
                          <span className="favgames-top-name">{item.name}</span>
                          <span className="favgames-top-count">{t('games.peopleCount', { n: item.count })}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
