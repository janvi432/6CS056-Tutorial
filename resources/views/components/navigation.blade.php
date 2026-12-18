<nav class="w-full md:w-64 md:min-h-screen bg-gray-900 text-white p-5 flex flex-col">

    <div class="mb-8">
        <h2 class="text-xl font-bold tracking-wide">
            Task Manager
        </h2>
        <p class="text-sm text-gray-400 mt-1">
            Management System
        </p>
    </div>

    @auth
        <div class="flex flex-col flex-1">

            <div class="mb-6 p-3 bg-gray-800 rounded-lg">
                <p class="text-xs text-gray-400 mb-1">
                    Logged in as
                </p>
                <p class="font-medium text-white">
                    {{ auth()->user()->name }}
                </p>
            </div>

            <div class="space-y-2">
                <a href="{{ route('tasks.index') }}"
                   class="block px-4 py-2 rounded-md hover:bg-gray-700 transition">
                    My Tasks
                </a>
            </div>

            <div class="mt-auto pt-6 border-t border-gray-700">
                <form action="{{ route('logout') }}" method="POST">
                    @csrf
                    <button type="submit"
                            class="w-full text-left px-4 py-2 rounded-md text-red-300 hover:bg-gray-700 transition">
                        Log out
                    </button>
                </form>
            </div>

        </div>
    @endauth

    @guest
        <div class="space-y-2">
            <a href="{{ route('login') }}"
               class="block px-4 py-2 rounded-md hover:bg-gray-700 transition">
                Log in
            </a>

            <a href="{{ route('register') }}"
               class="block px-4 py-2 rounded-md hover:bg-gray-700 transition">
                Register
            </a>
        </div>
    @endguest

</nav>
