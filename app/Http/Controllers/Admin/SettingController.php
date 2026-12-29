<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(SiteContent::get()['settings']);
    }

    public function update(Request $request): JsonResponse
    {
        $fields = collect(config('content.settings'));
        $values = $request->validate(
            $fields->map(fn ($field) => $field[2])->all(),
            attributes: $fields->map(fn ($field) => strtolower($field[0]))->all(),
        );
        DB::transaction(function () use ($values) {
            foreach ($values as $key => $value) {
                Setting::updateOrCreate(['key' => $key], ['value' => $value]);
            }
        });

        return $this->index();
    }
}
