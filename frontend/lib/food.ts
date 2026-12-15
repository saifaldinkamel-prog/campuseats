// Pictures for the UI. Photos are in public/food (free photos from Unsplash).

const COVERS: Record<string, { icon: string; image: string }> = {
  burgers: { icon: '🍔', image: '/food/cover-burgers.jpg' },
  pizza: { icon: '🍕', image: '/food/cover-pizza.jpg' },
  drinks: { icon: '🥤', image: '/food/cover-drinks.jpg' },
};

// Cover photo and small icon for a cuisine (restaurant cards, cuisine chips).
export function cuisineLook(cuisine: string) {
  return COVERS[cuisine] ?? { icon: '🍽️', image: '/food/hero.jpg' };
}

// Photo of a menu item, found by its name: "Cheese Burger" -> /food/cheese-burger.jpg.
const ITEM_PHOTOS = new Set([
  'classic-burger', 'cheese-burger', 'chicken-burger', 'fries',
  'margherita-pizza', 'pepperoni-pizza', 'veggie-pizza',
  'iced-latte', 'orange-juice', 'mango-smoothie',
]);

export function itemImage(name: string) {
  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  return ITEM_PHOTOS.has(slug) ? `/food/${slug}.jpg` : '/food/hero.jpg';
}
