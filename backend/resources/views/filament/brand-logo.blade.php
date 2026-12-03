@php
    $roleLabel = match (auth()->user()?->role) {
        'admin' => 'Admin Panel',
        'operator' => 'Operator Panel',
        default => 'Staff Portal',
    };
@endphp

<div class="jlj-brand-wrap flex items-center gap-2.5 select-none">
    <img
        src="{{ asset('photos/logo-jelajahin.jpg') }}"
        alt="Logo Jelajahin"
        width="38"
        height="38"
        class="h-[38px] w-[38px] shrink-0 rounded-full bg-white object-cover ring-1 ring-[#d0eafd] dark:ring-slate-700"
    />

    <div class="jlj-brand-text min-w-0 leading-tight">
        <p class="truncate text-sm font-extrabold tracking-tight text-[#0f2347] dark:text-white">
            Jelajahin
        </p>
        <p class="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {{ $roleLabel }}
        </p>
    </div>
</div>
