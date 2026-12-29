<?php

namespace Tests\Feature;

use App\Mail\InquiryReceived;
use App\Models\Inquiry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Tests\TestCase;

class InquiryTest extends TestCase
{
    use RefreshDatabase;

    private const MESSAGE = [
        'name' => 'Juan Dela Cruz',
        'email' => 'juan@example.com',
        'organization' => 'LGU Catarman',
        'type' => 'Data request',
        'message' => "Population by barangay, please.\nSalamat po.",
        'consent' => true,
    ];

    public function test_a_message_is_stored_and_emailed(): void
    {
        Mail::fake();
        config(['services.inquiries.notify' => 'office@example.com']);

        $ref = $this->postJson('/api/inquiries', self::MESSAGE)->assertCreated()->json('ref');

        $this->assertMatchesRegularExpression('/^PPDO-\d{6}-[2-9A-HJKMNP-TV-Z]{6}$/', $ref);
        $this->assertDatabaseHas('inquiries', ['ref' => $ref, 'email' => 'juan@example.com', 'status' => 'new']);
        Mail::assertSent(InquiryReceived::class, function (InquiryReceived $mail) use ($ref) {
            return $mail->hasTo('office@example.com')
                && $mail->hasReplyTo('juan@example.com')
                && str_contains($mail->render(), $ref);
        });
    }

    public function test_a_mail_failure_does_not_lose_the_message(): void
    {
        config(['services.inquiries.notify' => 'office@example.com']);
        Mail::shouldReceive('to')->andThrow(new RuntimeException('mail server down'));

        $this->postJson('/api/inquiries', self::MESSAGE)->assertCreated();
        $this->assertSame(1, Inquiry::count());
    }

    public function test_incomplete_messages_are_refused(): void
    {
        $this->postJson('/api/inquiries', ['email' => 'x', 'type' => 'Other', 'consent' => false])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'type', 'message', 'consent']);
        $this->assertSame(0, Inquiry::count());
    }

    public function test_bots_get_an_answer_but_nothing_is_stored(): void
    {
        $this->postJson('/api/inquiries', [...self::MESSAGE, 'website' => 'https://spam.example'])->assertCreated();
        $this->assertSame(0, Inquiry::count());
    }

    public function test_one_address_can_send_five_messages_an_hour(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/inquiries', self::MESSAGE)->assertCreated();
        }
        $this->postJson('/api/inquiries', self::MESSAGE)->assertTooManyRequests();
    }
}
