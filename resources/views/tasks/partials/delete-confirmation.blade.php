
<div id="delete-confirmation">

    <p>
        Are you sure you want to delete
        <strong>{{ $task->title }}</strong>?
    </p>

    <input
        type="hidden"
        name="_token"
        value="{{ csrf_token() }}">

    <button
        type="button"
        class="btn btn-danger"
        data-id="{{ $task->id }}"
        onclick="confirmDelete(this)">
        Yes, Delete
    </button>

    <button
        type="button"
        class="btn btn-secondary"
        data-modal-close>
        Cancel
    </button>

</div>
