<?php

namespace App\Services;

use App\Models\DigitalProduct;
use Illuminate\Database\Eloquent\Builder;

class DigitalProductCatalog
{
    /** @return list<array{id:int, name:string, description:string|null, subject:string|null, type:string, price:int, imageUrl:string|null}> */
    public function available(?int $id = null): array
    {
        $products = DigitalProduct::query()
            ->when($id !== null, fn ($query) => $query->whereKey($id))
            ->where('is_active', true)
            ->where(fn (Builder $query) => $query->whereNull('subject_id')
                ->orWhereRelation('subject', 'is_active', true))
            ->with([
                'subject:id,name',
                'imageFile' => fn ($query) => $query->select('id', 'disk', 'path')->where('disk', 'public'),
            ])
            ->orderBy('id')
            ->get(['id', 'name', 'description', 'type', 'price', 'subject_id', 'image_file_id'])
            ->map(fn (DigitalProduct $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'description' => $product->description,
                'subject' => $product->subject?->name,
                'type' => $product->type,
                'price' => $product->price,
                'imageUrl' => $product->imageFile?->url(),
            ]);

        return array_values($products->all());
    }
}
