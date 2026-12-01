import { useParams } from 'react-router-dom';
import { PagePlaceholder } from './PagePlaceholder';

export function ProgramDetailPage() {
  const { slug } = useParams();
  return <PagePlaceholder title={`Program: ${slug ?? ''}`} />;
}
