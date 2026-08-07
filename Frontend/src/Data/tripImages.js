const images = {
  flight: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800',
  hotel: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  train: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800',
  bus: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
  tour: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800',
};

export const tripImage = (type) => images[type] ?? images.tour;
