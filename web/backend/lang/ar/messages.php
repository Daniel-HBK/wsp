<?php

return [
    // General messages - رسائل عامة
    'ok' => 'حسناً',
    'success' => 'نجح',
    'error' => 'خطأ',
    'created' => 'تم الإنشاء بنجاح',
    'updated' => 'تم التحديث بنجاح',
    'deleted' => 'تم الحذف بنجاح',
    
    // Task messages - رسائل المهام
    'task_cancelled' => 'تم إلغاء المهمة بنجاح',
    'task_retrying' => 'جاري إعادة محاولة :count عنصر فاشل',
    'cannot_retry_task' => 'لا يمكن إعادة محاولة هذه المهمة',
    'cannot_retry_reason' => 'المهمة ليس بها عناصر فاشلة أو قيد التشغيل حالياً',
    'cannot_cancel_task' => 'لا يمكن إلغاء المهمة',
    'cannot_cancel_reason' => 'لا يمكن إلغاء المهمة في حالة \':status\'',
    'retry_failed' => 'فشلت إعادة المحاولة',
    'cancellation_failed' => 'فشل الإلغاء',
    
    // Scraping messages - رسائل الاستخراج
    'no_valid_urls' => 'لم يتم تقديم روابط صالحة',
    'provide_one_url' => 'يرجى تقديم رابط واحد على الأقل للاستخراج',
    'validation_error' => 'خطأ في التحقق',
    'internal_server_error' => 'خطأ داخلي في الخادم',
    'invalid_file_format' => 'صيغة ملف غير صالحة',
    
    // Status messages - رسائل الحالة
    'status' => [
        'pending' => 'قيد الانتظار',
        'running' => 'قيد التشغيل',
        'completed' => 'مكتمل',
        'failed' => 'فشل',
        'cancelled' => 'ملغى',
    ],
    
    // Time periods - الفترات الزمنية
    'time' => [
        'today' => 'اليوم',
        'this_week' => 'هذا الأسبوع',
        'this_month' => 'هذا الشهر',
    ],
];
