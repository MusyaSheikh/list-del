import { useState } from 'react';
import type { CategoryId, StatusFilter, Task, ViewMode } from '../types/task';
import { CATEGORIES } from '../utils/categories';
import { CloseIcon, LayersIcon, SearchIcon } from './Icons';

interface TaskToolbarProps {
  tasks: Task[];
  statusFilter: StatusFilter;
  categoryFilter: CategoryId | 'all';
  viewMode: ViewMode;
  searchQuery: string;
  onStatusChange: (status: StatusFilter) => void;
  onCategoryChange: (cat: CategoryId | 'all') => void;
  onViewModeChange: (mode: ViewMode) => void;
  onSearchChange: (query: string) => void;
  onClearCompleted: () => void;
}

export function TaskToolbar({
  tasks,
  statusFilter,
  categoryFilter,
  viewMode,
  searchQuery,
  onStatusChange,
  onCategoryChange,
  onViewModeChange,
  onSearchChange,
  onClearCompleted,
}: TaskToolbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  if (tasks.length === 0) return null;

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - activeCount;

  const usedCategories = CATEGORIES.filter(
    (cat) => cat.id !== 'none' && tasks.some((task) => task.category === cat.id)
  );

  return (
    <div className="task-toolbar" aria-label="Фильтры и вид списка">
      <div className="toolbar-primary">
        <div className="status-tabs" role="tablist" aria-label="Статус задач">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            className={`status-tab${statusFilter === 'all' ? ' is-active' : ''}`}
            onClick={() => onStatusChange('all')}
          >
            <span>Все</span>
            <span className="tab-count">{tasks.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'active'}
            className={`status-tab${statusFilter === 'active' ? ' is-active' : ''}`}
            onClick={() => onStatusChange('active')}
          >
            <span>Активные</span>
            <span className="tab-count">{activeCount}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'completed'}
            className={`status-tab${statusFilter === 'completed' ? ' is-active' : ''}`}
            onClick={() => onStatusChange('completed')}
          >
            <span>Готовые</span>
            <span className="tab-count">{completedCount}</span>
          </button>
        </div>

        <div className="toolbar-utils">
          <button
            type="button"
            className={`util-btn${viewMode === 'grouped' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'grouped'}
            onClick={() => onViewModeChange(viewMode === 'grouped' ? 'order' : 'grouped')}
            title="Разделить список по категориям"
          >
            <LayersIcon />
            <span>По категориям</span>
          </button>

          <button
            type="button"
            className={`util-btn util-icon-only${searchOpen || searchQuery ? ' is-active' : ''}`}
            aria-label={searchOpen ? 'Скрыть поиск' : 'Поиск по задачам'}
            aria-expanded={searchOpen}
            onClick={() => {
              if (searchOpen && searchQuery) {
                onSearchChange('');
              }
              setSearchOpen((prev) => !prev);
            }}
          >
            <SearchIcon />
          </button>

          {completedCount > 0 && (
            <button
              type="button"
              className="util-btn util-clear-btn"
              onClick={onClearCompleted}
            >
              Очистить готовые
            </button>
          )}
        </div>
      </div>

      {(usedCategories.length > 0 || searchOpen) && (
        <div className="toolbar-secondary">
          {usedCategories.length > 0 && (
            <div className="category-filter-row" role="group" aria-label="Фильтр по категориям">
              <button
                type="button"
                className={`cat-filter-btn${categoryFilter === 'all' ? ' is-active' : ''}`}
                aria-pressed={categoryFilter === 'all'}
                onClick={() => onCategoryChange('all')}
              >
                Все темы
              </button>
              {usedCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cat-filter-btn${categoryFilter === cat.id ? ' is-active' : ''}`}
                  aria-pressed={categoryFilter === cat.id}
                  onClick={() => onCategoryChange(categoryFilter === cat.id ? 'all' : cat.id)}
                >
                  <span
                    className="cat-dot"
                    style={{ backgroundColor: cat.colorVar }}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          )}

          {searchOpen && (
            <div className="search-inline">
              <SearchIcon />
              <input
                type="search"
                className="search-input"
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Найти задачу или заметку"
                aria-label="Поиск по задачам и описаниям"
                autoFocus
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  aria-label="Очистить поиск"
                  onClick={() => onSearchChange('')}
                >
                  <CloseIcon size={13} />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
