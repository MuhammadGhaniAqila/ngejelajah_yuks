@if (filament()->auth()->check())
    @php
        $user = auth()->user();
        $displayName = (string) ($user?->name ?? 'Staff');
        $roleLabel = match ($user?->role) {
            'admin' => 'Admin',
            'operator' => 'Operator',
            default => 'Staff',
        };
        $parts = collect(explode(' ', $displayName))->filter()->values();
        $initials = $parts->count() >= 2
            ? strtoupper(mb_substr($parts->first(), 0, 1) . mb_substr($parts->last(), 0, 1))
            : strtoupper(mb_substr($displayName, 0, 2));
        $logoutUrl = filament()->getLogoutUrl();
    @endphp

    <div
        x-data="{
            isDark: false,
            accountOpen: false,
            sync() {
                this.isDark = document.documentElement.classList.contains('dark');
            },
            toggleTheme() {
                const next = this.isDark ? 'light' : 'dark';
                this.isDark = next === 'dark';
                $dispatch('theme-changed', next);
            }
        }"
        x-init="
            sync();
            const observer = new MutationObserver(() => sync());
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        "
        x-on:keydown.escape.window="accountOpen = false"
        class="inline-flex items-center gap-2.5"
    >
        {{-- Instant Light / Dark Mode Toggle --}}
        <button
            type="button"
            x-on:click="toggleTheme()"
            x-bind:title="isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'"
            aria-label="Ganti Tema Terang atau Gelap"
            class="jlj-util-btn cursor-pointer"
        >
            <svg x-show="!isDark" class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <svg x-show="isDark" x-cloak class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
            </svg>
        </button>

        {{-- Staff Account Dropdown (moved right beside Light/Dark toggle) --}}
        <div class="relative" x-on:click.outside="accountOpen = false">
            <button
                type="button"
                x-on:click="accountOpen = !accountOpen"
                x-bind:aria-expanded="accountOpen"
                aria-haspopup="menu"
                class="jlj-account-btn cursor-pointer"
            >
                <span
                    class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                    style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);"
                >
                    {{ $initials }}
                </span>
                <span class="hidden max-w-[155px] truncate text-left text-xs font-semibold sm:inline">
                    {{ $displayName }}
                </span>
                <svg
                    class="h-3.5 w-3.5 shrink-0 opacity-65 transition-transform duration-150"
                    x-bind:class="accountOpen ? 'rotate-180' : ''"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                >
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </button>

            <div
                x-show="accountOpen"
                x-cloak
                x-transition:enter="transition ease-out duration-150"
                x-transition:enter-start="opacity-0 translate-y-1 scale-95"
                x-transition:enter-end="opacity-100 translate-y-0 scale-100"
                x-transition:leave="transition ease-in duration-100"
                x-transition:leave-start="opacity-100 translate-y-0 scale-100"
                x-transition:leave-end="opacity-0 translate-y-1 scale-95"
                role="menu"
                class="jlj-dash-card absolute right-0 z-50 mt-2 w-60 p-2 shadow-xl"
            >
                <div class="flex items-center gap-2.5 rounded-xl bg-[#f4faff] px-3 py-2.5 dark:bg-[#0f182a]">
                    <span
                        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style="background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);"
                    >
                        {{ $initials }}
                    </span>
                    <div class="min-w-0 flex-1">
                        <p class="truncate text-xs font-bold text-[#0f2347] dark:text-white">
                            {{ $displayName }}
                        </p>
                        <p class="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {{ $user?->email }}
                        </p>
                    </div>
                    <span class="shrink-0 rounded-full bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-bold text-[#0284c7] dark:bg-sky-500/20 dark:text-sky-300">
                        {{ $roleLabel }}
                    </span>
                </div>

                <form method="POST" action="{{ $logoutUrl }}" class="mt-1.5">
                    @csrf
                    <button
                        type="submit"
                        role="menuitem"
                        class="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                    >
                        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" x2="9" y1="12" y2="12" />
                        </svg>
                        <span>Keluar</span>
                    </button>
                </form>
            </div>
        </div>
    </div>
@endif
