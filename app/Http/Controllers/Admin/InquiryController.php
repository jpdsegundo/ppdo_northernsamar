<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class InquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['nullable', Rule::in(Inquiry::STATUSES)],
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $search = $filters['search'] ?? null;

        $page = Inquiry::query()
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($search, fn ($query) => $query->whereAny(['ref', 'name', 'email', 'message'], 'like', "%{$search}%"))
            ->latest()
            ->latest('id')
            ->paginate(20);

        return response()->json([
            'items' => $page->items(),
            'page' => $page->currentPage(),
            'pages' => $page->lastPage(),
            'total' => $page->total(),
        ]);
    }

    public function update(Request $request, Inquiry $inquiry): JsonResponse
    {
        $inquiry->update($request->validate([
            'status' => ['required', Rule::in(Inquiry::STATUSES)],
            'staff_note' => ['nullable', 'string', 'max:2000'],
        ]));

        return response()->json($inquiry);
    }

    public function destroy(Inquiry $inquiry): Response
    {
        $inquiry->delete();

        return response()->noContent();
    }
}
