import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const CATEGORY_IMAGES = {
  electronics: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&q=80',
  fashion: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&q=80',
  accessories: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
  'home & living': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80',
  books: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80',
  'sports & fitness': 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80',
};

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600&q=80';

export default function CategoryCard({ category }) {
  const imageSrc =
    category.imageUrl ||
    CATEGORY_IMAGES[category.name?.toLowerCase()] ||
    FALLBACK_IMAGE;

  return (
    <Link to={`/products?category=${category.id}`} className="category-card">
      <div className="category-card-media">
        <img src={imageSrc} alt={category.name} loading="lazy" />
        <div className="category-card-overlay" />
      </div>
      <div className="category-card-body">
        <div className="category-card-head">
          <h3>{category.name}</h3>
          <span className="category-arrow">
            <ArrowUpRight size={16} />
          </span>
        </div>
        <p>{category.description || `Explore top ${category.name} items`}</p>
      </div>
    </Link>
  );
}
