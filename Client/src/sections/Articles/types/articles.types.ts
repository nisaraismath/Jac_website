export interface Article {
  title: string;
  author: string;
  image: string;
  imageAlt: string;
}

export interface ArticlesProps {
  onReadMore: () => void;
}
