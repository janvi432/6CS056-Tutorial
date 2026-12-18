<x-layouts.app title="Log in">

    <div class="max-w-md mx-auto mt-10">

        <div class="mb-6">
            <h2 class="text-2xl font-bold text-gray-800">
                Log in
            </h2>
            <p class="text-gray-500 mt-1">
                Sign in to see your tasks
            </p>
        </div>

        <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">

            <form action="{{ route('login') }}" method="POST" class="space-y-5">
                @csrf

                <x-form.input label="Email" name="email" type="email" />
                <x-form.input label="Password" name="password" type="password" />

                <label class="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" name="remember"
                           class="rounded border-gray-300">
                    Remember Me
                </label>

                <div class="flex flex-col gap-3">

                    <x-button type="submit">
                        Log in
                    </x-button>

                    <a href="{{ route('register') }}"
                       class="text-center bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 transition">
                        Create an account
                    </a>

                </div>

            </form>

        </div>

    </div>

</x-layouts.app>
