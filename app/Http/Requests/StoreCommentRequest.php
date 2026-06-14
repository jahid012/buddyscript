<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCommentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'max:2000'],
            // When present, the comment is a reply to an existing comment.
            'parent_id' => ['nullable', 'integer', 'exists:comments,id'],
        ];
    }
}
