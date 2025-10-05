<?php

namespace App\Exceptions;

use Exception;

class ParsingException extends Exception
{
    /**
     * The URL that failed to parse.
     *
     * @var string|null
     */
    protected $url;

    /**
     * The field that failed to parse.
     *
     * @var string|null
     */
    protected $field;

    /**
     * The product ID if product was saved despite validation failure.
     *
     * @var int|null
     */
    protected $productId;

    /**
     * Create a new parsing exception instance.
     *
     * @param  string  $message
     * @param  string|null  $url
     * @param  string|null  $field
     * @param  int|null  $productId
     * @return void
     */
    public function __construct(string $message = 'Failed to parse product data', ?string $url = null, ?string $field = null, ?int $productId = null)
    {
        parent::__construct($message);
        
        $this->url = $url;
        $this->field = $field;
        $this->productId = $productId;
    }

    /**
     * Get the URL that failed to parse.
     *
     * @return string|null
     */
    public function getUrl(): ?string
    {
        return $this->url;
    }

    /**
     * Get the field that failed to parse.
     *
     * @return string|null
     */
    public function getField(): ?string
    {
        return $this->field;
    }

    /**
     * Get the product ID if product was saved.
     *
     * @return int|null
     */
    public function getProductId(): ?int
    {
        return $this->productId;
    }

    /**
     * Render the exception as an HTTP response.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function render()
    {
        return response()->json([
            'error' => 'Parsing error',
            'message' => $this->getMessage(),
            'url' => $this->url,
            'field' => $this->field,
            'product_id' => $this->productId,
        ], 422);
    }
}
