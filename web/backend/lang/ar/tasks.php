<?php

return [
    'title' => 'المهام',
    'created' => 'تم إنشاء المهمة بنجاح',
    'updated' => 'تم تحديث المهمة بنجاح',
    'deleted' => 'تم حذف المهمة بنجاح',
    
    'status' => [
        'pending' => 'قيد الانتظار',
        'running' => 'قيد التشغيل',
        'completed' => 'مكتمل',
        'failed' => 'فشل',
        'cancelled' => 'ملغى',
        'paused' => 'متوقف مؤقتاً',
    ],
    
    'type' => [
        'single_url' => 'رابط واحد',
        'bulk_scrape' => 'استخراج جماعي',
        'file_upload' => 'تحميل ملف',
    ],
    
    'stats' => [
        'total' => 'إجمالي المهام',
        'by_status' => 'المهام حسب الحالة',
        'by_type' => 'المهام حسب النوع',
        'recent_activity' => 'النشاط الأخير',
        'avg_completion_time' => 'متوسط وقت الإنجاز',
        'items_by_status' => 'العناصر حسب الحالة',
        'errors_by_type' => 'الأخطاء حسب النوع',
        'average_latency' => 'متوسط زمن الاستجابة',
    ],
    
    'actions' => [
        'retry' => 'إعادة المحاولة',
        'cancel' => 'إلغاء',
        'view' => 'عرض التفاصيل',
        'download' => 'تنزيل',
    ],
];
