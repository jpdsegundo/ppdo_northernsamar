<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentItem;
use App\Support\Links;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/** Create, edit, order and remove the lists described in config/content.php. */
class ContentController extends Controller
{
    /** What the admin forms need to draw themselves. */
    public function schema(): JsonResponse
    {
        $describe = fn (array $fields) => collect($fields)
            ->map(fn ($field, $name) => [
                'name' => $name,
                'label' => $field[0],
                'type' => $field[1],
                'required' => in_array('required', $field[2], true),
                'options' => collect($field[3] ?? [])->map(fn ($text, $value) => ['value' => (string) $value, 'label' => $text])->values(),
            ])
            ->values();

        return response()->json([
            'icons' => config('content.icons'),
            'settings' => $describe(config('content.settings')),
            'types' => collect(config('content.types'))->map(fn ($type, $key) => [
                'key' => $key,
                'label' => $type['label'],
                'fields' => $describe($type['fields']),
            ])->values(),
        ]);
    }

    public function index(string $type): JsonResponse
    {
        return response()->json(
            ContentItem::where('type', $type)->orderBy('position')->orderBy('id')->get(['id', 'published', 'data']),
        );
    }

    public function store(Request $request, string $type): JsonResponse
    {
        $values = $this->validated($request, $type);
        $item = DB::transaction(function () use ($type, $values) {
            $list = ContentItem::where('type', $type);
            if (config("content.types.{$type}.newest_first")) {
                $list->increment('position');
                $position = 1;
            } else {
                $position = (int) $list->max('position') + 1;
            }

            return ContentItem::create(['type' => $type, 'position' => $position, ...$values]);
        });

        return response()->json($item->only('id', 'published', 'data'), 201);
    }

    public function update(Request $request, string $type, int $id): JsonResponse
    {
        $item = ContentItem::where('type', $type)->findOrFail($id);
        $item->update($this->validated($request, $type));

        return response()->json($item->only('id', 'published', 'data'));
    }

    public function destroy(string $type, int $id): Response
    {
        ContentItem::where('type', $type)->findOrFail($id)->delete();

        return response()->noContent();
    }

    /** Save a new order. Expects every id of the list, first to last. */
    public function reorder(Request $request, string $type): Response
    {
        $ids = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer', 'distinct']])['ids'];
        $items = ContentItem::where('type', $type)->get()->keyBy('id');
        abort_unless($items->count() === count($ids) && $items->keys()->diff($ids)->isEmpty(), 422, 'The list has changed. Reload the page.');

        DB::transaction(function () use ($ids, $items) {
            foreach ($ids as $position => $id) {
                $items[$id]->update(['position' => $position + 1]);
            }
        });

        return response()->noContent();
    }

    private function validated(Request $request, string $type): array
    {
        $fields = config("content.types.{$type}.fields");
        $rules = ['published' => ['required', 'boolean'], 'data' => ['required', 'array']];
        $names = [];
        foreach ($fields as $name => [$label, $input, $fieldRules]) {
            $rules["data.{$name}"] = $input === 'link' ? [...$fieldRules, Links::rule()] : $fieldRules;
            $names["data.{$name}"] = strtolower($label);
            if ($input === 'lines') {
                $rules["data.{$name}.*"] = ['string', 'max:120'];
            }
        }
        $valid = $request->validate($rules, attributes: $names);

        return ['published' => $valid['published'], 'data' => Arr::only($valid['data'], array_keys($fields))];
    }
}
