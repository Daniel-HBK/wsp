<?php

return [
    // General messages
    'ok' => 'OK',
    'success' => 'Success',
    'error' => 'Error',
    'created' => 'Created successfully',
    'updated' => 'Updated successfully',
    'deleted' => 'Deleted successfully',
    
    // Task messages
    'task_cancelled' => 'Task cancelled successfully',
    'task_retrying' => 'Retrying :count failed items',
    'cannot_retry_task' => 'Cannot retry this task',
    'cannot_retry_reason' => 'Task has no failed items or is currently running',
    'cannot_cancel_task' => 'Cannot cancel task',
    'cannot_cancel_reason' => 'Cannot cancel task in \':status\' status',
    'retry_failed' => 'Retry failed',
    'cancellation_failed' => 'Cancellation failed',
    
    // Scraping messages
    'no_valid_urls' => 'No valid URLs provided',
    'provide_one_url' => 'Please provide at least one URL to scrape',
    'validation_error' => 'Validation error',
    'internal_server_error' => 'Internal server error',
    'invalid_file_format' => 'Invalid file format',
    
    // Status messages
    'status' => [
        'pending' => 'Pending',
        'running' => 'Running',
        'completed' => 'Completed',
        'failed' => 'Failed',
        'cancelled' => 'Cancelled',
    ],
    
    // Time periods
    'time' => [
        'today' => 'Today',
        'this_week' => 'This week',
        'this_month' => 'This month',
    ],
];
