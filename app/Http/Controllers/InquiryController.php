<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInquiryRequest;
use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class InquiryController extends Controller
{
    public function store(StoreInquiryRequest $request): JsonResponse
    {
        if ($request->isSpam()) {
            return response()->json(['ref' => Inquiry::newReference()], 201);
        }

        $inquiry = Inquiry::create([
            ...$request->safe()->except('consent'),
            'consented_at' => now(),
        ]);

        // the message is already stored, so a mail problem must not tell the visitor that sending failed
        if ($address = config('services.inquiries.notify')) {
            try {
                Mail::to($address)->send(new InquiryReceived($inquiry));
            } catch (Throwable $e) {
                Log::error('Inquiry email failed', ['ref' => $inquiry->ref, 'error' => $e->getMessage()]);
            }
        }

        return response()->json(['ref' => $inquiry->ref], 201);
    }
}
