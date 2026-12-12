<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Http\Request;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Task;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Get tasks based on the logged-in user's role
        if ($user->isAdmin()) {
            $query = Task::query();
        } else {
            $query = $user->tasks();
        }

        // Search tasks by title
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where('title', 'like', '%' . $search . '%');
        }

        // Paginate tasks (5 tasks per page)
        $tasks = $query->latest()
            ->paginate(5)
            ->withQueryString();

        // Return JSON for AJAX requests
        if ($request->ajax()) {

            // Check which tasks the user can manage
            $tasks->getCollection()->each(function ($task) {
                $task->can_manage = Gate::allows('manage-task', $task);
            });

            return response()->json($tasks);
        }

        // Return the normal Tasks page
        return view('tasks.index', compact('tasks'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('tasks.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTaskRequest $request)
    {
        $validated = $request->validated();

        $request->user()->tasks()->create($validated);

        return redirect()
            ->route('tasks.index')
            ->with('success', 'Task created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Task $task)
    {
        Gate::authorize('manage-task', $task);

        return view('tasks.show', compact('task'));
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Task $task)
    {
        Gate::authorize('manage-task', $task);

        return view('tasks.edit', compact('task'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTaskRequest $request, Task $task)
    {
        Gate::authorize('manage-task', $task);

        $validated = $request->validated();

        $task->update($validated);

        return redirect()
            ->route('tasks.index')
            ->with('success', 'Task updated successfully.');
    }

    /**
     * Show the delete confirmation modal.
     */
    public function delete(Task $task)
    {
        Gate::authorize('manage-task', $task);

        return view(
            'tasks.partials.delete-confirmation',
            compact('task')
        );
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Task $task)
    {
        Gate::authorize('manage-task', $task);

        $task->delete();

        if ($request->ajax()) {
            return response()->noContent();
        }

        return redirect()
            ->route('tasks.index')
            ->with('success', 'Task deleted successfully.');
    }
}
