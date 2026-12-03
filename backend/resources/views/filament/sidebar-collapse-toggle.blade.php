<div class="jlj-sidebar-toggle-wrap hidden shrink-0 lg:flex" x-data="{}">
    <button
        type="button"
        x-on:click="$store.sidebar.isOpen ? $store.sidebar.close() : $store.sidebar.open()"
        x-bind:title="$store.sidebar.isOpen ? 'Sembunyikan Sidebar' : 'Buka Sidebar'"
        aria-label="Sembunyikan Sidebar"
        x-bind:aria-label="$store.sidebar.isOpen ? 'Sembunyikan Sidebar' : 'Buka Sidebar'"
        aria-controls="fi-main-sidebar"
        x-bind:aria-expanded="$store.sidebar.isOpen"
        class="jlj-sidebar-toggle-btn cursor-pointer"
    >
        <svg
            class="jlj-sidebar-toggle-icon h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.25"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="m11 17-5-5 5-5" />
            <path d="m18 17-5-5 5-5" />
        </svg>
    </button>
</div>
