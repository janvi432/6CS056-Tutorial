
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ $title ?? 'Task Manager' }}</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body class="min-h-screen bg-gray-50 text-gray-800">

    <div class="min-h-screen md:flex">

        <x-navigation />

        <div class="flex-1 min-w-0">

            <header class="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
                <h1 class="text-xl font-semibold text-gray-800">
                    Task Management System
                </h1>
            </header>

            <main class="p-4 md:p-6 lg:p-8">

                {{ $slot }}

            </main>

        </div>

    </div>

    @stack('scripts')

</body>

</html>
