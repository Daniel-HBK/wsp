<?php

return [
    'title' => 'المنتجات',
    'scraped' => 'تم استخراج المنتج بنجاح',
    'updated' => 'تم تحديث المنتج بنجاح',
    'not_found' => 'المنتج غير موجود',

    'fields' => [
        'name' => 'الاسم',
        'price' => 'السعر',
        'url' => 'الرابط',
        'image' => 'الصورة',
        'description' => 'الوصف',
        'availability' => 'التوفر',
        'rating' => 'التقييم',
        'reviews' => 'المراجعات',
        'sku' => 'رمز المنتج',
        'brand' => 'العلامة التجارية',
        'category' => 'الفئة',
    ],

    'availability' => [
        'in_stock' => 'متوفر',
        'out_of_stock' => 'نفد من المخزون',
        'backorder' => 'طلب مسبق',
        'preorder' => 'طلب مسبق',
        'discontinued' => 'متوقف',
    ],

    'stats' => [
        'total' => 'إجمالي المنتجات',
        'by_domain' => 'المنتجات حسب النطاق',
        'recently_scraped' => 'المستخرج حديثاً',
        'price_range' => 'نطاق الأسعار',
    ],

    'validation' => [
        'missing_title' => 'عنوان المنتج مفقود',
        'title_too_short' => 'العنوان قصير جدًا (قد يكون غير مكتمل)',
        'title_too_long' => 'العنوان طويل جدًا (قد يحتوي على نص إضافي)',
        'missing_price' => 'السعر مفقود',
        'invalid_price' => 'قيمة السعر غير صالحة',
        'price_too_high' => 'السعر مرتفع بشكل غير عادي - يحتاج مراجعة يدوية',
        'price_too_low' => 'السعر منخفض بشكل غير عادي - يحتاج مراجعة يدوية',
        'missing_image' => 'صورة المنتج مفقودة',
        'invalid_image_url' => 'رابط الصورة غير صالح',
        'missing_source_url' => 'رابط المصدر مفقود',
        'invalid_source_url' => 'رابط المصدر غير صالح',
        'missing_domain' => 'معلومات النطاق مفقودة',
    ],
];
