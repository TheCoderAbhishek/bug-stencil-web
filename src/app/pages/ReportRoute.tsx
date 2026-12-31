import { useParams } from 'react-router';
import { ReportPage } from '@/features/reports/ReportPage';
import { AccountMenu } from '../AccountMenu';

export function ReportRoute() {
  const { id = '' } = useParams();
  return <ReportPage key={id} id={id} headerExtra={<AccountMenu />} />;
}
