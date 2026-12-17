import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import type { ArticlesProps } from '../types/articles.types';
import { articles } from '../data/articlesData';
import styles from '../articles.module.css';

export function Articles({ onReadMore }: ArticlesProps) {
  const [featured, ...related] = articles;

  return (
    <div className={styles.root} id="articles" aria-label="Health insights">
      <div className={styles.inner}>
        <header className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>HEALTH INSIGHTS</p>
            <h2>Clear guidance for a healthier you.</h2>
          </div>
          <p className={styles.intro}>
            At Jumeirah American Clinic, we combine specialists, advanced technology,
            and personalized care. We support your health at every life stage.
          </p>
        </header>

        <div className={styles.grid}>
          <article className={styles.featured}>
            <div className={styles.featuredImageFrame}>
              <img src={`/assets/${featured.image}`} alt={featured.imageAlt} loading="lazy" />
            </div>
            <div className={styles.featuredCopy}>
              <span>By {featured.author}</span>
              <h3>{featured.title}</h3>
              <button type="button" onClick={onReadMore}>Read More <ArrowForwardRoundedIcon /></button>
            </div>
          </article>

          <div className={styles.relatedList}>
            {related.map((article) => (
              <article className={styles.relatedArticle} key={article.title}>
                <img src={`/assets/${article.image}`} alt={article.imageAlt} loading="lazy" />
                <div className={styles.relatedText}>
                  <h3>{article.title}</h3>
                  <button type="button" onClick={onReadMore}>Read More <ArrowForwardRoundedIcon /></button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
