<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:254'],
            'organization' => ['nullable', 'string', 'max:160'],
            'type' => ['required', Rule::in(config('content.inquiry_types'))],
            'message' => ['required', 'string', 'max:4000'],
            'consent' => ['accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Enter your name.',
            'email.*' => 'Enter an email address like name@example.com.',
            'type.*' => 'Choose a topic.',
            'message.required' => 'Write a short message so we know how to help.',
            'consent.accepted' => 'Please agree so we can process your request.',
        ];
    }

    /** People never see the "website" field; only form-filling bots complete it. */
    public function isSpam(): bool
    {
        return filled($this->input('website'));
    }
}
