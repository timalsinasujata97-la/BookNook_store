// components/BookCard.jsx
// One book card: cover, price circle, title, author, Add to cart and Buy buttons.

import { coverUrl, hideBroken, won } from '../utils/helpers';
import { CartIcon, Icon } from './Icons';

export function BookCard({ book, picked, cardRef, onBuy, onAdd, onBuyNow }) {
  return (
    <article className={`book-card${picked ? ' is-picked' : ''}`} ref={cardRef}>
      <div className="cover-wrap">
        <img src={coverUrl(book.cover)} alt={`Cover of ${book.title}`} loading="lazy" onError={hideBroken} />
        {/* The circle only shows the price now; buying happens with the Buy button below */}
        <div className="price" aria-label={`Price: ${won(book.price)}`}>
          <span className="p-amt">{won(book.price)}</span>
        </div>
      </div>
      <div className="book-info">
        <span className="book-category">{book.category}</span>
        <h3>{book.title}</h3>
        <div className="author">{book.author}</div>
        <div className="card-actions">
          <button className="add-btn" type="button" onClick={() => onAdd(book)}>
            <CartIcon />Add to cart
          </button>
          {/* Buy: put one copy in the cart and go straight to the payment pop-up */}
          <button className="buy-btn" type="button" onClick={() => onBuyNow(book)} aria-label={`Buy ${book.title} now`}>
            <Icon name="bag" size={16} className="buy-icon" />Buy
          </button>
        </div>
      </div>
    </article>
  );
}
