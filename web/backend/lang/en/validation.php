<?php

return [
    // Custom validation messages
    'required_without_all' => 'You must provide either a single URL, multiple URLs, or upload a file.',
    'urls_max' => 'You cannot submit more than :max URLs at once.',
    'url_format' => 'The URL must be a valid URL format.',
    'urls_format' => 'All URLs must be in valid URL format.',
    'file_mimes' => 'The file must be a valid file type (TXT, CSV, JSON, or XLSX).',
    'timeout_min' => 'Timeout must be at least :min seconds.',
    'timeout_max' => 'Timeout cannot exceed :max seconds.',
    'rate_limit_min' => 'Rate limit must be at least :min request per minute.',
    'rate_limit_max' => 'Rate limit cannot exceed :max requests per minute.',
    'max_urls_exceeded' => 'Cannot process more than :max URLs in a single task.',

    // Attributes
    'attributes' => [
        'url' => 'URL',
        'urls' => 'URLs',
        'file' => 'file',
        'timeout' => 'timeout',
        'rate_limit' => 'rate limit',
        'max_retries' => 'maximum retries',
        'delay' => 'delay between requests',
        'save_raw_html' => 'save raw HTML option',
        'raw_html_ttl' => 'raw HTML time-to-live',
    ],
];
