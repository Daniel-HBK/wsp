<?php

return [
    'title' => 'Products',
    'scraped' => 'Product scraped successfully',
    'updated' => 'Product updated successfully',
    'not_found' => 'Product not found',
    
    'fields' => [
        'name' => 'Name',
        'price' => 'Price',
        'url' => 'URL',
        'image' => 'Image',
        'description' => 'Description',
        'availability' => 'Availability',
        'rating' => 'Rating',
        'reviews' => 'Reviews',
        'sku' => 'SKU',
        'brand' => 'Brand',
        'category' => 'Category',
    ],
    
    'availability' => [
        'in_stock' => 'In Stock',
        'out_of_stock' => 'Out of Stock',
        'backorder' => 'Backorder',
        'preorder' => 'Pre-order',
        'discontinued' => 'Discontinued',
    ],
    
    'stats' => [
        'total' => 'Total Products',
        'by_domain' => 'Products by Domain',
        'recently_scraped' => 'Recently Scraped',
        'price_range' => 'Price Range',
    ],
    
    'validation' => [
        'missing_title' => 'Missing product title',
        'title_too_short' => 'Title too short (possibly incomplete)',
        'title_too_long' => 'Title too long (possibly contains extra text)',
        'missing_price' => 'Missing price',
        'invalid_price' => 'Invalid price value',
        'price_too_high' => 'Unusually high price - needs manual review',
        'price_too_low' => 'Unusually low price - needs manual review',
        'missing_image' => 'Missing product image',
        'invalid_image_url' => 'Invalid image URL',
        'missing_source_url' => 'Missing source URL',
        'invalid_source_url' => 'Invalid source URL',
        'missing_domain' => 'Missing domain information',
    ],
];
