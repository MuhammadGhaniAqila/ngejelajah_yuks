<div class="hidden shrink-0 lg:flex" x-data="{}">
    <button
        type="button"
        x-on:click="$store.sidebar.isOpen ? $store.sidebar.close() : $store.sidebar.open()"
        x-bind:title="$store.sidebar.isOpen ? 'Sembunyikan Sidebar' : 'Buka Sidebar'"
        aria-label="Sembunyikan Sidebar"
        aria-controls="fi-main-sidebar"
        x-bind:aria-expanded="$store.sidebar.isOpen"
        class="jlj-util-btn h-9 w-9 cursor-pointer"
    >
        <svg
            x-show="$store.sidebar.isOpen"
            class="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="m11 17-5-5 5-5" />
            <path d="m18 17-5-5 5-5" />
        </svg>
        <svg
            x-show="! $store.sidebar.isOpen"
            x-cloak
            class="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="m13 17 5-5-5-5" />
            <path d="m6 17 5-5-5-5" />
        </svg>
    </button>
</div>
