<?php

return [
    'title' => 'Tasks',
    'created' => 'Task created successfully',
    'updated' => 'Task updated successfully',
    'deleted' => 'Task deleted successfully',
    
    'status' => [
        'pending' => 'Pending',
        'running' => 'Running',
        'completed' => 'Completed',
        'failed' => 'Failed',
        'cancelled' => 'Cancelled',
        'paused' => 'Paused',
    ],
    
    'type' => [
        'single_url' => 'Single URL',
        'bulk_scrape' => 'Bulk Scrape',
        'file_upload' => 'File Upload',
    ],
    
    'stats' => [
        'total' => 'Total Tasks',
        'by_status' => 'Tasks by Status',
        'by_type' => 'Tasks by Type',
        'recent_activity' => 'Recent Activity',
        'avg_completion_time' => 'Average Completion Time',
        'items_by_status' => 'Items by Status',
        'errors_by_type' => 'Errors by Type',
        'average_latency' => 'Average Latency',
    ],
    
    'actions' => [
        'retry' => 'Retry',
        'cancel' => 'Cancel',
        'view' => 'View Details',
        'download' => 'Download',
    ],
];
