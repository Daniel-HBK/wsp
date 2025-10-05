<?php

return [
    // Custom validation messages - رسائل التحقق المخصصة
    'required_without_all' => 'يجب عليك تقديم رابط واحد أو روابط متعددة أو تحميل ملف.',
    'urls_max' => 'لا يمكنك إرسال أكثر من :max رابط في وقت واحد.',
    'url_format' => 'يجب أن يكون الرابط بصيغة URL صالحة.',
    'urls_format' => 'يجب أن تكون جميع الروابط بصيغة URL صالحة.',
    'file_mimes' => 'يجب أن يكون الملف بنوع صالح (TXT، CSV، JSON، أو XLSX).',
    'timeout_min' => 'يجب أن يكون وقت الانتظار :min ثانية على الأقل.',
    'timeout_max' => 'لا يمكن أن يتجاوز وقت الانتظار :max ثانية.',
    'rate_limit_min' => 'يجب أن يكون حد المعدل :min طلب في الدقيقة على الأقل.',
    'rate_limit_max' => 'لا يمكن أن يتجاوز حد المعدل :max طلب في الدقيقة.',
    'max_urls_exceeded' => 'لا يمكن معالجة أكثر من :max رابط في مهمة واحدة.',

    // Attributes - السمات
    'attributes' => [
        'url' => 'الرابط',
        'urls' => 'الروابط',
        'file' => 'الملف',
        'timeout' => 'وقت الانتظار',
        'rate_limit' => 'حد المعدل',
        'max_retries' => 'الحد الأقصى للمحاولات',
        'delay' => 'التأخير بين الطلبات',
        'save_raw_html' => 'خيار حفظ HTML الخام',
        'raw_html_ttl' => 'مدة بقاء HTML الخام',
    ],
];
