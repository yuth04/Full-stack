import {
  PageHeaderSkeleton,
  StatsGridSkeleton,
  TableSkeleton,
} from '@/components/skeletons/PageSkeletons';

export default function GlobalLoading() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <PageHeaderSkeleton />
      <StatsGridSkeleton />
      <TableSkeleton />
    </div>
  );
}