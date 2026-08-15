<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHistoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'label' => ['sometimes', 'required', 'string', 'max:255'],
            'confidence' => ['sometimes', 'required', 'string', 'max:50'],
            'image_path' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }
}
