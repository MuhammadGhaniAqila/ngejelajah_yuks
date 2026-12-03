@php
    $roleLabel = match (auth()->user()?->role) {
        'admin' => 'Admin Panel',
        'operator' => 'Operator Panel',
        default => 'Staff Portal',
    };
@endphp

<div class="flex items-center gap-3 py-0.5 select-none">
    <div
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
        style="background: linear-gradient(135deg, #0ea5e9 0%, #38bdf8 100%); box-shadow: 0 6px 14px -4px rgba(14, 165, 233, 0.48);"
    >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2" fill="currentColor" stroke="none" />
        </svg>
    </div>

    <div
        x-show="$store.sidebar ? $store.sidebar.isOpen : true"
        class="min-w-0 leading-tight"
    >
        <p class="truncate text-sm font-extrabold tracking-tight text-[#0f2347] dark:text-white">
            Jelajahin
        </p>
        <p class="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {{ $roleLabel }}
        </p>
    </div>
</div>
