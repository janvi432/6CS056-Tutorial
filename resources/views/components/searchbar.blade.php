@props([
    'id',
    'placeholder' => 'Search...'
])

<div class="form-group">
    <input
        type="search"
        id="{{ $id }}"
        class="form-control"
        placeholder="{{ $placeholder }}"
        autocomplete="off"
    >
</div>
