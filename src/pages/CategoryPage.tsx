import { useParams } from 'react-router-dom';
import { PagePlaceholder } from './PagePlaceholder';

export function CategoryPage() {
  const { slug } = useParams();
  return <PagePlaceholder title={`Kategori: ${slug ?? ''}`} />;
}
