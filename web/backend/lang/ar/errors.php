<?php

return [
    'not_found' => 'المورد غير موجود',
    'unauthorized' => 'وصول غير مصرح به',
    'forbidden' => 'الوصول محظور',
    'server_error' => 'خطأ داخلي في الخادم',
    'service_unavailable' => 'الخدمة غير متاحة مؤقتاً',
    'bad_request' => 'طلب خاطئ',
    'validation_failed' => 'فشل التحقق',
    'database_error' => 'حدث خطأ في قاعدة البيانات',
    'timeout' => 'انتهت مهلة الطلب',
    'rate_limit_exceeded' => 'تم تجاوز حد المعدل. يرجى المحاولة مرة أخرى لاحقاً.',
    
    // Scraping specific errors - أخطاء الاستخراج المحددة
    'scraping' => [
        'proxy_error' => 'خطأ في اتصال البروكسي',
        'invalid_html' => 'استجابة HTML غير صالحة',
        'network_error' => 'حدث خطأ في الشبكة',
        'parsing_error' => 'خطأ في تحليل المحتوى',
        'timeout' => 'انتهت مهلة الطلب أثناء الاستخراج',
    ],
];
