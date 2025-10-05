<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ScrapingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        // Add authentication logic here if needed
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $maxUrls = config('scraping.limits.max_urls_per_task', 1000);
        $maxFileSize = config('scraping.limits.max_file_size_mb', 5);
        
        // Build MIME types for file validation
        $mimeTypes = [
            'txt' => 'txt,text/plain',
            'csv' => 'csv,text/csv,text/plain',
            'json' => 'json,application/json,text/plain',
            'xlsx' => 'xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ];
        
        $allowedExtensions = config('scraping.limits.allowed_file_extensions', ['txt', 'csv', 'json', 'xlsx']);
        $mimeValidation = [];
        foreach ($allowedExtensions as $ext) {
            if (isset($mimeTypes[$ext])) {
                $mimeValidation[] = $mimeTypes[$ext];
            }
        }
        $mimeString = implode(',', $mimeValidation);

        return [
            // URL inputs (one of these is required)
            'url' => 'nullable|required_without_all:urls,file|url|max:2048',
            'urls' => 'nullable|required_without_all:url,file|array|max:' . $maxUrls,
            'urls.*' => 'url|max:2048',
            'file' => 'nullable|required_without_all:url,urls|file|max:' . ($maxFileSize * 1024) . '|mimes:' . $mimeString,
            
            // Configuration options
            'timeout' => 'nullable|integer|min:5|max:300',
            'rate_limit' => 'nullable|integer|min:1|max:100',
            'max_retries' => 'nullable|integer|min:0|max:10',
            'delay' => 'nullable|integer|min:0|max:60',
            'save_raw_html' => 'nullable|boolean',
            'raw_html_ttl' => 'nullable|integer|min:1|max:168',
            
            // Advanced options
            'idempotency_key' => 'nullable|string|max:64',
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'url.required_without_all' => __('validation.required_without_all'),
            'urls.required_without_all' => __('validation.required_without_all'),
            'file.required_without_all' => __('validation.required_without_all'),
            'urls.max' => __('validation.urls_max'),
            'url.url' => __('validation.url_format'),
            'urls.*.url' => __('validation.urls_format'),
            'file.mimes' => __('validation.file_mimes'),
            'timeout.min' => __('validation.timeout_min'),
            'timeout.max' => __('validation.timeout_max'),
            'rate_limit.min' => __('validation.rate_limit_min'),
            'rate_limit.max' => __('validation.rate_limit_max'),
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'url' => __('validation.attributes.url'),
            'urls' => __('validation.attributes.urls'),
            'file' => __('validation.attributes.file'),
            'timeout' => __('validation.attributes.timeout'),
            'rate_limit' => __('validation.attributes.rate_limit'),
            'max_retries' => __('validation.attributes.max_retries'),
            'delay' => __('validation.attributes.delay'),
            'save_raw_html' => __('validation.attributes.save_raw_html'),
            'raw_html_ttl' => __('validation.attributes.raw_html_ttl'),
        ];
    }

    /**
     * Handle a passed validation attempt.
     */
    protected function passedValidation(): void
    {
        // Additional custom validation logic can go here
        
        // Validate URL count if using 'urls' array
        if ($this->has('urls')) {
            $maxUrls = config('scraping.limits.max_urls_per_task', 1000);
            if (count($this->input('urls')) > $maxUrls) {
                $this->validator->errors()->add('urls', __('validation.max_urls_exceeded', ['max' => $maxUrls]));
            }
        }
    }
}
