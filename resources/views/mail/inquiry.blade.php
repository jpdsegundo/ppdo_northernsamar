New request from the PPDO website

Reference: {!! $inquiry->ref !!}
Topic: {!! $inquiry->type !!}
Name: {!! $inquiry->name !!}
Email: {!! $inquiry->email !!}
Office: {!! $inquiry->organization ?: 'not given' !!}
Received: {!! $inquiry->created_at->timezone('Asia/Manila')->format('F j, Y g:i A') !!}

{!! $inquiry->message !!}

The sender agreed to the privacy notice. Reply to this email to answer them directly.
