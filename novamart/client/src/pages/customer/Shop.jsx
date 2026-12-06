import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productService } from '../../services/productService';
import ProductGrid from '../../components/ProductGrid';
import Pagination from '../../components/Pagination';
import Select from '../../components/Select';

const sortOptions = [
  { value: '',           label: 'Most Relevant' },
  { value: 'price_asc',  label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest',     label: 'Newest First' },
  { value: 'rating',     label: 'Top Rated' },
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = parseInt(searchParams.get('page') || '1');

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await productService.getProducts({ q, category, sort, minPrice, maxPrice, page, limit: 12 });
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [q, category, sort, minPrice, maxPrice, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    productService.getCategories().then(({ data }) => setCategories(data.categories || []));
  }, []);

  const clearFilters = () => setSearchParams({});

  const hasFilters = q || category || sort || minPrice || maxPrice;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {q ? `Results for "${q}"` : category ? 'Category Products' : 'All Products'}
          </h1>
          <p className="text-muted text-sm mt-1">{total} product{total !== 1 ? 's' : ''} found</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="btn-secondary flex items-center gap-2 text-sm sm:hidden"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>

          {/* Sort */}
          <Select
            value={sort}
            onChange={(v) => setParam('sort', v)}
            options={sortOptions}
            placeholder="Most Relevant"
            className="w-48"
          />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} sm:block w-56 flex-shrink-0`}>
          <div className="card p-5 sticky top-24">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-gray-900">Filters</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
                  <X size={12} /> Clear all
                </button>
              )}
            </div>

            {/* Search */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Search</label>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  defaultValue={q}
                  placeholder="Search…"
                  onKeyDown={(e) => { if (e.key === 'Enter') setParam('q', e.target.value); }}
                  className="input-field pl-9 py-2 text-sm"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="mb-5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Category</label>
              <div className="space-y-1.5">
                <button
                  onClick={() => setParam('category', '')}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${!category ? 'bg-brand-50 text-brand-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setParam('category', cat._id)}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg transition-colors ${category === cat._id ? 'bg-brand-50 text-brand-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Price Range</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  defaultValue={minPrice}
                  onBlur={(e) => setParam('minPrice', e.target.value)}
                  className="input-field py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  defaultValue={maxPrice}
                  onBlur={(e) => setParam('maxPrice', e.target.value)}
                  className="input-field py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1 min-w-0">
          <ProductGrid products={products} loading={loading} columns={3} />
          <Pagination page={page} totalPages={totalPages} onPageChange={(p) => setParam('page', p)} />
        </div>
      </div>
    </div>
  );
}
