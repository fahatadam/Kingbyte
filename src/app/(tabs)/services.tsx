import { DashboardPageTitle, DashboardScreen, DashboardScroll } from '@/components/dashboard/DashboardLayout';
import { QuickServicesGrid, useQuickServices } from '@/components/dashboard/QuickServices';

export default function ServicesScreen() {
  const services = useQuickServices();

  return (
    <DashboardScreen>
      <DashboardScroll refreshing={services.refreshing} onRefresh={services.refresh}>
        <DashboardPageTitle title="Services" description="Browse Kingbyte’s service catalog." />
        <QuickServicesGrid query={services} />
      </DashboardScroll>
    </DashboardScreen>
  );
}
