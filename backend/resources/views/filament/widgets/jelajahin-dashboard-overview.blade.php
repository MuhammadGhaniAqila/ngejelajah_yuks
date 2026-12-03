@php
    $toneMap = [
        'sky' => 'bg-[#e0f2fe] text-[#0284c7] dark:bg-sky-500/15 dark:text-sky-400',
        'emerald' => 'bg-[#dcfce7] text-[#15803d] dark:bg-emerald-500/15 dark:text-emerald-400',
        'violet' => 'bg-[#f3e8ff] text-[#7e22ce] dark:bg-violet-500/15 dark:text-violet-400',
        'amber' => 'bg-[#ffedd5] text-[#c2410c] dark:bg-amber-500/15 dark:text-amber-400',
        'rose' => 'bg-[#ffe4e6] text-[#be123c] dark:bg-rose-500/15 dark:text-rose-400',
    ];
@endphp

<x-filament-widgets::widget>
    <div class="space-y-6">
        {{-- Row 1: 4 Equal KPI Metric Cards (Modeled after 21st.dev reference) --}}
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            @foreach ($kpis as $kpi)
                <a
                    href="{{ $kpi['url'] }}"
                    class="jlj-dash-card jlj-dash-kpi group block p-5 no-underline"
                >
                    <div class="flex items-center justify-between gap-3">
                        <span class="inline-flex h-10 w-10 items-center justify-center rounded-xl {{ $toneMap[$kpi['tone']] ?? $toneMap['sky'] }}">
                            @switch($kpi['icon'])
                                @case('currency')
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <rect x="2" y="6" width="20" height="12" rx="2" />
                                        <circle cx="12" cy="12" r="2.5" />
                                        <path d="M6 12h.01M18 12h.01" />
                                    </svg>
                                    @break
                                @case('users')
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    @break
                                @case('queue')
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                                        <path d="M13 5v2M13 17v2M13 11v2" />
                                    </svg>
                                    @break
                                @default
                                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
                                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
                                        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                                        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                                    </svg>
                            @endswitch
                        </span>

                        <svg class="h-4 w-4 text-emerald-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                            <polyline points="16 7 22 7 22 13" />
                        </svg>
                    </div>

                    <p class="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {{ $kpi['label'] }}
                    </p>
                    <p class="mt-1 truncate text-2xl font-extrabold tracking-tight tabular-nums text-[#0f2347] dark:text-white">
                        {{ $kpi['value'] }}
                    </p>
                    <p class="mt-1.5 truncate text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        {{ $kpi['subtitle'] }}
                    </p>
                </a>
            @endforeach
        </div>

        {{-- Row 2: 2/3 Recent Activity Feed + 1/3 Quick Stats & Top Rides --}}
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {{-- Left Column (2/3): Recent Activity --}}
            <section class="jlj-dash-card flex flex-col p-6 lg:col-span-2">
                <div class="flex items-center justify-between gap-4">
                    <h2 class="text-base font-bold tracking-tight text-[#0f2347] dark:text-white">
                        Aktivitas Terbaru
                    </h2>
                    <a
                        href="{{ $viewAllActivityUrl }}"
                        class="text-xs font-semibold text-[#0284c7] transition-colors hover:text-[#0ea5e9] dark:text-sky-400 dark:hover:text-sky-300"
                    >
                        Lihat semua
                    </a>
                </div>

                @if ($recentActivities->isEmpty())
                    <div class="mt-6 flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#cde6f9] p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                        Belum ada aktivitas operasional tercatat hari ini.
                    </div>
                @else
                    <div class="mt-5 space-y-1.5">
                        @foreach ($recentActivities as $item)
                            @php
                                $rowTag = filled($item['url']) ? 'a' : 'div';
                            @endphp
                            <{{ $rowTag }}
                                @if (filled($item['url'])) href="{{ $item['url'] }}" @endif
                                class="flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#f0f9ff] dark:hover:bg-white/5"
                            >
                                <span class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl {{ $toneMap[$item['tone']] ?? $toneMap['sky'] }}">
                                    @switch($item['icon'])
                                        @case('ticket')
                                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                                            </svg>
                                            @break
                                        @case('shield')
                                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                                            </svg>
                                            @break
                                        @case('users')
                                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                                <circle cx="9" cy="7" r="4" />
                                            </svg>
                                            @break
                                        @default
                                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                                            </svg>
                                    @endswitch
                                </span>

                                <div class="min-w-0 flex-1">
                                    <p class="truncate text-sm font-semibold text-[#0f2347] dark:text-slate-100">
                                        {{ $item['title'] }}
                                    </p>
                                    <p class="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                        {{ $item['detail'] }}
                                    </p>
                                </div>

                                <span class="shrink-0 text-[11px] font-medium whitespace-nowrap text-slate-400 dark:text-slate-500">
                                    {{ $item['time_ago'] }}
                                </span>
                            </{{ $rowTag }}>
                        @endforeach
                    </div>
                @endif
            </section>

            {{-- Right Column (1/3): Quick Stats + Top Rides --}}
            <div class="flex flex-col gap-6">
                {{-- Quick Stats Progress Card --}}
                <section class="jlj-dash-card p-6">
                    <h2 class="text-base font-bold tracking-tight text-[#0f2347] dark:text-white">
                        Statistik Cepat
                    </h2>

                    <div class="mt-5 space-y-4">
                        @foreach ($quickStats as $stat)
                            <div>
                                <div class="flex items-center justify-between gap-2 text-xs">
                                    <span class="font-medium text-slate-600 dark:text-slate-300">
                                        {{ $stat['label'] }}
                                    </span>
                                    <span class="font-bold tabular-nums text-[#0f2347] dark:text-white">
                                        {{ $stat['display'] }}
                                    </span>
                                </div>
                                <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e8f4fe] dark:bg-slate-800">
                                    <div
                                        class="h-full rounded-full transition-all duration-500"
                                        style="width: {{ $stat['percent'] }}%; background-color: {{ $stat['barColor'] }};"
                                    ></div>
                                </div>
                            </div>
                        @endforeach
                    </div>
                </section>

                {{-- Top Rides Card (matching Top Products) --}}
                <section class="jlj-dash-card flex-1 p-6">
                    <div class="flex items-center justify-between gap-2">
                        <h2 class="text-base font-bold tracking-tight text-[#0f2347] dark:text-white">
                            Wahana Terpopuler
                        </h2>
                        <a
                            href="{{ \App\Filament\Resources\Wahanas\WahanaResource::getUrl('index') }}"
                            class="text-xs font-semibold text-[#0284c7] hover:text-[#0ea5e9] dark:text-sky-400"
                        >
                            Kelola
                        </a>
                    </div>

                    <div class="mt-4 divide-y divide-[#eef5fc] dark:divide-slate-800">
                        @forelse ($topRides as $ride)
                            <a
                                href="{{ $ride['url'] }}"
                                class="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-[#0284c7] dark:hover:text-sky-400"
                            >
                                <div class="min-w-0 flex items-center gap-2.5">
                                    <span
                                        class="h-2 w-2 shrink-0 rounded-full"
                                        style="background-color: {{ $ride['status'] === 'Hijau' ? '#10b981' : ($ride['status'] === 'Merah' ? '#f43f5e' : '#f59e0b') }};"
                                    ></span>
                                    <span class="truncate font-medium text-slate-700 dark:text-slate-200">
                                        {{ $ride['name'] }}
                                    </span>
                                </div>
                                <span class="shrink-0 text-xs font-bold tabular-nums text-[#0f2347] dark:text-white">
                                    {{ $ride['metric'] }}
                                </span>
                            </a>
                        @empty
                            <p class="py-4 text-xs text-slate-500 dark:text-slate-400">
                                Belum ada data wahana.
                            </p>
                        @endforelse
                    </div>
                </section>
            </div>
        </div>
    </div>
</x-filament-widgets::widget>
