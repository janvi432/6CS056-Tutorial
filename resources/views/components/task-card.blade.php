<div class="bg-white border border-gray-200 rounded-lg shadow-sm p-5 flex flex-col">

    <h3 class="text-lg font-semibold text-gray-800 mb-3">
        {{ $task->title }}
    </h3>

    <div class="mb-3">
        <span class="text-sm text-gray-500">Status:</span>

        <span class="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
            {{ ucfirst(str_replace('_', ' ', $task->status)) }}
        </span>
    </div>

    <p class="text-sm text-gray-500 mb-5">
        Due date:
        <span class="text-gray-700">
            {{ $task->due_date?->format('M d, Y') ?? 'Not set' }}
        </span>
    </p>

    <div class="flex flex-wrap gap-2 mt-auto">

        <a href="{{ route('tasks.show', $task) }}"
           class="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200">
            View
        </a>

        @can('manage-task', $task)

            <a href="{{ route('tasks.edit', $task) }}"
               class="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Edit
            </a>

            <button
                type="button"
                class="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                data-id="{{ $task->id }}"
                onclick="openDeleteModal(this)">
                Delete
            </button>

        @endcan

    </div>

</div>
