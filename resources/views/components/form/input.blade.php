@props([
    'label',
    'name',
    'type' => 'text',
    'value' => ''
])

<div class="space-y-1">

    <label for="{{ $name }}" class="block text-sm font-medium text-gray-700">
        {{ $label }}
    </label>

    <input
        type="{{ $type }}"
        name="{{ $name }}"
        id="{{ $name }}"
        value="{{ old($name, $value) }}"
        {{ $attributes->class([
            'w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm',
            'focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200'
        ]) }}>

    @error($name)
        <div class="text-sm text-red-600">{{ $message }}</div>
    @enderror

</div>