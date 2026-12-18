import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { SkeletonProductGrid } from '../components/SkeletonCard';
import { productAPI, categoryAPI } from '../services/api';
import '../styles/Products.css';

const PRICE_PRESETS = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under $50', min: '', max: '50' },
  { label: '$50 – $250', min: '50', max: '250' },
  { label: '$250 – $1,000', min: '250', max: '1000' },
  { label: '$1,000+', min: '1000', max: '' },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('category') || '';
  const sortParam = searchParams.get('sort') || 'createdAt-desc';
  const [sortBy, sortDir] = sortParam.split('-');

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    categoryAPI.getAll()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        let res;
        if (searchQuery) {
          res = await productAPI.search(searchQuery, page, 12);
        } else if (categoryFilter) {
          res = await productAPI.getByCategory(categoryFilter, page, 12);
        } else {
          res = await productAPI.getAll(page, 12, sortBy || 'createdAt', sortDir || 'desc');
        }
        setProducts(res.data?.content || []);
        setTotalPages(res.data?.totalPages || 0);
        setTotalElements(res.data?.totalElements || 0);
      } catch {
        setError('Could not load products. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, sortBy, sortDir, searchQuery, categoryFilter]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const effective = Number(p.discountPrice ?? p.price ?? 0);
      if (minPrice !== '' && effective < Number(minPrice)) return false;
      if (maxPrice !== '' && effective > Number(maxPrice)) return false;
      return true;
    });
  }, [products, minPrice, maxPrice]);

  const activeCategoryName = useMemo(() => {
    if (!categoryFilter) return '';
    return categories.find((c) => String(c.id) === String(categoryFilter))?.name || 'Category';
  }, [categories, categoryFilter]);

  const handleCategoryChange = (catId) => {
    setPage(0);
    const next = new URLSearchParams();
    if (catId) next.set('category', catId);
    if (sortParam && !catId) next.set('sort', sortParam);
    setSearchParams(next);
    setFiltersOpen(false);
  };

  const handleSortChange = (val) => {
    setPage(0);
    const next = new URLSearchParams(searchParams);
    next.set('sort', val);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    const trimmed = localSearch.trim();
    if (trimmed) {
      setSearchParams({ search: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const clearAllFilters = () => {
    setPage(0);
    setLocalSearch('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };

  const hasActiveFilter = Boolean(searchQuery || categoryFilter || minPrice || maxPrice);

  return (
    <div className="products-page container">
      {/* Header */}
      <div className="products-header">
        <div>
          <h1>
            {searchQuery
              ? `Search results for "${searchQuery}"`
              : activeCategoryName
              ? activeCategoryName
              : sortParam === 'createdAt-desc'
              ? 'Shop All Products'
              : 'All Products'}
          </h1>
          <p className="products-count">
            {loading
              ? 'Loading catalog...'
              : `Showing ${filteredProducts.length} of ${totalElements} product${totalElements === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="products-toolbar">
          <form className="inline-search" onSubmit={handleSearchSubmit}>
            <Search size={16} className="inline-search-icon" />
            <input
              type="search"
              placeholder="Search products..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
          </form>

          <button
            type="button"
            className="btn btn-secondary btn-sm mobile-filter-btn"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>

          <select
            className="sort-select"
            value={sortParam}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Sort products"
            disabled={Boolean(searchQuery || categoryFilter)}
            title={searchQuery || categoryFilter ? 'Sorting applies to All Products view' : 'Sort products'}
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Top Rated</option>
            <option value="name-asc">Name: A – Z</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilter && (
        <div className="active-filters-bar">
          {searchQuery && (
            <span className="filter-chip">
              Search: {searchQuery}
              <button type="button" onClick={() => { setLocalSearch(''); setSearchParams({}); }} aria-label="Clear search">
                <X size={13} />
              </button>
            </span>
          )}
          {activeCategoryName && (
            <span className="filter-chip">
              Category: {activeCategoryName}
              <button type="button" onClick={() => handleCategoryChange('')} aria-label="Clear category">
                <X size={13} />
              </button>
            </span>
          )}
          {(minPrice || maxPrice) && (
            <span className="filter-chip">
              Price: ${minPrice || '0'} – {maxPrice ? `$${maxPrice}` : 'Any'}
              <button type="button" onClick={() => { setMinPrice(''); setMaxPrice(''); }} aria-label="Clear price filter">
                <X size={13} />
              </button>
            </span>
          )}
          <button type="button" className="clear-all-btn" onClick={clearAllFilters}>
            Reset All
          </button>
        </div>
      )}

      <div className="products-layout">
        {/* Sidebar Filters */}
        <aside className={`products-sidebar ${filtersOpen ? 'open' : ''}`}>
          <div className="sidebar-head">
            <h3><SlidersHorizontal size={17} /> Filters</h3>
            <button type="button" className="sidebar-close" onClick={() => setFiltersOpen(false)} aria-label="Close filters">
              <X size={18} />
            </button>
          </div>

          <div className="filter-block">
            <h4>Categories</h4>
            <div className="filter-list">
              <button
                type="button"
                className={`filter-option ${!categoryFilter ? 'active' : ''}`}
                onClick={() => handleCategoryChange('')}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  className={`filter-option ${String(categoryFilter) === String(cat.id) ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <h4>Price Range</h4>
            <div className="price-inputs">
              <input
                type="number"
                min="0"
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                aria-label="Minimum price"
              />
              <span>–</span>
              <input
                type="number"
                min="0"
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                aria-label="Maximum price"
              />
            </div>
            <div className="price-presets">
              {PRICE_PRESETS.map((preset) => {
                const isSelected = minPrice === preset.min && maxPrice === preset.max;
                return (
                  <button
                    type="button"
                    key={preset.label}
                    className={`preset-btn ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setMinPrice(preset.min);
                      setMaxPrice(preset.max);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <p className="filter-hint">Filters loaded results on the current page.</p>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="products-main">
          {error ? (
            <div className="alert-banner alert-error">{error}</div>
          ) : loading ? (
            <SkeletonProductGrid count={8} />
          ) : filteredProducts.length === 0 ? (
            <div className="no-results-card">
              <div className="empty-state-box">
                <PackageSearch size={30} />
              </div>
              <h2>No products found</h2>
              <p>We couldn't find any products matching your current search or filter criteria.</p>
              <button type="button" className="btn btn-primary btn-md" onClick={clearAllFilters}>
                Clear Filters &amp; Browse All
              </button>
            </div>
          ) : (
            <>
              <div className="products-catalog-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="pagination" aria-label="Product pagination">
                  <button
                    type="button"
                    className="page-btn"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>

                  <div className="page-numbers">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        type="button"
                        key={i}
                        className={`page-num ${page === i ? 'active' : ''}`}
                        onClick={() => setPage(i)}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="page-btn"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </nav>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
