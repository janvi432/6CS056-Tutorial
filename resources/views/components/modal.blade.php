
@props(['id'])

<div
    id="{{ $id }}"
    class="modal"
    role="dialog"
    aria-modal="true"
    aria-labelledby="{{ $id }}-title"
>
    <div class="modal-content">

        <div class="modal-header">
            <h2 id="{{ $id }}-title">Confirm Action</h2>

            <button
                type="button"
                class="modal-close"
                data-modal-close
                aria-label="Close">
                &times;
            </button>
        </div>

        <div class="modal-body">
            <!-- Content is loaded here using JavaScript -->
        </div>

    </div>
</div>
