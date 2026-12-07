import { useDelayed } from "../lib/useDelayed";
import Skeleton from "./Skeleton";

export function Delayed({ ms = 150, children }) {
    return useDelayed(true, ms) ? children : null;
}

export function RowSkeleton() {
    return (
        <div className="flex items-center gap-3 p-2">
            <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/5" />
                <Skeleton className="h-3 w-3/5" />
            </div>
        </div>
    );
}

export function ListSkeleton({ rows = 6 }) {
    return (
        <div>
            {Array.from({ length: rows }, (_, i) => (
                <RowSkeleton key={i} />
            ))}
        </div>
    );
}

export function HomeSkeleton() {
    return (
        <div className="flex h-full flex-col" role="status">
            <div className="flex items-center gap-2 px-3 pb-2 pt-3">
                <Skeleton className="h-10 flex-1 rounded-xl" />
                <Skeleton className="h-10 w-10 rounded-xl" />
                <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
            <div className="flex-1 overflow-hidden px-3">
                <Skeleton className="mb-2 ml-1 mt-2 h-3 w-24" />
                <ListSkeleton rows={7} />
            </div>
        </div>
    );
}

export function ScreenSkeleton({ title }) {
    return (
        <div className="flex h-full flex-col" role="status">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-3">
                <Skeleton className="h-8 w-8 rounded-lg" />
                {title ? (
                    <h1 className="px-1 text-base font-semibold">{title}</h1>
                ) : (
                    <Skeleton className="h-4 w-32" />
                )}
            </div>
            <div className="space-y-3 p-3">
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
                <Skeleton className="h-14 w-full rounded-xl" />
            </div>
        </div>
    );
}

export function SettingsSkeleton() {
    return (
        <div className="space-y-4" role="status">
            {[2, 3, 4].map((rows) => (
                <div key={rows}>
                    <Skeleton className="mb-2 ml-1 h-3 w-20" />
                    <div className="space-y-px overflow-hidden rounded-xl border border-line">
                        {Array.from({ length: rows }, (_, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-between bg-surface p-3">
                                <div className="w-1/2 space-y-2">
                                    <Skeleton className="h-3.5 w-3/4" />
                                    <Skeleton className="h-3 w-full" />
                                </div>
                                <Skeleton className="h-6 w-14 rounded-lg" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
