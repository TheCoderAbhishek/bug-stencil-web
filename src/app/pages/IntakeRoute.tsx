import { useParams } from 'react-router';
import { IntakePage } from '@/features/intake/IntakePage';

export function IntakeRoute() {
  const { token = '' } = useParams();
  return <IntakePage key={token} token={token} />;
}
