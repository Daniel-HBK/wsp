<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Golang Microservice URL
    |--------------------------------------------------------------------------
    |
    | URL of the Golang user-agent rotation service
    |
    */
    'golang_service_url' => env('GOLANG_SERVICE_URL', 'http://localhost:8080'),

    /*
    |--------------------------------------------------------------------------
    | Default Scraping Configuration
    |--------------------------------------------------------------------------
    |
    | These values will be used as defaults when creating scraping tasks
    | unless explicitly overridden in the request.
    |
    */
    'defaults' => [
        'timeout_seconds' => env('SCRAPING_TIMEOUT', 30),
        'max_retries' => env('SCRAPING_MAX_RETRIES', 3),
        'rate_limit_per_minute' => env('SCRAPING_RATE_LIMIT', 10),
        'delay_between_jobs_seconds' => env('SCRAPING_JOB_DELAY', 2),
        'save_raw_html' => env('SCRAPING_SAVE_HTML', false),
        'raw_html_ttl_hours' => env('SCRAPING_HTML_TTL', 24),
        'user_agent_rotation' => env('SCRAPING_USER_AGENT_ROTATION', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Queue Configuration
    |--------------------------------------------------------------------------
    |
    | Configure the queue connection and workers for scraping jobs.
    |
    */
    'queue' => [
        'connection' => env('SCRAPING_QUEUE_CONNECTION', 'redis'),
        'name' => env('SCRAPING_QUEUE_NAME', 'scraping'),
        'workers' => env('SCRAPING_QUEUE_WORKERS', 5),
        'timeout' => env('SCRAPING_QUEUE_TIMEOUT', 60),
        'max_tries' => env('SCRAPING_QUEUE_MAX_TRIES', 3),
        'backoff' => [5, 15, 30], // Exponential backoff in seconds
    ],

    /*
    |--------------------------------------------------------------------------
    | Data Retention
    |--------------------------------------------------------------------------
    |
    | Configure how long different types of data should be kept.
    |
    */
    'retention' => [
        // Delete detailed logs after X days
        'logs_days' => env('SCRAPING_RETENTION_LOGS', 30),

        // Delete raw HTML after X hours (overrides per-task TTL)
        'raw_html_hours' => env('SCRAPING_RETENTION_HTML', 24),

        // Keep task items for X days
        'task_items_days' => env('SCRAPING_RETENTION_ITEMS', 90),

        // Keep completed tasks for X days
        'completed_tasks_days' => env('SCRAPING_RETENTION_TASKS', 180),

        // Keep analytics for X days
        'analytics_days' => env('SCRAPING_RETENTION_ANALYTICS', 365),
    ],

    /*
    |--------------------------------------------------------------------------
    | Rate Limiting
    |--------------------------------------------------------------------------
    |
    | Configure global and per-domain rate limiting.
    |
    */
    'rate_limiting' => [
        // Global maximum concurrent jobs
        'max_concurrent_jobs' => env('SCRAPING_MAX_CONCURRENT', 50),

        // Default rate limit per domain (requests per minute)
        'default_per_domain' => env('SCRAPING_DEFAULT_DOMAIN_LIMIT', 10),

        // Per-domain limits (override default)
        'domain_limits' => [
            'amazon.com' => 5,
            'amazon.uk' => 5,
            'amazon.eg' => 5,
            'jumia.com.eg' => 10,
        ],

        // Rate limit enforcement
        'enforce' => env('SCRAPING_ENFORCE_RATE_LIMIT', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Timeouts
    |--------------------------------------------------------------------------
    |
    | Configure various timeout settings for scraping operations.
    |
    */
    'timeouts' => [
        // HTTP request timeout (seconds)
        'http_request' => env('SCRAPING_HTTP_TIMEOUT', 30),

        // Job execution timeout (seconds)
        'job_execution' => env('SCRAPING_JOB_TIMEOUT', 60),

        // Soft task timeout (seconds) - warning threshold
        'soft_task' => env('SCRAPING_SOFT_TIMEOUT', 3600), // 1 hour

        // Hard task timeout (seconds) - force stop
        'hard_task' => env('SCRAPING_HARD_TIMEOUT', 7200), // 2 hours
    ],

    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    |
    | Configure validation rules and quality scoring.
    |
    */
    'validation' => [
        // Minimum title length
        'min_title_length' => 10,

        // Maximum title length
        'max_title_length' => 500,

        // Minimum price
        'min_price' => 0.01,

        // Maximum price
        'max_price' => 1000000,

        // Quality score thresholds
        'quality_thresholds' => [
            'high' => 80,
            'medium' => 60,
            'low' => 40,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Notifications
    |--------------------------------------------------------------------------
    |
    | Configure notifications for task completion and errors. (version 2 ?)
    |
    */
    'notifications' => [
        'email' => [
            'enabled' => env('SCRAPING_EMAIL_NOTIFICATIONS', true),
            'from' => env('MAIL_FROM_ADDRESS', 'noreply@example.com'),
            'on_task_complete' => env('SCRAPING_NOTIFY_COMPLETE', true),
            'on_task_failed' => env('SCRAPING_NOTIFY_FAILED', true),
            'min_items_for_notification' => 10, // Only notify for tasks with 10+ items
        ],

        'slack' => [
            'enabled' => env('SCRAPING_SLACK_NOTIFICATIONS', false),
            'webhook_url' => env('SLACK_WEBHOOK_URL'),
        ],

        'discord' => [
            'enabled' => env('SCRAPING_DISCORD_NOTIFICATIONS', false),
            'webhook_url' => env('DISCORD_WEBHOOK_URL'),
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Parsing Configuration
    |--------------------------------------------------------------------------
    |
    | Configure HTML parsing behavior.
    |
    */
    'parsing' => [
        // Enable domain-specific parsers
        'use_domain_parsers' => true,

        // Fallback to generic parser if domain parser fails
        'fallback_to_generic' => true,

        // Maximum HTML size to parse (MB)
        'max_html_size_mb' => env('SCRAPING_MAX_HTML_SIZE_MB', 2),

        // Memory limit for parsing operations
        'memory_limit' => env('SCRAPING_MEMORY_LIMIT', '256M'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Limits
    |--------------------------------------------------------------------------
    |
    | Configure various limits for the scraping system.
    |
    */
    'limits' => [
        // Maximum URLs per task
        'max_urls_per_task' => env('SCRAPING_MAX_URLS', 1000),

        // Maximum file upload size (MB)
        'max_file_size_mb' => env('SCRAPING_MAX_FILE_SIZE', 5),

        // Allowed file extensions for upload
        'allowed_file_extensions' => explode(',', env('SCRAPING_ALLOWED_EXTENSIONS', 'txt,csv,json,xlsx')),
    ],

    /*
    |--------------------------------------------------------------------------
    | Monitoring & Logging
    |--------------------------------------------------------------------------
    |
    | Configure monitoring and logging behavior.
    |
    */
    'monitoring' => [
        // Enable detailed logging
        'detailed_logging' => env('SCRAPING_DETAILED_LOGGING', true),

        // Log channel
        'log_channel' => env('SCRAPING_LOG_CHANNEL', 'stack'),

        // Enable performance metrics
        'track_performance' => env('SCRAPING_TRACK_PERFORMANCE', true),

        // Enable analytics
        'enable_analytics' => env('SCRAPING_ENABLE_ANALYTICS', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Deduplication
    |--------------------------------------------------------------------------
    |
    | Configure URL and product deduplication.
    |
    */
    'deduplication' => [
        // Enable URL deduplication
        'enabled' => true,

        // Normalize URLs (remove tracking params, etc.)
        'normalize_urls' => true,

        // Tracking parameters to remove
        'tracking_params' => [
            'utm_source',
            'utm_medium',
            'utm_campaign',
            'utm_term',
            'utm_content',
            'ref',
            'source',
            'fbclid',
            'gclid',
            'msclkid',
            '_ga',
            'mc_cid',
            'mc_eid',
        ],

        // Enable product deduplication by content hash
        'deduplicate_products' => true,
    ],

    /*
    |--------------------------------------------------------------------------
    | User Agents
    |--------------------------------------------------------------------------
    |
    | Fallback user agents if Golang service is unavailable.
    |
    */
    'user_agents' => [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    ],

];
