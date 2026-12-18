<x-layouts.app title="All Tasks">

    <x-page-header
        title="All Tasks"
        description="Manage and track your tasks">

        <a href="{{ route('tasks.create') }}"
           class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
            + Create Task
        </a>

    </x-page-header>

    @if(session('success'))
        <x-alert>
            {{ session('success') }}
        </x-alert>
    @endif

    <div class="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

        <div class="mb-6">
            <x-searchbar id="search" placeholder="Search tasks..." />
        </div>

        <div id="task-list" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

            @forelse($tasks as $task)
                <x-task-card :task="$task" />
            @empty
                <div class="col-span-full text-center py-10">
                    <h3 class="text-lg font-semibold text-gray-700">
                        No tasks found
                    </h3>
                    <p class="text-sm text-gray-500 mt-2">
                        Create your first task to get started.
                    </p>
                </div>
            @endforelse

        </div>

        <div id="pagination" class="mt-6"></div>

    </div>

    <x-modal id="task-modal" />

    @push('scripts')
        <script src="{{ asset('js/tasks.js') }}"></script>
    @endpush

</x-layouts.app>
