import { EmptyState, PageHeader } from "@/shared/ui";

// The mobile app shows the same empty state: there is no notifications API yet.
export default function NotificationsScreen() {
  return (
    <>
      <PageHeader title="Notifications" back="/dashboard" />
      <EmptyState message="No notifications" />
    </>
  );
}